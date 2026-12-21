// 校園石碑與公共藝術（依 2026-12 實景照）：
// 百年樹人碑、慈暉公共藝術、尊親精神堡壘，以及百齡樓川堂的布告欄、海報與充電樁。
import * as THREE from '../vendor/three.module.js';
import { BUILDINGS } from '../data/buildings.js?v=20261221p82';
import { createPalmFrond } from './polish.js?v=20261221p82';

const KAI = '"LXGW WenKai TC", "DFKai-SB", "BiauKai", "Microsoft JhengHei", serif';
const HEI = '"Microsoft JhengHei", "Noto Sans TC", sans-serif';

function canvasTexture(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  return new THREE.CanvasTexture(cv);
}

function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// 去背文字貼片
function decal(parent, w, h, px, draw) {
  const mat = new THREE.MeshBasicMaterial({ map: canvasTexture(Math.round(w * px), Math.round(h * px), draw), transparent: true, alphaTest: 0.15 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  parent.add(m);
  return m;
}

// 直書一行：x 為欄中心、y 為第一個字中心
function column(g, text, x, y, size, step, color, weight = 700) {
  g.font = `${weight} ${size}px ${KAI}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = color;
  [...text].forEach((ch, i) => g.fillText(ch, x, y + i * step));
}

function landmarkGroup(builder, id) {
  const meta = BUILDINGS.find(b => b.id === id), group = new THREE.Group();
  group.userData = { id, name: meta.name };
  group.position.set(meta.x, 0, meta.z);
  builder.scene.add(group);
  const pick = (m) => { m.userData = { ...meta }; builder.interactiveObjects.push(m); return m; };
  return { group, pick };
}

// ---------- 百年樹人碑：百齡樓中庭草地，碑文朝向中庭 ----------
function buildCentenaryStone(builder) {
  const M = builder.materials, { group, pick } = landmarkGroup(builder, 'centenary_stone');
  group.rotation.y = Math.PI;
  const outline = [[-2.0, 0], [-1.95, 1.4], [-1.65, 3.1], [-1.05, 3.75], [-0.1, 4.2], [0.45, 4.05], [1.2, 3.05], [1.75, 2.0], [1.95, 0.9], [1.9, 0]];
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))),
    { depth: 0.8, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.22, bevelSegments: 2 });
  pick(mesh(group, geo, M.washStone, 0, 0.1, -0.4));

  const W = 3.5, H = 3.7, PX = 150;
  const text = decal(group, W, H, PX, (g, w) => {
    const at = (x) => w / 2 + x * PX;
    const red = '#d8232f';
    g.lineJoin = 'round';
    g.strokeStyle = '#5c1016';
    g.lineWidth = 5;
    g.font = `900 100px ${KAI}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    [...'百年樹人'].forEach((ch, i) => g.strokeText(ch, at(0.15), 108 + i * 114));
    column(g, '百年樹人', at(0.15), 108, 100, 114, red, 900);
    column(g, '羅東國小創校百週年誌慶', at(1.15), 222, 27, 29, red);
    column(g, '李登輝', at(-0.72), 330, 34, 42, red);
    column(g, '中華民國八十七年十月', at(-1.22), 262, 26, 28, red);
  });
  text.position.set(0, 1.95, 0.72);

  for (const [x, z, r, s] of [[-3.2, 0.9, 0.95, 0.62], [-2.5, 0.2, 0.7, 0.8], [3.0, 0.7, 0.8, 0.7], [3.9, -0.2, 0.5, 0.7]]) {
    const rock = mesh(group, new THREE.DodecahedronGeometry(r, 1), M.washStone, x, r * s * 0.7, z);
    rock.scale.set(1.15, s, 0.9);
  }
}

// ---------- 慈暉公共藝術：黑色石基座＋不鏽鋼弧面雕塑＋兩座紅色花崗石斜面碑 ----------
function buildCihuiArt(builder) {
  const { group, pick } = landmarkGroup(builder, 'cihui_art');
  group.rotation.y = Math.PI / 2; // 正面（自身 +Z）朝東、面向中庭
  const granite = new THREE.MeshToonMaterial({ color: '#2b2f36' });
  const graniteTop = new THREE.MeshToonMaterial({ color: '#4c525b' });
  const red = new THREE.MeshToonMaterial({ color: '#8a3f40' });
  const BASE = 1.05;
  pick(mesh(group, new THREE.BoxGeometry(6.4, BASE, 6.4), granite, 0, BASE / 2, 0));
  mesh(group, new THREE.BoxGeometry(6.6, 0.1, 6.6), graniteTop, 0, BASE + 0.05, 0);

  // 鏡面不鏽鋼：用直條紋表現映出的天空、樹影與校舍
  const mirror = new THREE.MeshToonMaterial({ map: canvasTexture(512, 256, (g, w, h) => {
    g.fillStyle = '#dfe7ee'; g.fillRect(0, 0, w, h);
    const bands = ['#f6f9fb', '#b9c6d1', '#7f9385', '#eef3f6', '#566a5f', '#cfd9e1', '#93a3b0', '#ffffff'];
    for (let x = 0, i = 0; x < w; i++) {
      const s = 10 + (Math.sin(i * 7.31) * 0.5 + 0.5) * 34;
      const fade = g.createLinearGradient(0, 0, 0, h);
      fade.addColorStop(0, '#eef4f8'); fade.addColorStop(0.35, bands[i % bands.length]); fade.addColorStop(1, bands[(i + 3) % bands.length]);
      g.fillStyle = fade; g.fillRect(x, 0, s, h);
      x += s;
    }
  }) });
  mirror.map.wrapS = THREE.RepeatWrapping;
  const steel = builder.materials.silverArt, top = BASE + 0.1;

  // 弧面：由高聳的尖端一路繞著圓心往下掃成低矮的尾端
  const N = 56, R = 2.1, pos = [], uv = [], index = [], rim = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = Math.PI * (1.18 - t * 1.62), r = R * (1 - 0.12 * t);
    const y = 1.35 + 4.5 * Math.pow(1 - t, 1.9) + 0.5 * Math.sin(Math.PI * t) * t;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    pos.push(x, 0, z, x, y, z);
    uv.push(t * 2, 0, t * 2, y / 6);
    rim.push(new THREE.Vector3(x, y, z));
    if (i) { const k = i * 2; index.push(k - 2, k - 1, k, k, k - 1, k + 1); }
  }
  for (const order of [index, [...index].reverse()]) { // 內外兩面各一片，描邊才不會透出背後的線條
    const shell = new THREE.BufferGeometry();
    shell.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    shell.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    shell.setIndex(order);
    shell.computeVertexNormals();
    mesh(group, shell, mirror, 0, top, 0);
  }
  mesh(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim), 60, 0.07, 6), steel, 0, top, 0);

  // 高聳的直立面板與尾端方塊
  const first = rim[0], last = rim[N];
  const panel = mesh(group, new THREE.BoxGeometry(0.95, 6.1, 0.26), steel, first.x + 0.25, top + 3.05, first.z - 0.12);
  panel.rotation.y = 0.35;
  mesh(group, new THREE.BoxGeometry(0.95, 1.35, 0.95), steel, last.x, top + 0.675, last.z);
  // 圓形鏤空
  const ring = mesh(group, new THREE.TorusGeometry(0.36, 0.07, 8, 24), steel, 0.35, top + 1.55, R * 0.955);
  ring.rotation.y = 0.12;
  mesh(group, new THREE.CircleGeometry(0.34, 24), graniteTop, 0.35, top + 1.55, R * 0.965).rotation.y = 0.12;

  // 斜面碑（斜面朝自身 +Z）
  const plaque = (angle, draw) => {
    const stand = new THREE.Group();
    stand.rotation.y = angle;
    group.add(stand);
    const L = 3.3, D = 1.15, HT = 1.25;
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [D, 0], [D, 0.16], [0.25, HT], [0, HT]].map(([x, y]) => new THREE.Vector2(x, y))), { depth: L, bevelEnabled: false });
    geo.rotateY(-Math.PI / 2); // 剖面 X → +Z，拉伸方向 → -X
    geo.translate(L / 2, 0, 0);
    mesh(stand, geo, red, 0, 0, 3.4);
    const dz = D - 0.25, dy = HT - 0.16, face = new THREE.Group();
    face.position.set(0, (HT + 0.16) / 2, 3.4 + (D + 0.25) / 2);
    face.rotation.x = -Math.atan2(dz, dy);
    stand.add(face);
    decal(face, L * 0.94, Math.hypot(dz, dy) * 0.92, 170, draw).position.z = 0.03;
  };
  plaque(0, (g, w, h) => { // 由右至左
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f3d98a'; g.strokeStyle = '#4a1d1e'; g.lineWidth = 6; g.lineJoin = 'round';
    g.font = `900 168px ${KAI}`;
    for (const [ch, x] of [['慈', 0.74], ['暉', 0.4]]) { g.strokeText(ch, w * x, h * 0.52); g.fillText(ch, w * x, h * 0.52); }
    column(g, '連戰敬題', w * 0.13, h * 0.24, 34, 40, '#f3d98a');
  });
  plaque(Math.PI / 2, (g, w, h) => { // 側面說明碑：以短線示意碑文
    g.fillStyle = 'rgba(58, 22, 24, 0.85)';
    for (let c = 0; c < 22; c++) for (let r = 0; r < 12; r++) if ((c * 7 + r * 5) % 11) g.fillRect(w * 0.08 + c * w * 0.039, h * 0.12 + r * h * 0.064, 9, 7);
  });
}

// ---------- 尊親精神堡壘：機車停車場北側石磚小廣場，金字朝南、浮雕朝東西 ----------
function buildZunqinMonument(builder) {
  const M = builder.materials, { group, pick } = landmarkGroup(builder, 'zunqin_monument');
  group.rotation.y = -Math.PI / 2; // 在圍牆外，正面（自身 +Z）朝清潭路（老師 2026-12-19 指定）
  const X1 = -6.3, X2 = 6.9, Z1 = -2.75, Z2 = 2.95; // 廣場範圍（自身座標）
  mesh(group, new THREE.BoxGeometry(X2 - X1, 0.1, Z2 - Z1), M.slate, (X1 + X2) / 2, 0.07, (Z1 + Z2) / 2).castShadow = false;

  const marble = new THREE.MeshToonMaterial({ map: canvasTexture(512, 1024, (g, w, h) => {
    g.fillStyle = '#4f7068'; g.fillRect(0, 0, w, h);
    let s = 7;
    const rnd = () => { s = Math.sin(s * 12.9898 + 4.1414) * 43758.5453; s -= Math.floor(s); return s; };
    for (let i = 0; i < 90; i++) {
      g.fillStyle = ['rgba(36,62,60,0.22)', 'rgba(128,158,140,0.2)', 'rgba(140,122,78,0.12)'][i % 3];
      g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 20 + rnd() * 90, 10 + rnd() * 40, rnd() * 3, 0, 7); g.fill();
    }
    for (let i = 0; i < 46; i++) {
      g.strokeStyle = `rgba(222,236,226,${0.18 + rnd() * 0.35})`; g.lineWidth = 0.8 + rnd() * 1.8;
      let x = rnd() * w, y = rnd() * h;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (rnd() - 0.3) * 70; y += (rnd() - 0.45) * 90; g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = 'rgba(28,44,42,0.8)'; g.lineWidth = 4; // 石板接縫
    for (const y of [0.09, 0.4, 0.72]) { g.beginPath(); g.moveTo(0, h * y); g.lineTo(w, h * y); g.stroke(); }
  }) });
  const W = 1.5, H = 5.4, D = 2.8;
  pick(mesh(group, new THREE.BoxGeometry(W, H, D), marble, 0, 0.12 + H / 2, 0));

  const text = decal(group, W * 0.96, H * 0.96, 170, (g, w, h) => {
    const gold = '#f5c93d';
    g.lineJoin = 'round'; g.strokeStyle = '#3f3512'; g.lineWidth = 6; g.font = `900 104px ${KAI}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    [...'尊親精神堡壘'].forEach((ch, i) => g.strokeText(ch, w * 0.58, 135 + i * 96));
    column(g, '尊親精神堡壘', w * 0.58, 135, 104, 96, gold, 900);
    column(g, '朱匯森', w * 0.15, 400, 36, 62, gold);
    g.fillStyle = 'rgba(232, 196, 84, 0.85)'; // 下方碑記以小點示意
    for (let c = 0; c < 18; c++) for (let r = 0; r < 14; r++) if ((c * 5 + r * 3) % 13) g.fillRect(w * 0.08 + c * 11.6, h * 0.79 + r * 11.5, 5, 5);
  });
  text.position.set(0, 0.12 + H / 2, D / 2 + 0.03);

  // 青銅浮雕：磚格、數字 88 與大樹
  const bronze = new THREE.MeshToonMaterial({ color: '#7a5f49' });
  const relief = new THREE.MeshToonMaterial({ map: canvasTexture(512, 600, (g, w, h) => {
    g.fillStyle = '#6f5644'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 7; c++) {
      g.fillStyle = (r + c) % 2 ? '#8a6c53' : '#7b6049';
      g.fillRect(c * w / 7 + 4, r * h / 8 + 4, w / 7 - 8, h / 8 - 8);
    }
    g.fillStyle = '#3d4f49'; // 樹幹兩側鏤空露出石面
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(w / 2 + s * 46, h * 0.82); g.lineTo(w / 2 + s * 40, h * 0.6); g.lineTo(w / 2 + s * 150, h * 0.54); g.lineTo(w / 2 + s * 236, h * 0.6); g.lineTo(w / 2 + s * 236, h * 0.82); g.fill();
    }
    g.strokeStyle = '#a5876a'; g.lineWidth = 14; g.lineCap = 'round';
    for (const s of [-1, -0.45, 0.45, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 22, h * 0.66); g.quadraticCurveTo(w / 2 + s * 60, h * 0.55, w / 2 + s * 130, h * 0.5); g.stroke(); }
    g.font = `900 190px ${HEI}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 16; g.strokeStyle = '#3f2e22'; g.strokeText('88', w * 0.4, h * 0.24);
    g.fillStyle = '#b4947a'; g.fillText('88', w * 0.4, h * 0.24);
  }) });
  for (const s of [-1, 1]) {
    mesh(group, new THREE.BoxGeometry(0.16, 2.2, 1.95), bronze, s * (W / 2 + 0.06), 3.95, 0);
    const face = mesh(group, new THREE.PlaneGeometry(1.9, 2.15), relief, s * (W / 2 + 0.16), 3.95, 0);
    face.rotation.y = s * Math.PI / 2;
  }

  // 石椅、路燈
  for (const x of [-3.4, 3.6]) {
    mesh(group, new THREE.BoxGeometry(1.9, 0.16, 0.6), M.concrete, x, 0.62, -1.5);
    for (const s of [-1, 1]) mesh(group, new THREE.BoxGeometry(0.3, 0.45, 0.6), M.concrete, x + s * 0.75, 0.33, -1.5);
  }
  for (const x of [-1.9, 5.9]) {
    mesh(group, new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), M.stripeDark, x, 1.8, -2);
    mesh(group, new THREE.CylinderGeometry(0.3, 0.16, 0.42, 8), M.wallWhite, x, 3.65, -2);
    mesh(group, new THREE.CylinderGeometry(0.1, 0.36, 0.16, 8), M.stripeDark, x, 3.94, -2);
  }
}

// 蒲葵：百齡樓前一整排的矮棕櫚
function buildFanPalm(builder, x, z, h) {
  const M = builder.materials, palm = new THREE.Group();
  palm.position.set(x, 0, z);
  builder.scene.add(palm);
  mesh(palm, new THREE.CylinderGeometry(0.2, 0.28, h, 8), M.palmTrunk, 0, h / 2, 0);
  const frond = createPalmFrond(2.3);
  for (let i = 0; i < 18; i++) {
    const m = mesh(palm, frond, M.palmLeaf, 0, h - (i % 2) * 0.35, 0);
    m.rotation.order = 'YXZ';
    m.rotation.set(i % 2 ? 0.5 : -0.15, i * Math.PI * 2 / 18, 0);
    m.scale.set(0.85, 0.6, 1);
  }
}

// 樓名立體字：深色疊出厚度，最上層為字面（由右至左）
export function raisedSign(parent, text, w, h, face, edge, x, y, z, flip) {
  const draw = (color) => (g, cw, ch) => {
    g.font = `900 ${ch * 0.8}px ${KAI}`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = ch * 0.05; g.strokeStyle = edge; g.fillStyle = color;
    [...text].reverse().forEach((c, i, all) => {
      const px = cw * (i + 0.5) / all.length;
      g.strokeText(c, px, ch * 0.53); g.fillText(c, px, ch * 0.53);
    });
  };
  const s = flip ? -1 : 1;
  for (let i = 0; i < 5; i++) {
    const p = decal(parent, w, h, 80, draw(i === 4 ? face : edge));
    p.position.set(x, y, z + s * i * 0.045);
    if (flip) p.rotation.y = Math.PI;
  }
}

// 百齡樓川堂：兩側布告欄、願景海報、電動車充電樁（tower：塔樓群組，+Z 朝停車場）
export function addBailingPassageDetails(builder, tower) {
  const M = builder.materials;
  const board = new THREE.MeshToonMaterial({ map: canvasTexture(768, 224, (g, w, h) => {
    g.fillStyle = '#8f8676'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4efe2'; g.fillRect(10, 10, w - 20, h - 20);
    const tints = ['#ffe27a', '#bfe3f2', '#f9c6cf', '#cfe8c3', '#f7d3a8', '#d9d2f0'];
    for (let i = 0; i < 6; i++) {
      const x = 20 + i * 123;
      g.fillStyle = '#e8e2d2'; g.fillRect(x, 20, 113, h - 40);
      for (let k = 0; k < 4; k++) { g.fillStyle = tints[(i * 2 + k) % 6]; g.fillRect(x + 8 + (k % 2) * 51, 30 + (k >> 1) * 80, 45, 70); }
      g.fillStyle = 'rgba(70,70,80,0.45)';
      for (let k = 0; k < 4; k++) for (let r = 0; r < 4; r++) g.fillRect(x + 13 + (k % 2) * 51, 42 + (k >> 1) * 80 + r * 12, 34 - r * 5, 4);
    }
  }) });
  for (const s of [-1, 1]) {
    mesh(tower, new THREE.BoxGeometry(0.16, 1.75, 5.6), M.metal, s * 3.86, 2.2, 0);
    const face = mesh(tower, new THREE.PlaneGeometry(5.5, 1.62), board, s * 3.77, 2.2, 0);
    face.rotation.y = -s * Math.PI / 2;
    mesh(tower, new THREE.BoxGeometry(0.18, 0.5, 4.4), M.pave, s * 3.85, 3.36, 0);
    const title = decal(tower, 3.2, 0.46, 160, (g, w, h) => {
      g.font = `900 54px ${KAI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4a3216';
      g.fillText('公　布　欄', w / 2, h / 2);
    });
    title.position.set(s * 3.74, 3.36, 0);
    title.rotation.y = -s * Math.PI / 2;
  }

  // 右側柱面：六大願景海報
  const poster = new THREE.MeshToonMaterial({ map: canvasTexture(256, 420, (g, w, h) => {
    g.fillStyle = '#f9c62b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff4cf'; g.fillRect(0, 0, w, 62);
    g.textAlign = 'center'; g.fillStyle = '#2b5c9e'; g.font = `900 25px ${HEI}`; g.fillText('羅東國小六大願景', w / 2, 40);
    g.fillStyle = '#4aa3df'; g.beginPath(); g.arc(w / 2, 270, 92, 0, 7); g.fill();
    g.fillStyle = '#6dbb5a'; g.beginPath(); g.ellipse(w / 2 - 26, 250, 40, 28, 0.5, 0, 7); g.ellipse(w / 2 + 36, 304, 32, 23, -0.4, 0, 7); g.fill();
    g.fillStyle = '#f3cfa8'; g.beginPath(); g.arc(w / 2, 168, 40, 0, 7); g.fill();
    g.fillStyle = '#5b3a22'; g.beginPath(); g.arc(w / 2, 158, 41, Math.PI, 0); g.fill();
  }) });
  mesh(tower, new THREE.BoxGeometry(1.1, 1.8, 0.1), M.wallWhite, 5.1, 2.3, 6.17).castShadow = false;
  mesh(tower, new THREE.PlaneGeometry(1.02, 1.7), poster, 5.1, 2.3, 6.24);

  // 左側柱前：電動車充電樁與立牌
  const ev = new THREE.Group();
  ev.position.set(-4.45, 0, 7.2);
  tower.add(ev);
  mesh(ev, new THREE.BoxGeometry(0.34, 1.5, 0.28), M.scooterBlack, 0, 0.75, 0);
  mesh(ev, new THREE.BoxGeometry(0.46, 0.62, 0.34), M.playBlue, 0, 1.7, 0);
  mesh(ev, new THREE.BoxGeometry(0.3, 0.22, 0.04), M.wallWhite, 0, 1.78, 0.19);
  const cable = mesh(ev, new THREE.TorusGeometry(0.3, 0.035, 6, 18, Math.PI), M.scooterBlack, 0.3, 1.35, 0.1);
  cable.rotation.z = Math.PI;
  mesh(ev, new THREE.CylinderGeometry(0.045, 0.045, 2.6, 8), M.silverArt, 0.75, 1.3, 1.95);
  const sign = new THREE.MeshBasicMaterial({ map: canvasTexture(200, 320, (g, w, h) => {
    g.fillStyle = '#27457f'; g.fillRect(0, 0, w, 205);
    g.fillStyle = '#ffffff'; g.fillRect(24, 22, w - 48, 161); g.fillRect(0, 205, w, h - 205);
    g.fillStyle = '#2f8f4e'; g.fillRect(48, 52, 50, 104); g.fillStyle = '#ffffff'; g.fillRect(57, 62, 32, 24);
    g.fillStyle = '#27457f'; g.fillRect(112, 106, 52, 30); g.fillRect(120, 92, 34, 18);
    g.beginPath(); g.arc(123, 138, 8, 0, 7); g.arc(153, 138, 8, 0, 7); g.fill();
    g.font = `900 38px ${HEI}`; g.textAlign = 'center'; g.fillStyle = '#222b3a';
    g.fillText('電動汽車', w / 2, 250); g.fillText('充電專用', w / 2, 298);
  }) });
  mesh(ev, new THREE.BoxGeometry(0.84, 1.32, 0.05), M.silverArt, 0.75, 2.35, 2.0);
  mesh(ev, new THREE.PlaneGeometry(0.8, 1.28), sign, 0.75, 2.35, 2.04);

  decal(ev, 0.24, 1.0, 200, (g, w, h) => { // 樁身直式「J1772」
    g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2);
    g.font = `900 40px ${HEI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#49a5ea';
    g.fillText('J1772', 0, 2);
  }).position.set(0, 0.72, 0.15);

  // 川堂前石階（停車場側三階、中庭側三階）：平台高 0.45
  const box = (w, h, d, mat, x, y, z) => mesh(tower, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  for (let k = 0; k < 3; k++) {
    const h = 0.45 - k * 0.15;
    box(6.1, h, 0.5, M.washStoneLight, -1, h / 2, 7.65 + k * 0.5); // 右邊留給坡道
    box(7.9, h, 0.37, M.washStoneLight, 0, h / 2, -11.18 - k * 0.37);
  }
  // 無障礙坡道：放在川堂口右半邊，正對川堂往停車場直直緩降（位置為老師 2026-12-19 指定，和實景不同）；兩側矮石牆與不鏽鋼扶手
  // 位置與角度須和 buildings.js 的 passage.ground 一致
  const ramp = new THREE.Group(), RL = 4.6, RW = 1.7, RH = 0.45; // 自身 +Z 為下坡方向
  ramp.position.set(3.05, 0, 7.4);
  tower.add(ramp);
  const wedge = (w, lift, mat, x) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [RL, 0], [RL, lift + 0.001], [0, RH + lift]].map(([a, y]) => new THREE.Vector2(a, y))), { depth: w, bevelEnabled: false });
    geo.rotateY(-Math.PI / 2);
    mesh(ramp, geo, mat, x + w / 2, 0, 0);
  };
  wedge(RW, 0, M.concrete, 0);
  for (const x of [-RW / 2 - 0.04, RW / 2 + 0.04]) wedge(0.16, 0.12, M.washStone, x);
  for (const x of [-RW / 2 - 0.04, RW / 2 + 0.04]) {
    const rail = [];
    for (let k = 0; k <= 5; k++) {
      const z = 0.1 + k * (RL - 0.2) / 5, y = RH * (1 - z / RL);
      mesh(ramp, new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8), M.silverArt, x, y + 0.475, z);
      rail.push([y, z]);
    }
    for (const up of [0.52, 0.9]) {
      const pts = rail.map(([y, z]) => new THREE.Vector3(x, y + up, z));
      pts.unshift(new THREE.Vector3(x, RH + up, -0.3)); // 上端接平台，下端水平延伸
      pts.push(new THREE.Vector3(x, up, RL + 0.35));
      mesh(ramp, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.032, 8), M.silverArt);
    }
  }
  // 平台上的咖啡色欄杆：只放左側，右側是坡道口
  for (const s of [-1]) {
    const x0 = s * 1.65, x1 = s * 3.85, mid = (x0 + x1) / 2, w = Math.abs(x1 - x0);
    for (const x of [x0, x1]) box(0.11, 1.25, 0.11, M.steelBrown, x, 1.07, 7.0);
    for (const y of [0.6, 1.62]) box(w, 0.08, 0.08, M.steelBrown, mid, y, 7.0);
    for (let k = 1; k < 8; k++) { // 交錯斜桿
      const rod = box(0.035, 1.02, 0.035, M.steelBrown, x0 + (x1 - x0) * k / 8, 1.11, 7.0);
      rod.rotation.z = (k % 2 ? 1 : -1) * 0.2;
    }
  }
  for (const x of [-3.45, -2.95]) { // 三角錐
    mesh(tower, new THREE.CylinderGeometry(0.2, 0.22, 0.05, 10), M.playRed, x, 0.48, 7.28);
    mesh(tower, new THREE.CylinderGeometry(0.035, 0.15, 0.62, 10), M.gateOrange, x, 0.8, 7.28);
    mesh(tower, new THREE.CylinderGeometry(0.085, 0.11, 0.15, 10), M.wallWhite, x, 0.85, 7.28);
  }

  // 石階正前方的充電專用車格：橫放，白色外框＋青綠色內框
  const teal = new THREE.MeshToonMaterial({ color: '#46c2a3' });
  const X1 = -4.1, X2 = 1.75, Z1 = 9.5, Z2 = 12.2;
  const frame = (inset, lw, mat, y) => {
    const a = X1 + inset, c = X2 - inset, e = Z1 + inset, f = Z2 - inset;
    for (const [w, d, x, z] of [[c - a + lw, lw, (a + c) / 2, e], [c - a + lw, lw, (a + c) / 2, f], [lw, f - e + lw, a, (e + f) / 2], [lw, f - e + lw, c, (e + f) / 2]]) {
      const m = mesh(tower, new THREE.PlaneGeometry(w, d), mat, x, y, z);
      m.rotation.x = -Math.PI / 2;
      m.castShadow = false;
    }
  };
  frame(0, 0.14, M.lineWhite, 0.12);
  frame(0.15, 0.17, teal, 0.125);

  // 右翼外牆的冷氣室外機（tower 的父層為百齡樓群組）
  for (const [y, z] of [[3.35, 16.8], [7.1, 16.8]]) {
    mesh(tower.userData.home, new THREE.BoxGeometry(0.5, 0.78, 1.05), M.wallWhite, -1.32, y, z);
    mesh(tower.userData.home, new THREE.CylinderGeometry(0.29, 0.29, 0.05, 16), M.washStone, -1.58, y, z - 0.14).rotation.z = Math.PI / 2;
  }
}

// ---------- 迎曦樓川堂前三石碑與大榕樹（面向民族路舊校門） ----------
function buildYingxiSteles(builder) {
  const M = builder.materials, { group, pick } = landmarkGroup(builder, 'yingxi_steles');
  group.rotation.y = BUILDINGS.find(b => b.id === 'yingxi').rotationY - Math.PI / 2; // 自身 +Z 朝舊校門、+X 朝南
  const box = (w, h, d, mat, x, y, z) => mesh(group, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const sand = new THREE.MeshToonMaterial({ color: '#a8957c' });
  const boulder = new THREE.MeshToonMaterial({ color: '#8f8271' });
  const ink = '#4d4034';
  // 兩側方尖碑：四角錐頂、上窄下寬
  const obelisk = (x, baseH, h, draw) => {
    box(1.05, baseH, 1.05, M.washStoneLight, x, baseH / 2 + 0.14, 0);
    const body = mesh(group, new THREE.CylinderGeometry(0.31, 0.46, h, 4), sand, x, baseH + 0.14 + h / 2, 0);
    body.rotation.y = Math.PI / 4;
    const tip = mesh(group, new THREE.ConeGeometry(0.31, 0.36, 4), sand, x, baseH + 0.14 + h + 0.18, 0);
    tip.rotation.y = Math.PI / 4;
    const t = decal(group, 0.42, h * 0.94, 220, draw);
    t.position.set(x, baseH + 0.14 + h / 2, 0.295);
    t.rotation.x = -Math.atan2(0.106, h);
  };
  obelisk(-2.15, 1.0, 2.0, (g, w, h) => {
    column(g, '德被斯文', w / 2, h * 0.16, 62, h * 0.23, ink, 700);
  });
  obelisk(2.0, 1.55, 1.35, (g, w, h) => {
    column(g, '五拾週年紀念', w / 2, h * 0.1, 46, h * 0.16, ink, 700);
  });

  // 中央：三階基座上的天然石，刻「天下為公」
  box(2.3, 0.35, 1.9, M.washStoneLight, 0, 0.3, 0);
  box(1.65, 0.75, 1.35, M.washStone, 0, 0.85, 0);
  box(1.5, 0.7, 1.15, M.washStone, 0, 1.55, 0);
  box(0.5, 0.32, 0.04, M.wallWhite, 0, 1.6, 0.59);
  const outline = [[-0.68, 0], [-0.74, 0.5], [-0.62, 1.15], [-0.3, 1.62], [0.15, 1.78], [0.42, 1.6], [0.56, 0.9], [0.66, 0.35], [0.6, 0]];
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))),
    { depth: 0.3, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.08, bevelSegments: 2 });
  pick(mesh(group, geo, boulder, 0, 1.98, -0.15));
  decal(group, 0.8, 1.7, 220, (g, w, h) => column(g, '天下為公', w / 2, h * 0.16, 84, h * 0.225, '#3a3028', 900)).position.set(0, 2.78, 0.31);

  // 大榕樹：粗幹、寬樹冠與垂下的氣根（樹在石碑北側，即自身 -X）
  const tx = -5.0, tz = 1.6;
  mesh(group, new THREE.CylinderGeometry(1.9, 1.9, 0.12, 20), new THREE.MeshToonMaterial({ color: '#7d6a55' }), tx, 0.16, tz).castShadow = false;
  for (const [dx, dz, r, lean] of [[0, 0, 0.5, 0], [0.35, 0.2, 0.3, 0.12], [-0.35, 0.15, 0.32, -0.12], [0.05, -0.35, 0.28, 0.05]]) {
    const t = mesh(group, new THREE.CylinderGeometry(r * 0.7, r, 4.2, 8), M.trunk, tx + dx, 2.2, tz + dz);
    t.rotation.z = -lean;
  }
  for (const [dx, y, dz, r, mat] of [[0, 5.6, 0, 2.3, M.treeFoliage], [-1.5, 4.9, 0.5, 1.7, M.treeFoliage], [1.5, 5.0, 0.4, 1.7, M.treeLight], [0.1, 4.8, 1.5, 1.6, M.treeFoliage], [0.2, 6.6, -0.2, 1.6, M.treeLight]]) {
    mesh(group, new THREE.DodecahedronGeometry(r, 1), mat, tx + dx, y, tz + dz);
  }
  for (let i = 0; i < 30; i++) {
    const a = i * 2.39996, r = 0.7 + (i % 7) * 0.26, len = 1.3 + (i * 37 % 11) * 0.2;
    mesh(group, new THREE.CylinderGeometry(0.025, 0.045, len, 5), M.steelBrown, tx + Math.cos(a) * r, 4.3 - len / 2, tz + Math.sin(a) * r);
  }
}

// 停車繳費機：白色機身、黑色操作面板，旁立藍底直式牌（wallZ：牆面位置，面朝 +Z）
export function addPayMachines(builder, group, xs, wallZ) {
  const M = builder.materials;
  const panel = new THREE.MeshBasicMaterial({ map: canvasTexture(220, 380, (g, w, h) => {
    g.fillStyle = '#1b1f26'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2f7fd6'; g.fillRect(22, 24, w - 44, 130);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 34px ${HEI}`; g.fillText('請輸入車號', w / 2, 66);
    g.fillStyle = '#ffe066'; g.fillRect(48, 96, w - 96, 38);
    g.fillStyle = '#c9d1da';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g.fillRect(34 + c * 34, 178 + r * 32, 26, 24);
    g.fillStyle = '#58c27d'; g.fillRect(148, 178, 48, 34);   // 感應區
    g.fillStyle = '#05070a'; g.fillRect(148, 230, 48, 12); g.fillRect(148, 258, 48, 12); // 投幣、鈔票口
    g.fillStyle = '#3a414c'; g.fillRect(34, 300, w - 68, 52); // 取物口
  }) });
  const label = new THREE.MeshBasicMaterial({ map: canvasTexture(128, 360, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1f3f8f'; g.fillRect(8, 8, w - 16, h - 16);
    g.font = `900 88px ${HEI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
    [...'繳費機'].forEach((ch, i) => g.fillText(ch, w / 2, 72 + i * 108));
  }) });
  for (const x of xs) {
    mesh(group, new THREE.BoxGeometry(1.3, 0.16, 1.0), M.concrete, x, 0.16, wallZ + 0.5);     // 底座
    mesh(group, new THREE.BoxGeometry(1.02, 1.95, 0.62), M.wallWhite, x, 1.2, wallZ + 0.36);  // 機身
    mesh(group, new THREE.BoxGeometry(1.16, 0.12, 0.86), M.playBlue, x, 2.24, wallZ + 0.44);  // 遮簷
    mesh(group, new THREE.PlaneGeometry(0.8, 1.38), panel, x, 1.36, wallZ + 0.685);
  }
  const mid = (xs[0] + xs[1]) / 2;
  mesh(group, new THREE.BoxGeometry(0.68, 1.82, 0.08), M.silverArt, mid, 2.2, wallZ + 0.06);
  mesh(group, new THREE.PlaneGeometry(0.62, 1.74), label, mid, 2.2, wallZ + 0.11);
}

// ---------- 校史鐘塔：校友館石階北側，碑文朝西（風雨操場） ----------
function buildBellTower(builder) {
  const M = builder.materials, { group, pick } = landmarkGroup(builder, 'bell_tower');
  group.rotation.y = BUILDINGS.find(b => b.id === 'xiaoyou').rotationY - Math.PI / 2; // 自身 +Z 朝風雨操場
  const granite = new THREE.MeshToonMaterial({ color: '#96605f' });
  const steel = new THREE.MeshToonMaterial({ color: '#a9a69d' });
  const bronze = new THREE.MeshToonMaterial({ color: '#4a4c50' });
  const tile = new THREE.MeshToonMaterial({ map: canvasTexture(128, 128, (g, w, h) => {
    g.fillStyle = '#6f6a66'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#eef0ee'; g.fillRect(4, 4, w - 8, h - 8);
  }) });
  tile.map.wrapS = tile.map.wrapT = THREE.RepeatWrapping;
  tile.map.repeat.set(6, 6);

  const BASE = 0.45, H = 3.7, D = 0.95, TOP = BASE + H + 0.22;
  // 塔身輪廓：上段直、下段往外彎開
  const half = (y) => 0.58 + 0.46 * Math.pow(Math.max(0, 1 - y / (H * 0.5)), 1.8);
  const ys = Array.from({ length: 17 }, (_, i) => H * i / 16), V = (x, y) => new THREE.Vector2(x, y);
  const rim = 0.15;
  const solid = (pts, depth, mat) => mesh(group, new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth, bevelEnabled: false }), mat, 0, BASE, -depth / 2);
  mesh(group, new THREE.BoxGeometry(2.7, BASE, 1.7), M.concrete, 0, BASE / 2, 0);
  pick(solid([...ys.map(y => V(half(y), y)), ...[...ys].reverse().map(y => V(-half(y), y))], D, tile));
  for (const s of [-1, 1]) solid([...ys.map(y => V(s * half(y), y)), ...[...ys].reverse().map(y => V(s * (half(y) - rim), y))], D + 0.05, granite);
  solid([V(-0.58, H - rim), V(0.58, H - rim), V(0.58, H), V(-0.58, H)], D + 0.06, granite);
  mesh(group, new THREE.BoxGeometry(1.24, 0.22, D + 0.14), M.concrete, 0, BASE + H + 0.11, 0);

  // 黑底金字碑文
  mesh(group, new THREE.BoxGeometry(0.62, 1.76, 0.08), granite, 0, BASE + 2.0, D / 2 + 0.04);
  const plate = new THREE.MeshBasicMaterial({ map: canvasTexture(300, 1000, (g, w, h) => {
    g.fillStyle = '#1d2126'; g.fillRect(0, 0, w, h);
    column(g, '紀念張能旺先生捐獻羅東國小校地', w * 0.9, 50, 34, 37, '#e8c65a', 700);
    column(g, '能旺老翁愛後生開黌獻地不求榮', w * 0.62, 60, 66, 67.5, '#e8c65a', 900);
    column(g, '今朝校慶應銘記飲水思源無限情', w * 0.27, 60, 66, 67.5, '#e8c65a', 900);
  }) });
  mesh(group, new THREE.PlaneGeometry(0.46, 1.6), plate, 0, BASE + 2.0, D / 2 + 0.09);

  // 不鏽鋼鐘架
  const bar = (a, b, w = 0.07) => {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b);
    const m = mesh(group, new THREE.BoxGeometry(w, w, p.distanceTo(q)), steel);
    m.position.copy(p).add(q).multiplyScalar(0.5).setY((p.y + q.y) / 2 + TOP);
    m.lookAt(group.localToWorld(q.clone().setY(q.y + TOP)));
    return m;
  };
  group.updateWorldMatrix(true, false);
  for (const z of [0.36, -0.36]) {
    for (const s of [-1, 1]) {
      bar([s * 0.52, 0, z], [s * 0.52, 1.3, z]);
      bar([s * 0.78, 1.12, z], [s * 0.16, 1.56, z]);       // 斜屋架，上端略為凸出
      bar([s * 0.33, 1.42, z], [s * 0.25, 0.98, z], 0.05);
      bar([s * 0.46, 0.5, z], [s * 0.14, 1.2, z], 0.05);
    }
    bar([-0.34, 1.45, z], [0.34, 1.45, z]);
    bar([-0.26, 0.98, z], [0.26, 0.98, z], 0.05);
  }
  for (const s of [-1, 1]) { bar([s * 0.52, 1.28, -0.36], [s * 0.52, 1.28, 0.36], 0.05); bar([s * 0.52, 0.4, -0.36], [s * 0.52, 0.4, 0.36], 0.05); }
  // 掛鐘的彎臂
  for (const s of [-1, 1]) {
    bar([s * 0.52, 0.4, 0], [s * 0.36, 0.4, 0], 0.08);
    bar([s * 0.37, 0.38, 0], [s * 0.24, 0.76, 0], 0.08);
  }
  bar([-0.26, 0.76, 0], [0.26, 0.76, 0], 0.08);
  // 拉繩轉輪
  mesh(group, new THREE.TorusGeometry(0.31, 0.035, 8, 28), steel, -0.43, TOP + 0.42, 0).rotation.y = Math.PI / 2;
  for (const a of [0, Math.PI / 2]) mesh(group, new THREE.BoxGeometry(0.03, 0.6, 0.04), steel, -0.43, TOP + 0.42, 0).rotation.x = a;
  // 銅鐘與八角星校徽
  const profile = [[0, 0.7], [0.17, 0.69], [0.225, 0.64], [0.245, 0.5], [0.26, 0.3], [0.3, 0.16], [0.37, 0.06], [0.375, 0.02], [0.33, 0.02]];
  mesh(group, new THREE.LatheGeometry(profile.reverse().map(([x, y]) => V(x, y)), 28), bronze, 0, TOP, 0);
  for (const [r, y] of [[0.302, 0.17], [0.342, 0.1]]) mesh(group, new THREE.TorusGeometry(r, 0.008, 5, 28), steel, 0, TOP + y, 0).rotation.x = Math.PI / 2;
  decal(group, 0.24, 0.24, 500, (g, w) => {
    g.translate(w / 2, w / 2);
    g.beginPath();
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = w * (i % 2 ? 0.25 : i % 4 ? 0.38 : 0.47); g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
    g.closePath();
    g.fillStyle = '#23252a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#8d9197'; g.stroke();
    g.beginPath(); g.moveTo(-w * 0.36, 0); g.lineTo(0, -w * 0.2); g.lineTo(w * 0.36, 0); g.lineTo(0, w * 0.2); g.closePath(); g.stroke();
  }).position.set(0, TOP + 0.43, 0.275);
}

// ---------- 林蔭大道石碑：新大門內、大道起點西側，碑文朝校門 ----------
function buildAvenueStone(builder) {
  const M = builder.materials, { group, pick } = landmarkGroup(builder, 'avenue_stone');
  group.rotation.y = 2.75;
  const box = (w, h, d, mat, x, y, z) => mesh(group, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const brick = new THREE.MeshToonMaterial({ color: '#c4583c' }), joint = new THREE.MeshToonMaterial({ color: '#a39b90' });
  const BW = 2.1, BH = 1.05, BD = 1.5;
  pick(box(BW, BH, BD, M.washStone, 0, BH / 2, 0));
  const plate = new THREE.MeshBasicMaterial({ map: canvasTexture(1000, 480, (g, w, h) => {
    g.fillStyle = '#1a1e26'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f0cf6a';
    g.font = `700 62px ${KAI}`; g.fillText('慶祝創校百十周年校慶紀念', w / 2, 80);
    g.font = `900 212px ${KAI}`; g.fillText('林蔭大道', w / 2, 290);
  }) });
  mesh(group, new THREE.PlaneGeometry(1.7, 0.816), plate, 0, BH / 2 + 0.03, BD / 2 + 0.02);

  // 一層層往內縮的紅磚台
  const N = 9, CH = 0.13;
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1), w = 1.86 - 0.72 * k, d = 1.3 - 0.5 * k, y = BH + i * CH;
    box(w, CH - 0.025, d, brick, 0, y + CH / 2, 0);
    box(w - 0.05, 0.03, d - 0.05, joint, 0, y + CH, 0);
    for (let x = -w / 2 + (i % 2 ? 0.14 : 0.28); x < w / 2 - 0.05; x += 0.28) box(0.02, CH - 0.03, 0.012, joint, x, y + CH / 2, d / 2 + 0.002); // 豎縫
  }

  // 天然石：兩道直槽加一個圓洞
  const pts = [[-0.45, 0], [-0.78, 0.22], [-0.86, 0.5], [-0.74, 0.78], [-0.56, 1.02], [-0.5, 0.96], [-0.5, 0.36], [-0.33, 0.36],
    [-0.33, 0.95], [-0.27, 1.07], [-0.18, 1.07], [-0.13, 0.98], [-0.13, 0.36], [0.04, 0.36], [0.04, 0.96], [0.1, 1.06], [0.42, 1.0], [0.68, 0.82], [0.8, 0.5], [0.84, 0.2], [0.66, 0]];
  const shape = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  shape.holes.push(new THREE.Path().absarc(0.42, 0.63, 0.21, 0, Math.PI * 2, true));
  pick(mesh(group, new THREE.ExtrudeGeometry(shape, { depth: 0.42, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.035, bevelSegments: 2 }), M.washStone, 0, BH + N * CH + 0.04, -0.21));

  // 碑旁的鵝掌藤：綠葉夾黃斑，讓開碑文
  const gold = new THREE.MeshToonMaterial({ color: '#e3d35c' });
  for (const [x, z, r] of [[-1.55, 0.75, 0.42], [-1.75, 0.05, 0.45], [1.55, 0.75, 0.42], [1.8, 0.05, 0.5], [-0.95, 1.25, 0.26], [-0.3, 1.35, 0.22], [0.4, 1.35, 0.22], [1.0, 1.25, 0.26]]) {
    mesh(group, new THREE.DodecahedronGeometry(r, 1), M.treeLight, x, r * 0.55, z);
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4 + x;
      mesh(group, new THREE.DodecahedronGeometry(r * 0.2, 0), gold, x + Math.cos(a) * r * 0.75, r * (0.75 + 0.2 * (i % 3)), z + Math.sin(a) * r * 0.75);
    }
  }
}

// 海豚門外側（2025-07 街景）：左邊是南門地下停車場 B 梯小屋，中間粉紅磚走道，右邊花台與電箱
// gate：校門群組，+Z 朝南昌街、+X 朝北
export function addDolphinGateSurroundings(builder, gate) {
  const M = builder.materials;
  const box = (w, h, d, mat, x, y, z) => mesh(gate, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const yellow = new THREE.MeshToonMaterial({ color: '#f0c419' });
  const path = mesh(gate, new THREE.PlaneGeometry(3.4, 5), M.plazaPink, 0, 0.07, 2.5);
  path.rotation.x = -Math.PI / 2;
  path.castShadow = false;

  // B 梯小屋
  const hx = -5.4, hz = 1.95;
  box(5.6, 2.7, 2.9, yellow, hx, 1.35, hz);
  box(5.9, 0.28, 3.2, yellow, hx, 2.84, hz);
  box(1.1, 2.0, 0.06, M.metal, hx + 0.4, 1.2, hz + 1.46);      // 門洞
  box(1.5, 0.2, 0.7, M.washStone, hx + 0.4, 0.1, hz + 1.75);   // 門前台階
  decal(gate, 1.15, 1.75, 160, (g, w, h) => {                  // 打開的不鏽鋼門
    g.fillStyle = '#b4b0a6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.fillRect(w * 0.14, h * 0.1, w * 0.72, h * 0.22);
    g.fillStyle = '#16181c'; g.fillRect(w * 0.14, h * 0.32, w * 0.72, h * 0.12);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 50px ${HEI}`; g.fillText('B 梯', w / 2, h * 0.215);
    g.fillStyle = '#ffffff'; g.font = `700 25px ${HEI}`; g.fillText('往停車場', w / 2, h * 0.382);
  }).position.set(hx + 1.55, 1.22, hz + 1.48);
  decal(gate, 1.7, 0.5, 160, (g, w, h) => {
    g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 42px ${HEI}`; g.fillText('南門地下停車場', w / 2, h / 2, w * 0.96);
  }).position.set(hx - 1.6, 1.6, hz + 1.47);

  // 兩側花台
  for (const [x, w] of [[-2.15, 0.7], [4.0, 4.4]]) {
    box(w, 0.42, 3.4, M.washStone, x, 0.21, 2.0);
    box(w - 0.24, 0.08, 3.16, M.artificialTurf, x, 0.44, 2.0);
  }
  for (const [x, z, r] of [[2.6, 1.1, 0.5], [3.6, 0.9, 0.7], [4.8, 1.0, 0.62]]) mesh(gate, new THREE.DodecahedronGeometry(r, 1), M.treeLight, x, 0.45 + r * 0.7, z);

  // 電箱與黃黑警示底座
  const stripes = new THREE.MeshToonMaterial({ map: canvasTexture(256, 32, (g, w, h) => {
    g.fillStyle = '#e8a33a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#25262a';
    for (let x = -32; x < w; x += 44) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 22, h); g.lineTo(x + 44, 0); g.lineTo(x + 22, 0); g.fill(); }
  }) });
  box(2.7, 0.22, 0.95, stripes, 4.7, 0.55, 3.0);
  box(1.05, 1.0, 0.8, M.silverArt, 4.0, 1.16, 3.0);
  box(1.35, 1.3, 0.8, new THREE.MeshToonMaterial({ color: '#8fae9c' }), 5.3, 1.31, 3.0);

  // 圍籬上的校園導覽牌
  decal(gate, 1.5, 1.0, 160, (g, w, h) => {
    g.fillStyle = '#6cc3ea'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f7fbf4'; g.fillRect(w * 0.07, h * 0.12, w * 0.86, h * 0.76);
    g.strokeStyle = '#b0202c'; g.lineWidth = 7; g.strokeRect(w * 0.16, h * 0.24, w * 0.62, h * 0.52);
    g.fillStyle = '#8fce6b'; g.fillRect(w * 0.18, h * 0.27, w * 0.58, h * 0.46);
    g.fillStyle = '#2f7fd6'; g.fillRect(w * 0.46, h * 0.31, w * 0.24, h * 0.2);
    g.fillStyle = '#d8232f'; g.beginPath(); g.arc(w * 0.78, h * 0.34, 9, 0, Math.PI * 2); g.fill();
  }).position.set(2.9, 1.55, 0.12);
}

// 科學館側門外側（2025-07 街景）：導盲磚穿過一對彩虹護欄，接南昌街斑馬線；科學館牆邊有公佈欄
// gate：校門群組，+Z 朝南昌街、+X 朝東
export function addScienceGateSurroundings(builder, gate) {
  const M = builder.materials;
  const flat = (w, d, mat, x, y, z) => {
    const m = mesh(gate, new THREE.PlaneGeometry(w, d), mat, x, y, z);
    m.rotation.x = -Math.PI / 2;
    m.castShadow = false;
  };
  flat(3.6, 3.4, M.parkingPave, 0, 0.06, 1.75);
  flat(0.9, 3.4, new THREE.MeshToonMaterial({ color: '#b98a5e' }), 0, 0.075, 1.75); // 導盲磚
  for (let i = 0; i < 7; i++) flat(3.4, 0.85, M.lineWhite, 0, 0.07, 4.6 + i * 1.8);   // 斑馬線

  // 彩色輪圈路擋：與汽車入口旁同款，平行圍牆、縮小比例、左右各前後並排兩個、放在灰色鋪面外側的綠色草地上（老師 2026-12-19 畫線指定）
  for (const dx of [-2.7, 2.7]) {
    for (const dz of [1.0, 2.75]) builder.addTireRack(gate.position.x + dx, gate.position.z + dz, 0, 0.65);
  }
  // 公佈欄
  for (const x of [-4.6, -2.9]) mesh(gate, new THREE.CylinderGeometry(0.05, 0.05, 2.3, 8), M.silverArt, x, 1.15, 0.5);
  mesh(gate, new THREE.BoxGeometry(1.8, 1.35, 0.14), M.silverArt, -3.75, 1.5, 0.5);
  decal(gate, 1.66, 1.2, 150, (g, w, h) => {
    g.fillStyle = '#7d8791'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#23408f'; g.fillRect(0, 0, w, h * 0.22);
    g.fillStyle = '#ffffff'; g.font = `700 26px ${HEI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('公佈欄', w / 2, h * 0.115);
    g.fillStyle = '#f4f1e8'; g.fillRect(w * 0.2, h * 0.36, w * 0.16, h * 0.34); g.fillRect(w * 0.66, h * 0.32, w * 0.14, h * 0.38);
  }).position.set(-3.75, 1.5, 0.585);
}

// ---------- 校友館雨庇彩繪：QR Code（學校官網）＋六個公仔（IMG_3749） ----------
// 內容為 http://www.lotes.ilc.edu.tw/，與實景相同；每列一個 29 位元的十六進位數
const LOTES_QR = '1fd7e77f,10599c41,174b135d,1751685d,17475e5d,104eb641,1fd5557f,183e00,16eba84b,1621eef1,1bcb94e6,22110b9,1cd2680c,a35ec3,edeb6df,103955a2,196c77b2,b195506,1278f92c,63ccd84,19c0d9fc,113d1f,1fdd675a,105ae511,174915fd,175e009e,175f8da5,10472daa,1fd10dca';

function drawAlumniMural(g, W, H) {
  g.fillStyle = '#eef0f0'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#d3d8da'; g.lineWidth = 1.5;
  for (let x = 0; x < W; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // QR Code
  g.fillStyle = '#fbf8ea'; g.fillRect(40, 0, 300, H);
  g.fillStyle = '#15171a';
  const rows = LOTES_QR.split(','), n = rows.length, c = 8, ox = 190 - n * c / 2, oy = H / 2 - n * c / 2;
  rows.forEach((r, y) => [...parseInt(r, 16).toString(2).padStart(n, '0')].forEach((v, x) => { if (v === '1') g.fillRect(ox + x * c, oy + y * c, c, c); }));

  const INK = '#23262b', SKIN = '#fbe3bd', YEL = '#f2df3f', RED = '#d93f5c', TEAL = '#4db8bd';
  g.lineJoin = g.lineCap = 'round';
  const paint = (fill, lw = 5) => { g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
  const oval = (x, y, rx, ry, fill, lw, a = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); paint(fill, lw); };
  const rect = (x, y, w, h, r, fill, lw) => { // 圓角矩形，x 為中心
    const l = x - w / 2;
    g.beginPath(); g.moveTo(l + r, y); g.arcTo(l + w, y, l + w, y + h, r); g.arcTo(l + w, y + h, l, y + h, r); g.arcTo(l, y + h, l, y, r); g.arcTo(l, y, l + w, y, r); g.closePath();
    paint(fill, lw);
  };
  const limb = (pts, color, w) => {
    for (const [s, lw] of [[INK, w + 9], [color, w]]) { g.strokeStyle = s; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
  };
  const face = (x, y, d, big = 1) => {
    for (const s of [-1, 1]) { oval(x + s * d, y, 5.5 * big, 9 * big, INK, 0); oval(x + s * d + 2, y - 3 * big, 2 * big, 3 * big, '#ffffff', 0); }
    g.beginPath(); g.arc(x, y + 12 * big, 13 * big, 0.2, Math.PI - 0.2); g.lineWidth = 4; g.strokeStyle = '#b23a3f'; g.stroke();
  };
  const shoes = (x, d, y, fill) => { for (const s of [-1, 1]) oval(x + s * d, y, 25, 14, fill, 5); };

  // 1 紅貝雷帽的小畫家
  let x = 530;
  limb([[x - 30, 172], [x - 72, 186]], SKIN, 13); limb([[x + 30, 170], [x + 66, 150]], SKIN, 13);
  rect(x, 222, 72, 48, 6, RED, 5); shoes(x, 25, 277, '#f7f1e2');
  rect(x, 154, 76, 72, 12, '#6e609b', 5); rect(x, 182, 68, 30, 4, YEL, 0);
  oval(x - 50, 104, 14, 17, SKIN, 5); oval(x + 50, 104, 14, 17, SKIN, 5);
  oval(x, 106, 54, 52, SKIN, 5); face(x, 108, 23);
  g.beginPath(); g.moveTo(x - 66, 78); g.bezierCurveTo(x - 80, 8, x + 80, 4, x + 66, 78); g.quadraticCurveTo(x, 62, x - 66, 78); g.closePath(); paint(RED, 5);
  oval(x - 84, 190, 27, 19, '#ffffff', 5, -0.2); // 調色盤
  [['#3f8fd0', -10, -4], ['#e0494f', 4, -8], ['#59b25c', 10, 4]].forEach(([c2, a, b]) => oval(x - 84 + a, 190 + b, 6, 5, c2, 0));
  limb([[x + 74, 176], [x + 70, 116]], '#8a6a4a', 5); // 畫筆

  // 2 機器人
  x = 800;
  for (const s of [-1, 1]) { rect(x + s * 20, 192, 32, 46, 8, '#5d87ad', 5); rect(x + s * 20, 232, 30, 42, 7, '#8fc0cf', 5); rect(x + s * 22, 268, 38, 19, 8, '#d9eef0', 5); rect(x + s * 64, 72, 26, 116, 9, '#5c93b3', 5); }
  rect(x, 68, 98, 112, 14, '#cfe4e3', 5); rect(x, 100, 70, 36, 4, YEL, 4); rect(x, 160, 96, 24, 4, '#b23a52', 4);
  g.beginPath(); g.moveTo(x, 100); g.lineTo(x, 136); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  rect(x, 18, 56, 44, 16, '#a9bcba', 5); oval(x - 11, 40, 5, 6, INK, 0); oval(x + 11, 40, 5, 6, INK, 0);

  // 3 紅鞋圓盤：外白內藍綠，頂上一圈黃牙
  x = 1090;
  limb([[x - 72, 176], [x - 104, 158], [x - 116, 118]], '#ffffff', 12); limb([[x + 72, 180], [x + 108, 196]], '#ffffff', 12);
  limb([[x - 26, 220], [x - 32, 256]], '#ffffff', 11); limb([[x + 26, 220], [x + 34, 256]], '#ffffff', 11);
  oval(x - 118, 108, 15, 17, '#ffffff', 5); oval(x + 114, 200, 14, 14, '#ffffff', 5);
  oval(x, 128, 99, 108, '#ffffff', 5); oval(x, 122, 90, 100, '#62b7c4', 5);
  oval(x, 128, 69, 76, '#d3e8d8', 0);
  g.beginPath(); g.arc(x, 122, 80, Math.PI * 1.17, Math.PI * 1.83); g.lineWidth = 27; g.lineCap = 'butt'; g.strokeStyle = YEL; g.stroke(); g.lineCap = 'round';
  for (let i = 1; i < 8; i++) { const a = Math.PI * (1.17 + 0.0825 * i); g.beginPath(); g.moveTo(x + Math.cos(a) * 67, 122 + Math.sin(a) * 67); g.lineTo(x + Math.cos(a) * 93, 122 + Math.sin(a) * 93); g.lineWidth = 3; g.strokeStyle = '#a8931f'; g.stroke(); }
  face(x, 124, 34, 1.3);
  for (const s of [-1, 1]) oval(x + s * 38, 269, 30, 21, RED, 5);

  // 4 向日葵
  x = 1405;
  limb([[x - 26, 190], [x - 58, 176]], SKIN, 12); limb([[x + 26, 190], [x + 54, 208]], SKIN, 12);
  for (const s of [-1, 1]) rect(x + s * 18, 226, 33, 44, 6, TEAL, 5);
  shoes(x, 23, 277, '#f7f1e2'); rect(x, 176, 62, 24, 6, '#3d8fa5', 5); rect(x, 196, 66, 34, 4, YEL, 5);
  for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2; oval(x + Math.cos(a) * 73, 98 + Math.sin(a) * 73, 21, 14, YEL, 5, a); }
  oval(x, 98, 72, 72, '#ecd844', 0); oval(x, 98, 58, 59, SKIN, 5); face(x, 96, 27, 1.15);

  // 5 大光頭
  x = 1670;
  limb([[x - 28, 196], [x - 52, 224]], SKIN, 12); limb([[x + 28, 196], [x + 52, 224]], SKIN, 12);
  for (const s of [-1, 1]) rect(x + s * 19, 240, 27, 28, 5, SKIN, 5);
  for (const s of [-1, 1]) oval(x + s * 33, 274, 29, 16, TEAL, 5);
  rect(x, 180, 70, 40, 10, '#c9415a', 5); rect(x, 212, 78, 36, 5, YEL, 5);
  g.beginPath(); g.moveTo(x - 30, 182); g.bezierCurveTo(x - 110, 108, x - 80, 12, x, 12); g.bezierCurveTo(x + 80, 12, x + 110, 108, x + 30, 182); g.closePath(); paint('#f7d6a4', 5);
  face(x, 112, 28, 1.05);
  for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 28, 92, 10, Math.PI * 1.15, Math.PI * 1.85); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }

  // 6 灰帽子的小孩
  x = 1925;
  limb([[x - 28, 164], [x - 56, 196]], SKIN, 12); limb([[x + 28, 164], [x + 58, 190]], SKIN, 12);
  for (const s of [-1, 1]) { rect(x + s * 18, 240, 24, 28, 5, SKIN, 5); oval(x + s * 27, 275, 24, 14, '#7cc8cc', 5); }
  rect(x, 144, 72, 66, 16, '#f5c796', 5); rect(x, 202, 106, 40, 5, YEL, 5);
  oval(x - 46, 96, 13, 16, SKIN, 5); oval(x, 100, 50, 46, SKIN, 5); face(x + 4, 104, 20);
  g.beginPath(); g.moveTo(x - 60, 82); g.bezierCurveTo(x - 66, 12, x + 56, 10, x + 66, 92); g.quadraticCurveTo(x + 4, 58, x - 60, 82); g.closePath(); paint('#73777d', 5);
}

// group：校友館群組，front：雨庇正面的 X（面朝 -X），z：中心
export function addAlumniCanopyMural(group, front, y, z, w, h) {
  const tex = canvasTexture(3147, 450, (g) => { g.scale(1.5, 1.5); drawAlumniMural(g, 2098, 300); });
  tex.anisotropy = 8;
  const m = mesh(group, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }), front - 0.02, y, z);
  m.rotation.y = -Math.PI / 2;
  m.castShadow = false;
}

// 科學館西側出入口：沿整面牆的一長排石階、上方整排平台（老師 2026-12-19 指定），兩端白磁磚矮牆貼藍色磚飾（2025-07 街景）
// wallX：西牆的 X（門朝 -X）
export function addScienceEntrance(builder, group, wallX, depth) {
  const M = builder.materials, H = 0.75, HW = depth / 2 - 0.3, LAND = 1.7, STEPS = 4, TREAD = 0.4;
  const box = (w, h, d, mat, x, y, z) => mesh(group, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  box(LAND, H, HW * 2, M.washStoneLight, wallX - LAND / 2, H / 2, 0);
  for (let k = 1; k <= STEPS; k++) {
    const h = H - k * H / (STEPS + 1);
    box(TREAD, h, HW * 2, M.washStoneLight, wallX - LAND - (k - 0.5) * TREAD, h / 2, 0);
  }

  // 兩側矮牆：平台段水平、石階段順著往下
  const END = LAND + STEPS * TREAD + 0.1;
  const profile = [[0, 0], [END, 0], [END, 0.75], [LAND, H + 0.85], [0, H + 0.85]];
  const art = (g, w, h) => {
    g.fillStyle = '#2f6fb5';
    for (const x of [0.04, 0.5]) g.fillRect(w * x, h * 0.2, w * 0.035, h * 0.62);
    g.strokeStyle = '#3f86c9'; g.lineWidth = 11; g.lineCap = 'round';
    for (const x0 of [0.14, 0.6]) for (let i = 0; i < 3; i++) {
      const x = w * (x0 + i * 0.11);
      g.beginPath(); g.moveTo(x, h * 0.34); g.quadraticCurveTo(x + w * 0.05, h * 0.2, x + w * 0.07, h * 0.45); g.quadraticCurveTo(x + w * 0.02, h * 0.62, x + w * 0.075, h * 0.74); g.stroke();
    }
  };
  for (const s of [-1, 1]) {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(profile.map(([x, y]) => new THREE.Vector2(-x, y))), { depth: 0.22, bevelEnabled: false });
    mesh(group, geo, M.tileWhite, wallX, 0, s * (HW + 0.11) - 0.11);
    const t = decal(group, 1.7, 0.6, 180, art);
    t.position.set(wallX - 1.0, 0.95, s * (HW + 0.23));
    if (s < 0) t.rotation.y = Math.PI;
  }
}

// 科學館門片貼圖：不鏽鋼四扇門，外側兩扇是鍛鐵花窗、中間兩扇玻璃貼八角星徽
function drawScienceDoor(g, W, H) {
  const steel = g.createLinearGradient(0, 0, W, 0);
  for (let i = 0; i <= 12; i++) steel.addColorStop(i / 12, ['#c9d0d6', '#f3f6f8', '#aab3bb'][i % 3]);
  g.fillStyle = steel; g.fillRect(0, 0, W, H);
  const lw = W / 4, line = (x, w, c) => { g.fillStyle = c; g.fillRect(x - w / 2, 0, w, H); };
  const curl = (x, y, r, dir, up) => { // 一個鐵花渦卷
    g.beginPath();
    for (let t = 0; t <= 1.001; t += 0.05) {
      const a = t * Math.PI * 2.6, q = r * (1 - t * 0.78);
      const px = x + dir * (r - Math.cos(a) * q), py = y + up * Math.sin(a) * q;
      t ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
  };
  for (let i = 0; i < 4; i++) {
    const x0 = i * lw, outer = i === 0 || i === 3, m = lw * (outer ? 0.13 : 0.16), gw = lw - m * 2, cx = x0 + lw / 2;
    const top = outer ? H * 0.2 : H * 0.06, bot = H * 0.93;
    if (outer) { g.fillStyle = '#a9b8b8'; g.fillRect(x0 + m, H * 0.04, gw, H * 0.12); } // 花窗上方小氣窗
    const glass = g.createLinearGradient(0, top, 0, bot);
    glass.addColorStop(0, outer ? '#7d9294' : '#6f8a90'); glass.addColorStop(1, outer ? '#43575c' : '#33474d');
    g.fillStyle = glass; g.fillRect(x0 + m, top, gw, bot - top);
    if (outer) {
      g.strokeStyle = '#3b2a22'; g.lineCap = 'round'; g.lineWidth = lw * 0.03;
      g.strokeRect(x0 + m + 3, top + 3, gw - 6, bot - top - 6);
      g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, bot); g.stroke();
      const h = bot - top, mid = (top + bot) / 2;
      g.lineWidth = lw * 0.024;
      for (const d of [-1, 1]) {
        for (const [f, r, u] of [[0.07, 0.15, 1], [0.24, 0.13, -1], [0.34, 0.11, 1], [0.66, 0.11, -1], [0.76, 0.13, 1], [0.93, 0.15, -1]]) curl(cx, top + h * f, lw * r, d, u);
        g.beginPath(); g.moveTo(cx, top + h * 0.12); g.bezierCurveTo(cx + d * gw * 0.55, top + h * 0.3, cx + d * gw * 0.5, mid, cx + d * gw * 0.12, mid); g.stroke();
        g.beginPath(); g.moveTo(cx, bot - h * 0.12); g.bezierCurveTo(cx + d * gw * 0.55, bot - h * 0.3, cx + d * gw * 0.5, mid, cx + d * gw * 0.12, mid); g.stroke();
      }
      g.fillStyle = '#5a4032'; // 中央花朵
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.ellipse(cx + Math.cos(a) * lw * 0.1, mid + Math.sin(a) * lw * 0.1, lw * 0.085, lw * 0.045, a, 0, 7); g.fill(); }
      g.fillStyle = '#8a6a4c'; g.beginPath(); g.arc(cx, mid, lw * 0.05, 0, 7); g.fill();
    } else {
      // 霧面貼膜＋八角星徽
      const cy = H * 0.58, R = gw * 0.47;
      g.fillStyle = '#a9bdb8'; g.fillRect(x0 + m, cy - R * 1.6, gw, R * 3.2);
      const star = (rx, ry, k, rot, c) => {
        g.fillStyle = c; g.beginPath();
        for (let j = 0; j < 8; j++) { const a = rot + j * Math.PI / 4, q = j % 2 ? k : 1; g.lineTo(cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q); }
        g.fill();
      };
      star(R * 1.12, R * 1.12, 0.6, Math.PI / 4, '#4d5b55');
      star(R, R * 1.4, 0.62, 0, '#26322f');
      g.strokeStyle = '#c9d8d2'; g.lineWidth = R * 0.07;
      g.beginPath(); g.moveTo(cx, cy - R * 0.95); g.lineTo(cx + R * 0.6, cy); g.lineTo(cx, cy + R * 0.95); g.lineTo(cx - R * 0.6, cy); g.closePath(); g.stroke();
      g.beginPath(); g.arc(cx, cy, R * 0.24, 0, 7); g.moveTo(cx, cy - R * 0.8); g.lineTo(cx, cy + R * 0.8); g.stroke();
    }
  }
  for (const i of [1, 2, 3]) line(i * lw, W * 0.006, i === 2 ? '#3c454b' : '#7d878f');
}

// 科學館西側正面（面向停車場；老師 2026-12-21 提供門口實景照，二樓拱窗依停車場街景）
// 大理石門面＋金字館名、黑色花崗岩門框、不鏽鋼門、兩側匾額、白磁磚弧形雨遮與弧牆、二樓紅磚大拱窗
export function addScienceFront(builder, group, wallX, depth) {
  const M = builder.materials, H = 0.75, HALF = depth / 2;
  const front = new THREE.Group(); // 轉正後：+X 為面對門時的右手邊、+Z 朝停車場
  front.position.x = wallX;
  front.rotation.y = -Math.PI / 2;
  group.add(front);
  const box = (w, h, d, mat, x, y, z) => mesh(front, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  const slab = (shape, d, mat, z) => mesh(front, new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 28 }), mat, 0, 0, z);
  const flat = (w, h, px, draw, x, y, z) => { // 不透明貼圖（匾額、門片）
    const m = mesh(front, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTexture(Math.round(w * px), Math.round(h * px), draw) }), x, y, z);
    m.material.map.anisotropy = 8; m.castShadow = false;
    return m;
  };
  const text = (w, h, px, draw, x, y, z) => {
    const m = decal(front, w, h, px, draw);
    m.material.map.anisotropy = 8; m.position.set(x, y, z);
    return m;
  };
  const toon = (color, map) => new THREE.MeshToonMaterial({ color, map: map || null, gradientMap: M.redBrick.gradientMap });
  const granite = toon('#23282c'), bronze = toon('#7a5a2c'), wood = toon('#b4511f');

  // --- 底牆：一、二樓紅磚 ---
  box(depth + 0.1, 8.1, 0.2, M.redBrick, 0, 4.05, 0.1);

  // --- 二樓：白牆挖三個大半圓拱，拱裡是紅磚與半圓格子窗 ---
  const wall = new THREE.Shape([[-HALF - 0.05, 5], [HALF + 0.05, 5], [HALF + 0.05, 8.9], [-HALF - 0.05, 8.9]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const cx of [-6.8, 0, 6.8]) {
    const hole = new THREE.Path();
    hole.moveTo(cx - 3, 5.35); hole.lineTo(cx + 3, 5.35);
    hole.absarc(cx, 5.35, 3, 0, Math.PI, false);
    wall.holes.push(hole);

    const y = 6.1, r = 1.95, half = (q) => { const s = new THREE.Shape(); s.moveTo(cx - q, y); s.lineTo(cx + q, y); s.absarc(cx, y, q, 0, Math.PI, false); return s; };
    slab(half(r + 0.14), 0.1, M.windowFrame, 0.2);
    slab(half(r), 0.05, M.carGlass, 0.3);
    for (const vx of [-1.2, -0.4, 0.4, 1.2]) { const h = Math.sqrt(r * r - vx * vx); box(0.08, h, 0.1, M.windowFrame, cx + vx, y + h / 2, 0.36); }
    box(3.55, 0.08, 0.1, M.windowFrame, cx, y + 0.85, 0.36);
    box(r * 2 + 0.6, 0.14, 0.3, M.washStoneLight, cx, y - 0.07, 0.32);
  }
  slab(wall, 0.42, M.tileWhite, 0.12);
  box(depth + 0.5, 1.25, 1.0, M.washStoneLight, 0, 9.4, 0.5); // 頂樓外挑女兒牆

  // --- 雨遮：整面寬的薄板，門口上方加深、白磁磚封邊下緣呈弧形 ---
  box(depth + 0.1, 0.3, 1.15, M.washStoneLight, 0, 4.98, 0.6);
  box(9.6, 0.22, 2.3, M.washStoneLight, 0, 4.98, 1.15);
  const edge = new THREE.Shape();
  edge.moveTo(-4.85, 4.72); edge.quadraticCurveTo(0, 5.0, 4.85, 4.72);
  edge.lineTo(4.85, 5.35); edge.quadraticCurveTo(0, 5.62, -4.85, 5.35);
  slab(edge, 0.14, M.tileWhite, 2.28);
  for (const s of [-1, 1]) box(0.14, 0.63, 1.2, M.tileWhite, s * 4.78, 5.03, 1.7);

  // --- 一樓兩側：白框格子窗與往外下降的白磁磚弧牆 ---
  for (const s of [-1, 1]) {
    for (const x of [5.15, 7.05, 8.95]) box(1.5, 1.75, 0.12, M.window, s * x, 3.25, 0.26);
    const flare = new THREE.Shape();
    flare.moveTo(s * 3.3, H); flare.lineTo(s * 3.3, H + 1.75);
    flare.quadraticCurveTo(s * 4.3, H + 0.35, s * 7.6, H); flare.closePath();
    slab(flare, 0.3, M.tileWhite, 0.2);
  }

  // --- 大理石門面 ---
  const marble = canvasTexture(1024, 640, (g, W, Q) => {
    g.fillStyle = '#c3c8cc'; g.fillRect(0, 0, W, Q);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.lineCap = 'round';
    for (let i = 0; i < 120; i++) {
      const x = rnd() * W, y = rnd() * Q, l = 60 + rnd() * 190, dark = rnd() < 0.6;
      g.strokeStyle = dark ? `rgba(92,102,112,${0.12 + rnd() * 0.3})` : `rgba(248,250,252,${0.3 + rnd() * 0.4})`;
      g.lineWidth = 1 + rnd() * (dark ? 7 : 12);
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y - l * 0.35 * rnd(), x + l * 0.6, y - l * 0.1, x + l, y - l * (0.3 + rnd() * 0.4)); g.stroke();
    }
    g.strokeStyle = 'rgba(80,88,96,0.55)'; g.lineWidth = 2;
    for (let i = 1; i < 10; i++) { g.beginPath(); g.moveTo(W * i / 10, 0); g.lineTo(W * i / 10, Q); g.stroke(); }
    for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, Q * i / 4); g.lineTo(W, Q * i / 4); g.stroke(); }
  });
  const T = H + 4.05, marbleMat = toon('#ffffff', marble);
  box(6.7, T - H, 0.36, marbleMat, 0, (T + H) / 2, 0.3);

  // 館名金字：深色襯底疊出厚度
  const name = (c, off) => (g, W, Q) => {
    g.font = `900 ${Q * 0.78}px ${KAI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.fillStyle = c; g.strokeStyle = off; g.lineWidth = Q * 0.07;
    [...'羅東少年科學教育中心'].forEach((ch, i) => { const x = W * (i + 0.5) / 10; g.strokeText(ch, x, Q * 0.53); g.fillText(ch, x, Q * 0.53); });
  };
  for (let i = 0; i < 3; i++) text(6, 0.66, 190, i < 2 ? name('#5f3f0c', '#5f3f0c') : name('#ffd24a', '#8a5a10'), -0.12, T - 0.58, 0.5 + i * 0.025);
  // 右側題字小匾
  flat(0.24, 0.98, 260, (g, W, Q) => {
    g.fillStyle = '#6d1f1c'; g.fillRect(0, 0, W, Q);
    column(g, '吳大猷題', W / 2, Q * 0.13, W * 0.68, Q * 0.19, '#e9bd7a', 900);
    g.fillStyle = '#d6a94f'; g.fillRect(W * 0.25, Q * 0.85, W * 0.5, W * 0.45);
  }, 3.08, T - 0.66, 0.5);

  // --- 黑色花崗岩門框＋不鏽鋼門 ---
  const DW = 4.3, DH = 2.65;
  for (const s of [-1, 1]) box(0.2, DH + 0.2, 0.26, granite, s * (DW / 2 + 0.1), H + (DH + 0.2) / 2, 0.56);
  box(DW, 0.2, 0.26, granite, 0, H + DH + 0.1, 0.56);
  flat(DW, DH, 300, drawScienceDoor, 0, H + DH / 2, 0.5);
  for (const x of [-DW / 4, 0, DW / 4]) box(0.07, DH, 0.08, M.silverArt, x, H + DH / 2, 0.53);
  for (const s of [-1, 1]) box(0.05, 0.75, 0.06, M.silverArt, s * 0.17, H + 1.15, 0.6); // 門把
  box(DW + 0.4, 0.06, 0.5, granite, 0, H + 0.03, 0.72);                                // 門檻

  // --- 左側黑底金字雙匾、右側木匾 ---
  box(0.8, 2.36, 0.08, M.silverArt, -2.86, H + 1.55, 0.52);
  flat(0.74, 2.24, 360, (g, W, Q) => {
    g.fillStyle = '#14181b'; g.fillRect(0, 0, W, Q);
    const gold = '#ffd35a', step = Q * 0.0645, wide = 1.4; // 字壓扁一點，照實物比例
    g.scale(wide, 1); W /= wide;
    column(g, '財團法人尊親科學文化教育基金會', W * 0.26, step * 0.8, step * 0.9, step, gold, 900);
    column(g, '財團法人', W * 0.88, step * 0.75, step * 0.58, step * 0.9, gold, 900);
    column(g, '宜蘭縣', W * 0.62, step * 0.75, step * 0.58, step * 1.35, gold, 900);
    column(g, '羅東國民小學教育基金會', W * 0.75, step * 4.8, step * 0.9, step, gold, 900);
  }, -2.86, H + 1.55, 0.575);
  const plank = new THREE.Shape(), PW = 0.33, PY = H + 0.5, PH = 2.1;
  plank.moveTo(2.86 - PW, PY);
  for (let i = 0; i <= 14; i++) plank.lineTo(2.86 + PW + Math.sin(i * 1.7) * 0.018, PY + PH * i / 14);
  for (let i = 14; i >= 0; i--) plank.lineTo(2.86 - PW + Math.sin(i * 2.1) * 0.018, PY + PH * i / 14);
  slab(plank, 0.07, wood, 0.48);
  text(0.6, 2.0, 360, (g, W, Q) => {
    column(g, '羅東鎮家長會長聯誼會', W / 2, Q * 0.14, Q * 0.078, Q * 0.089, '#22140c', 900);
    g.strokeStyle = '#e39a3b'; g.lineWidth = 5; // 上方金色小徽
    for (const d of [-1, 0, 1]) { g.beginPath(); g.arc(W / 2 + d * W * 0.12, Q * 0.045, W * 0.07, 0, 7); g.stroke(); }
  }, 2.86, PY + PH / 2, 0.565);

  // --- 門邊小物：門鈴對講機、禁菸告示、監視器 ---
  box(0.15, 0.24, 0.06, M.wallWhite, -2.36, H + 1.2, 0.72);
  box(0.09, 0.08, 0.03, M.playBlue, -2.36, H + 1.16, 0.76);
  flat(0.2, 0.22, 400, (g, W, Q) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, Q);
    g.strokeStyle = '#d6332c'; g.lineWidth = W * 0.09;
    g.beginPath(); g.arc(W / 2, Q / 2, W * 0.33, 0, 7); g.moveTo(W * 0.27, Q * 0.29); g.lineTo(W * 0.73, Q * 0.71); g.stroke();
    g.fillStyle = '#333'; g.fillRect(W * 0.28, Q * 0.47, W * 0.44, Q * 0.07);
  }, -2.0, H + 1.72, 0.58);
  box(0.24, 0.12, 0.14, M.wallWhite, -4.0, 4.5, 0.28);
  mesh(front, new THREE.SphereGeometry(0.09, 14, 10), M.metal, -4.0, 4.4, 0.36);

  // --- 雨遮下：吸頂燈座與省電燈泡、灰色電線管；上方投射燈 ---
  mesh(front, new THREE.CylinderGeometry(0.42, 0.36, 0.08, 24), toon('#c99a45'), 0, 4.83, 1.35);
  for (const [x, z, m] of [[-0.18, 1.42, M.wallWhite], [0, 1.25, M.wallWhite], [0.2, 1.4, M.gateLime]]) mesh(front, new THREE.CylinderGeometry(0.05, 0.05, 0.2, 10), m, x, 4.7, z);
  const pipe = mesh(front, new THREE.CylinderGeometry(0.035, 0.035, depth - 1, 8), M.washStone, 0, 4.76, 0.62);
  pipe.rotation.z = Math.PI / 2;
  const lamp = new THREE.Group();
  lamp.position.set(3.7, 5.75, 2.3); lamp.rotation.x = 0.45;
  front.add(lamp);
  mesh(lamp, new THREE.BoxGeometry(0.62, 0.46, 0.14), M.metal);
  mesh(lamp, new THREE.BoxGeometry(0.5, 0.34, 0.04), M.wallWhite, 0, 0, 0.08);
  box(0.08, 0.5, 0.08, M.metal, 3.7, 5.55, 2.2);

  // --- 門右側盆栽小樹（鵝掌藤） ---
  mesh(front, new THREE.CylinderGeometry(0.27, 0.2, 0.42, 16), bronze, 3.75, H + 0.21, 0.98);
  const stem = (x0, y0, x1, y1) => {
    const m = mesh(front, new THREE.CylinderGeometry(0.02, 0.03, Math.hypot(x1 - x0, y1 - y0), 6), M.trunk, (x0 + x1) / 2, (y0 + y1) / 2, 0.98);
    m.rotation.z = -Math.atan2(x1 - x0, y1 - y0);
  };
  stem(3.75, H + 0.4, 3.82, H + 1.0); stem(3.82, H + 1.0, 3.6, H + 1.5); stem(3.82, H + 1.0, 4.1, H + 1.42);
  const leaf = new THREE.SphereGeometry(0.17, 8, 6), greens = [M.treeAccent, toon('#7fb23c')];
  for (const [x, y, k] of [[3.6, 1.52, 1], [4.1, 1.44, 1], [3.78, 0.72, 0], [3.95, 1.05, 0]]) {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + x, m = mesh(front, leaf, greens[(i + k) % 2], x + Math.cos(a) * 0.17, H + y + (i % 2) * 0.05, 0.98 + Math.sin(a) * 0.17);
      m.scale.set(1, 0.24, 0.5); m.rotation.set(0, -a, -0.35);
    }
  }
}

export function buildLandmarks(builder) {
  buildBellTower(builder);
  buildAvenueStone(builder);
  buildYingxiSteles(builder);
  buildCentenaryStone(builder);
  buildCihuiArt(builder);
  buildZunqinMonument(builder);
  for (const [x, z, h] of [[-31, 27.7, 3.9], [-27, 27.9, 3.5], [-22.8, 27.7, 4.1], [-41.8, 18.5, 3.8]]) buildFanPalm(builder, x, z, h);
}
