// 場景精緻化：建模完成後統一處理——補窗框、外牆圓角、蓬鬆樹冠、世界比例 UV，
// 再把同一棟、同一材質的網格合併成一個，減少繪圖指令。
// 點選判定用的網格會留在原位（不繪製），所以點選與發光效果照舊。
import * as THREE from '../vendor/three.module.js';

const FRAME_STYLE = { hanyu: 'frameRed', yingxi: 'frameRed' }; // 依實景：這兩棟為紅褐窗框，其餘白框
const _v = new THREE.Vector3();

// ---------- 幾何小工具 ----------
function toArrays(g) {
  const { position, normal, uv, color } = g.attributes, n = position.count;
  return {
    pos: Array.from(position.array),
    nor: Array.from(normal.array),
    uv: uv ? Array.from(uv.array) : new Array(n * 2).fill(0),
    col: color ? Array.from(color.array) : null,
    index: g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i)
  };
}

function fromArrays({ pos, nor, uv, index }) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

// 垂直邊帶圓角的牆體
function roundedWall(w, h, d, r) {
  const ring = [], seg = 4;
  [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], q) => {
    for (let i = 0; i <= seg; i++) {
      const a = (q + i / seg) * Math.PI / 2;
      ring.push([sx * (w / 2 - r) + Math.cos(a) * r, sz * (d / 2 - r) + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
    }
  });
  const pos = [], nor = [], uv = [], index = [], n = ring.length;
  let run = 0;
  for (let i = 0; i <= n; i++) {
    const p = ring[i % n], prev = ring[(i + n - 1) % n], b = i * 2;
    if (i) run += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
    for (const y of [-h / 2, h / 2]) { pos.push(p[0], y, p[1]); nor.push(p[2], 0, p[3]); uv.push(run, y); }
    if (i) index.push(b - 2, b - 1, b, b, b - 1, b + 1);
  }
  for (const s of [1, -1]) {
    const c = pos.length / 3;
    pos.push(0, s * h / 2, 0); nor.push(0, s, 0); uv.push(0, 0);
    ring.forEach(p => { pos.push(p[0], s * h / 2, p[1]); nor.push(0, s, 0); uv.push(p[0], p[1]); });
    for (let i = 0; i < n; i++) {
      const a = c + 1 + i, b = c + 1 + (i + 1) % n;
      if (s > 0) index.push(c, b, a); else index.push(c, a, b);
    }
  }
  const g = fromArrays({ pos, nor, uv, index });
  g.userData.metricUv = true;
  return g;
}

// 蓬鬆樹冠：球面依數個葉團方向外凸；頂亮底暗寫進頂點色
function puffyCrown(radius, seed) {
  const COLS = 26, ROWS = 18, LOBES = 13;
  const g = new THREE.SphereGeometry(1, COLS, ROWS);
  let s = seed * 97.13;
  const rnd = () => { s = Math.sin(s * 12.9898 + 4.1414) * 43758.5453; s -= Math.floor(s); return s; };
  const lobes = Array.from({ length: LOBES }, (_, i) => {
    const y = 1 - (i + 0.5) / LOBES * 1.75, a = i * 2.39996 + rnd() * 0.7, q = Math.sqrt(Math.max(0, 1 - y * y));
    return [new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q), 0.85 + rnd() * 0.3];
  });
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    _v.fromBufferAttribute(p, i).normalize();
    let m = 0;
    for (const [l, k] of lobes) m = Math.max(m, k * Math.exp((_v.dot(l) - 1) * 7));
    const r = radius * (0.78 + 0.3 * m);
    const shade = Math.min(1.12, 0.62 + 0.3 * (_v.y * 0.5 + 0.5) + 0.26 * m);
    col.set([shade, shade, shade * 0.94], i * 3);
    p.setXYZ(i, _v.x * r, _v.y * r * 0.9, _v.z * r);
  }
  g.computeVertexNormals();
  // 球面接縫兩側法線取平均，避免出現一條直線
  const n = g.attributes.normal;
  for (let y = 0; y <= ROWS; y++) {
    const a = y * (COLS + 1), b = a + COLS;
    _v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, _v.x, _v.y, _v.z); n.setXYZ(b, _v.x, _v.y, _v.z);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

// 椰子羽狀葉：一條下垂葉軸，兩側排列小葉片（+Z 為伸展方向）
export function createPalmFrond(length = 4.6) {
  const pos = [], nor = [], uv = [], index = [], n = 13;
  const spine = (t) => [0, Math.sin(t * Math.PI * 0.62) * 1.5 - t * t * 2.3, t * length * 0.86];
  const tri = (a, b, c, nn) => {
    const i = pos.length / 3;
    pos.push(...a, ...b, ...c); nor.push(...nn, ...nn, ...nn); uv.push(0, 0, 0, 0, 0, 0); index.push(i, i + 1, i + 2);
  };
  for (let i = 0; i < n; i++) {
    const t = i / n, a = spine(t), b = spine(t + 1.15 / n), c = spine(Math.min(1, t + 0.2));
    const w = 1.25 * Math.sin((0.16 + t * 0.8) * Math.PI) + 0.12;
    tri(a, b, [w, c[1] - 0.42 * w, c[2] + 0.1], [0.45, 0.89, 0]);
    tri(b, a, [-w, c[1] - 0.42 * w, c[2] + 0.1], [-0.45, 0.89, 0]);
  }
  return fromArrays({ pos, nor, uv, index });
}

// 以公尺為單位的 UV：盒狀投影；圓柱則攤平側面
function metricUv(g, scale, d, tile) {
  const par = g.parameters || {}, n = d.pos.length / 3;
  if (g.userData.metricUv) { for (let i = 0; i < n * 2; i++) d.uv[i] /= tile; return; }
  const round = g.type === 'CylinderGeometry' || g.type === 'ConeGeometry';
  const radius = Math.max(par.radiusTop || 0, par.radiusBottom || 0, par.radius || 0);
  const around = Math.max(1, Math.round(2 * Math.PI * radius / tile));
  for (let i = 0; i < n; i++) {
    const x = d.pos[i * 3] * scale.x, y = d.pos[i * 3 + 1] * scale.y, z = d.pos[i * 3 + 2] * scale.z;
    const ax = Math.abs(d.nor[i * 3]), ay = Math.abs(d.nor[i * 3 + 1]), az = Math.abs(d.nor[i * 3 + 2]);
    let u = x, v = y;
    if (round && ay < 0.7) u = d.uv[i * 2] * around * tile;
    else if (ay >= ax && ay >= az) v = z;
    else if (ax >= az) u = z;
    d.uv[i * 2] = u / tile; d.uv[i * 2 + 1] = v / tile;
  }
}

// 1px 白線 → 有寬度的地面漆線
function paintStrip(line, half = 0.1) {
  const a = line.geometry.attributes.position, pos = [], nor = [], uv = [], index = [];
  for (let i = 0; i < a.count - 1; i++) {
    const x1 = a.getX(i), y = a.getY(i), z1 = a.getZ(i), x2 = a.getX(i + 1), z2 = a.getZ(i + 1);
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 1e-4) continue;
    const dx = (x2 - x1) / len * half, dz = (z2 - z1) / len * half, b = pos.length / 3;
    pos.push(x1 - dx - dz, y, z1 - dz + dx, x2 + dx - dz, y, z2 + dz + dx, x2 + dx + dz, y, z2 + dz - dx, x1 - dx + dz, y, z1 - dz - dx);
    for (let k = 0; k < 4; k++) { nor.push(0, 1, 0); uv.push(0, 0); }
    index.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return fromArrays({ pos, nor, uv, index });
}

// ---------- 主流程 ----------
export function polishScene(scene, M, interactiveObjects) {
  scene.updateMatrixWorld(true);
  const interactive = new Set(interactiveObjects);
  const walls = new Set([M.hanyu, M.gymnasium, M.tileWhite, M.xiaoyou, M.science, M.washStone, M.washStoneLight,
    M.bailing_main, M.yingxi, M.yingxiBrick, M.concrete, M.stripeDark, M.redBrick, M.roofDark, M.wallWhite]);
  const leaves = new Map([[M.treeFoliage, M.leafDark], [M.treeLight, M.leafMid], [M.treeAccent, M.leafLight]]);
  const ONE = new THREE.Vector3(1, 1, 1);
  const buckets = new Map(), replaced = [], meshes = [], lines = [];
  let crownSeed = 1;

  const ownerOf = (o) => { // 最近一個帶 id 的群組：點選發光以它為單位
    for (let p = o.parent; p && p !== scene; p = p.parent) if (p.userData?.id) return p;
    return scene;
  };

  const add = (owner, material, geometry, world, cast = false, scale = ONE) => {
    const key = `${owner.uuid}|${material.uuid}|${cast}`;
    let b = buckets.get(key);
    if (!b) buckets.set(key, b = { owner, material, cast, pos: [], nor: [], uv: [], col: [], index: [] });
    const d = toArrays(geometry);
    if (material.userData.tile) metricUv(geometry, scale, d, material.userData.tile);
    const m = new THREE.Matrix4().copy(owner.matrixWorld).invert().multiply(world);
    const nm = new THREE.Matrix3().getNormalMatrix(m), base = b.pos.length / 3, flip = m.determinant() < 0;
    for (let i = 0; i < d.pos.length; i += 3) {
      _v.set(d.pos[i], d.pos[i + 1], d.pos[i + 2]).applyMatrix4(m); b.pos.push(_v.x, _v.y, _v.z);
      _v.set(d.nor[i], d.nor[i + 1], d.nor[i + 2]).applyMatrix3(nm).normalize(); b.nor.push(_v.x, _v.y, _v.z);
      if (material.vertexColors) { if (d.col) b.col.push(d.col[i], d.col[i + 1], d.col[i + 2]); else b.col.push(1, 1, 1); }
    }
    for (const u of d.uv) b.uv.push(u);
    for (let i = 0; i < d.index.length; i += 3) {
      const a = base + d.index[i], c = base + d.index[i + 1], e = base + d.index[i + 2];
      if (flip) b.index.push(a, e, c); else b.index.push(a, c, e);
    }
  };

  // 窗戶：玻璃＋四邊窗框＋中梃＋窗台
  const addWindow = (o, owner, p) => {
    const alongX = p.width >= p.depth;
    const span = alongX ? p.width : p.depth, h = p.height, thick = (alongX ? p.depth : p.width) * 1.7;
    const frame = M[FRAME_STYLE[owner.userData?.id] || 'windowFrame'];
    const box = (a, b, c) => alongX ? new THREE.BoxGeometry(a, b, c) : new THREE.BoxGeometry(c, b, a);
    const part = (mat, g, x, y) => add(owner, mat, g,
      o.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(alongX ? x : 0, y, alongX ? 0 : x)));
    const t = 0.13, deep = thick + 0.12;
    part(M.window, box(span, h, thick), 0, 0);
    part(frame, box(span + t * 2, t, deep), 0, h / 2);
    for (const s of [-1, 1]) part(frame, box(t, h, deep), s * (span / 2 + t / 2 - 0.02), 0);
    part(frame, box(0.08, h, deep - 0.04), 0, 0);
    if (h > 1.2) part(frame, box(span, 0.07, deep - 0.04), 0, h * 0.18);
    part(M.washStoneLight, box(span + 0.5, 0.14, thick + 0.4), 0, -h / 2 - 0.05);
  };

  scene.traverse(o => { if (o.isMesh) meshes.push(o); else if (o.isLine) lines.push(o); });

  for (const o of meshes) {
    const mat = o.material;
    if (Array.isArray(mat) || mat.visible === false || o.layers.mask !== 1) continue; // 多材質牌面、點選判定盒、天空
    if (mat.transparent) { o.layers.set(1); mat.depthWrite = false; continue; }  // 文字、鐵網：不描邊
    if (mat.map && !mat.userData.tile && mat !== M.window) continue;             // 招牌、校徽等專屬貼圖

    const owner = ownerOf(o), geo = o.geometry, p = geo.parameters || {};
    if (geo.type === 'BoxGeometry' && mat === M.window) {
      addWindow(o, owner, p);
    } else if (geo.type === 'BoxGeometry' && walls.has(mat) && Math.min(p.width, p.depth) > 4) {
      add(owner, mat, roundedWall(p.width, p.height, p.depth, 0.32), o.matrixWorld, o.castShadow, o.scale);
    } else if (geo.type === 'DodecahedronGeometry' && leaves.has(mat) && p.radius > 0.9) {
      add(owner, leaves.get(mat), puffyCrown(p.radius * 1.12, crownSeed++), o.matrixWorld, o.castShadow, o.scale);
    } else {
      add(owner, mat === M.lineWhite ? M.paintWhite : mat, geo, o.matrixWorld, o.castShadow, o.scale);
    }
    if (interactive.has(o)) o.visible = false;   // 留給 Raycaster，不再重複繪製
    else replaced.push(o);
  }
  for (const l of lines) { add(ownerOf(l), M.paintWhite, paintStrip(l), l.matrixWorld); replaced.push(l); }

  replaced.forEach(o => o.parent.remove(o));
  for (const b of buckets.values()) {
    const g = fromArrays(b);
    if (b.material.vertexColors) g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    const mesh = new THREE.Mesh(g, b.material);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = true;
    if (b.material.userData.yields) mesh.layers.set(2); // 樹木獨立一層，漫遊時可讓位
    b.owner.add(mesh);
  }
}
