// 通用 3D 卡通校園建造器（完全資料驅動：讀取 config/school.js 與 config/buildings.js）
import * as THREE from '../vendor/three.module.js';
import { SCHOOL_CONFIG } from '../config/school.js?v=1';
import { BUILDINGS } from '../config/buildings.js?v=1';
import { NO_OUTLINE } from './toon_post.js?v=1';
import { polishScene, createPalmFrond } from './polish.js?v=1';

export class CampusBuilder {
  constructor(scene, materials) {
    this.scene = scene;
    this.materials = materials;
    this.interactiveObjects = [];
  }

  buildAll() {
    // 校園翠綠草地基座
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(124, 98), this.materials.grass);
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(0, 0.02, 5);
    lawn.receiveShadow = true;
    this.scene.add(lawn);

    this.buildRoads();
    this.buildFences();
    this.buildTrackField();
    this.buildBuildings();
    this.buildTrees();
    polishScene(this.scene, this.materials);
    return this.interactiveObjects;
  }

  // 1. 周邊道路與綠底白字路牌
  buildRoads() {
    const M = this.materials;
    (SCHOOL_CONFIG.roads || []).forEach(r => {
      const len = Math.hypot(r.x2 - r.x1, r.z2 - r.z1);
      const ang = Math.atan2(r.x2 - r.x1, r.z2 - r.z1);
      const road = new THREE.Mesh(new THREE.PlaneGeometry(r.width, len), M.asphalt);
      road.rotation.x = -Math.PI / 2;
      road.rotation.z = -ang;
      road.position.set((r.x1 + r.x2) / 2, 0.04, (r.z1 + r.z2) / 2);
      road.receiveShadow = true;
      this.scene.add(road);

      // 道路中線
      const dashCount = Math.floor(len / 5);
      for (let i = 0; i < dashCount; i++) {
        const t = (i + 0.5) / dashCount;
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 2.2), M.lineYellow);
        dash.rotation.x = -Math.PI / 2;
        dash.rotation.z = -ang;
        dash.position.set(r.x1 + (r.x2 - r.x1) * t, 0.055, r.z1 + (r.z2 - r.z1) * t);
        this.scene.add(dash);
      }

      if (r.label) {
        const [lx, lz] = r.labelPos || [(r.x1 + r.x2) / 2, (r.z1 + r.z2) / 2];
        this.addRoadSign(r.label, lx, lz);
      }
    });
  }

  addRoadSign(text, x, z) {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 160;
    const g = cv.getContext('2d');
    g.fillStyle = '#1f7a4c';
    g.strokeStyle = '#ffffff';
    g.lineWidth = 10;
    g.beginPath();
    g.roundRect(8, 8, 496, 144, 24);
    g.fill(); g.stroke();
    g.fillStyle = '#ffffff';
    g.font = '900 72px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 256, 84);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
    sp.position.set(x, 6.2, z);
    sp.scale.set(9.5, 3.0, 1);
    sp.userData[NO_OUTLINE] = true;
    this.scene.add(sp);
  }

  // 2. 校園外圍透明格柵圍牆
  buildFences() {
    const M = this.materials;
    const cv = document.createElement('canvas');
    cv.width = 64; cv.height = 64;
    const g = cv.getContext('2d');
    g.strokeStyle = '#3b2c26'; g.lineWidth = 4;
    for (let i = 0; i <= 64; i += 16) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 64); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(64, i); g.stroke();
    }
    const baseTex = new THREE.CanvasTexture(cv);
    baseTex.wrapS = baseTex.wrapT = THREE.RepeatWrapping;

    (SCHOOL_CONFIG.fences || []).forEach(f => {
      const len = Math.hypot(f.x2 - f.x1, f.z2 - f.z1);
      const ang = Math.atan2(f.x2 - f.x1, f.z2 - f.z1);
      const grp = new THREE.Group();
      grp.position.set((f.x1 + f.x2) / 2, 0, (f.z1 + f.z2) / 2);
      grp.rotation.y = ang;
      this.scene.add(grp);

      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, len), M.washStone);
      curb.position.y = 0.17;
      curb.castShadow = true;
      grp.add(curb);

      const tex = baseTex.clone();
      tex.needsUpdate = true;
      tex.repeat.set(Math.max(1, Math.round(len / 1.4)), 2);
      const meshMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide });
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.85), meshMat);
      panel.rotation.y = Math.PI / 2;
      panel.position.y = 1.25;
      panel.userData[NO_OUTLINE] = true;
      grp.add(panel);

      const spans = Math.max(1, Math.round(len / 3.2));
      for (let i = 0; i <= spans; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 0.14), M.steelBrown);
        post.position.set(0, 1.125, -len / 2 + (len * i) / spans);
        post.castShadow = true;
        grp.add(post);
      }
    });
  }

  // 3. 標準操場跑道
  buildTrackField() {
    const tf = SCHOOL_CONFIG.trackField;
    if (!tf) return;
    const M = this.materials;
    const grp = new THREE.Group();
    grp.position.set(tf.x, 0.07, tf.z);
    grp.rotation.y = tf.rotationY || 0;
    this.scene.add(grp);

    const stadiumShape = (straight, r) => {
      const sh = new THREE.Shape();
      const hs = straight / 2;
      sh.absarc(0, hs, r, 0, Math.PI, false);
      sh.absarc(0, -hs, r, Math.PI, Math.PI * 2, false);
      sh.closePath();
      return sh;
    };

    const outer = new THREE.Mesh(new THREE.ShapeGeometry(stadiumShape(tf.straightLen, tf.radius), 36), M.trackBlue || M.kindergartenRed);
    outer.rotation.x = -Math.PI / 2;
    outer.receiveShadow = true;
    grp.add(outer);

    const innerR = tf.radius * 0.68;
    const inner = new THREE.Mesh(new THREE.ShapeGeometry(stadiumShape(tf.straightLen, innerR), 36), M.artificialTurfLight);
    inner.rotation.x = -Math.PI / 2;
    inner.position.y = 0.02;
    inner.receiveShadow = true;
    grp.add(inner);

    // 跑道分隔白線
    for (const frac of [0.76, 0.84, 0.92]) {
      const pts = stadiumShape(tf.straightLen, tf.radius * frac).getPoints(48);
      const geo = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(p.x, 0.03, -p.y)));
      grp.add(new THREE.LineLoop(geo, M.lineWhite));
    }

    // 若 BUILDINGS 裡有 track_field，掛上可點選熱區
    const trackData = BUILDINGS.find(b => b.style === 'track' || b.id === 'track_field');
    if (trackData) {
      outer.userData.buildingId = trackData.id;
      inner.userData.buildingId = trackData.id;
      this.interactiveObjects.push(outer, inner);
    }
  }

  // 4. 依 BUILDINGS 陣列建造校舍、校門、中庭與地標
  buildBuildings() {
    BUILDINGS.forEach(b => {
      if (b.style === 'track') return;
      const grp = new THREE.Group();
      grp.position.set(b.x, b.y || 0, b.z);
      grp.rotation.y = b.rotationY || 0;
      this.scene.add(grp);

      if (b.style === 'gate') this.buildGate(grp, b);
      else if (b.style === 'garden') this.buildGarden(grp, b);
      else if (b.style === 'landmark') this.buildMonument(grp, b);
      else if (b.style === 'hall') this.buildHall(grp, b);
      else this.buildTeachingBuilding(grp, b);
    });
  }

  markPickable(mesh, buildingId) {
    mesh.userData.buildingId = buildingId;
    this.interactiveObjects.push(mesh);
    return mesh;
  }

  buildTeachingBuilding(grp, b) {
    const M = this.materials;
    const wallMat = new THREE.MeshToonMaterial({ color: b.color || '#eef1f4', gradientMap: M.wallWhite?.gradientMap });
    const accentMat = new THREE.MeshToonMaterial({ color: b.accentColor || '#cf6a4c', gradientMap: M.wallWhite?.gradientMap });
    const floors = b.floors || 3;
    const floorH = b.h / floors;

    if (b.passage) {
      // 有中央川堂的教學大樓：1F 拆左右兩翼、2F 以上連通
      const passW = 7.4;
      const wingW = (b.w - passW) / 2;
      for (const s of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW, floorH, b.d), wallMat);
        wing.position.set(s * (passW / 2 + wingW / 2), floorH / 2, 0);
        wing.castShadow = true; wing.receiveShadow = true;
        grp.add(this.markPickable(wing, b.id));
      }
      const upper = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h - floorH, b.d), wallMat);
      upper.position.y = floorH + (b.h - floorH) / 2;
      upper.castShadow = true; upper.receiveShadow = true;
      grp.add(this.markPickable(upper, b.id));

      // 川堂地坪與前後三階石階
      const deck = new THREE.Mesh(new THREE.BoxGeometry(passW, 0.45, b.d + 0.6), M.washStoneLight);
      deck.position.y = 0.225;
      deck.receiveShadow = true;
      grp.add(deck);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const sh = 0.45 - k * 0.15;
          const step = new THREE.Mesh(new THREE.BoxGeometry(passW - 0.4, sh, 0.45), M.washStoneLight);
          step.position.set(0, sh / 2, s * (b.d / 2 + 0.5 + k * 0.45));
          grp.add(step);
        }
      }
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), wallMat);
      body.position.y = b.h / 2;
      body.castShadow = true; body.receiveShadow = true;
      grp.add(this.markPickable(body, b.id));
    }

    // 1F 基座飾帶與女兒牆
    const baseBand = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.15, 0.85, b.d + 0.15), accentMat);
    baseBand.position.y = 0.425;
    if (!b.passage) grp.add(baseBand);
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.5, 0.55, b.d + 0.5), M.roofDark);
    parapet.position.y = b.h + 0.275;
    grp.add(parapet);

    // 樓層窗戶
    this.addWindows(grp, b.w, b.h, b.d, floors, !!b.passage);

    // 屋頂太陽能光電板（選配）
    if (b.roofStyle === 'solar') {
      const pv = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.72, 0.18, b.d * 0.58), M.solarPanel);
      pv.position.y = b.h + 1.1;
      pv.castShadow = true;
      grp.add(pv);
    }
  }

  addWindows(grp, w, h, d, floors, hasPassage) {
    const M = this.materials;
    const floorH = h / floors;
    const colsX = Math.max(2, Math.floor(w / 4.2));
    const colsZ = Math.max(2, Math.floor(d / 4.2));
    for (let f = 0; f < floors; f++) {
      const wy = f * floorH + floorH * 0.55;
      for (const s of [-1, 1]) {
        for (let i = 0; i < colsX; i++) {
          const wx = -w / 2 + ((i + 0.5) / colsX) * w;
          if (hasPassage && f === 0 && Math.abs(wx) < 4.5) continue;
          const win = new THREE.Mesh(new THREE.BoxGeometry(2.1, floorH * 0.46, 0.14), M.window);
          win.position.set(wx, wy, s * (d / 2 + 0.04));
          grp.add(win);
        }
        for (let i = 0; i < colsZ; i++) {
          const wz = -d / 2 + ((i + 0.5) / colsZ) * d;
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.14, floorH * 0.46, 2.1), M.window);
          win.position.set(s * (w / 2 + 0.04), wy, wz);
          grp.add(win);
        }
      }
    }
  }

  buildHall(grp, b) {
    const M = this.materials;
    const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), M.tileWhite);
    body.position.y = b.h / 2;
    body.castShadow = true; body.receiveShadow = true;
    grp.add(this.markPickable(body, b.id));
    this.addWindows(grp, b.w, b.h, b.d, 2, false);

    // 雙斜坡紅瓦人字屋頂
    const roofH = 3.8;
    const slopeLen = Math.hypot(b.d / 2, roofH);
    const slopeAng = Math.atan2(roofH, b.d / 2);
    for (const s of [-1, 1]) {
      const slope = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.8, 0.28, slopeLen + 0.6), M.roofRed);
      slope.position.set(0, b.h + roofH / 2, s * (b.d / 4));
      slope.rotation.x = s * slopeAng;
      slope.castShadow = true;
      grp.add(slope);
    }
  }

  buildGate(grp, b) {
    const M = this.materials;
    const plaza = new THREE.Mesh(new THREE.PlaneGeometry(b.w + 4, 9), M.brickPath || M.washStoneLight);
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.06;
    plaza.receiveShadow = true;
    grp.add(plaza);

    for (const s of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, b.h, 1.4), M.washStoneLight);
      pillar.position.set(s * (b.w / 2 - 1), b.h / 2, 0);
      pillar.castShadow = true;
      grp.add(this.markPickable(pillar, b.id));
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(b.w, 1.1, 1.6), M.gateOrange || M.redBrick);
    beam.position.y = b.h + 0.35;
    beam.castShadow = true;
    grp.add(this.markPickable(beam, b.id));
  }

  buildGarden(grp, b) {
    const M = this.materials;
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.d), M.artificialTurfLight);
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.06;
    pad.receiveShadow = true;
    grp.add(this.markPickable(pad, b.id));

    for (const [w, d] of [[b.w, 2.2], [2.2, b.d]]) {
      const path = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M.washStoneLight);
      path.rotation.x = -Math.PI / 2;
      path.position.y = 0.075;
      grp.add(path);
    }
  }

  buildMonument(grp, b) {
    const M = this.materials;
    const base = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.8, b.d), M.washStone);
    base.position.y = 0.4;
    base.castShadow = true;
    grp.add(this.markPickable(base, b.id));

    const stone = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.65, b.h - 0.8, b.d * 0.45), M.washStoneLight);
    stone.position.y = 0.8 + (b.h - 0.8) / 2;
    stone.castShadow = true;
    grp.add(this.markPickable(stone, b.id));

    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 512;
    const g = cv.getContext('2d');
    g.fillStyle = '#1d2126'; g.fillRect(0, 0, 256, 512);
    g.fillStyle = '#f0cf6a';
    g.font = '900 76px "DFKai-SB", "Microsoft JhengHei", serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const chars = [...(b.monumentTitle || b.name.slice(0, 4))];
    chars.forEach((ch, i) => g.fillText(ch, 128, 95 + i * 105));
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(b.w * 0.45, (b.h - 1.1) * 0.82), new THREE.MeshBasicMaterial({ map: tex }));
    plaque.position.set(0, 0.8 + (b.h - 0.8) / 2, -b.d * 0.23 - 0.02);
    plaque.rotation.y = Math.PI;
    grp.add(plaque);
  }

  // 5. 校園樹木與椰子樹（自動避開建築物與操場）
  buildTrees() {
    const M = this.materials;
    const solids = BUILDINGS.filter(b => b.style !== 'garden' && b.style !== 'gate');
    const distToBox = (px, pz, b) => {
      const c = Math.cos(b.rotationY || 0), s = Math.sin(b.rotationY || 0);
      const dx = px - b.x, dz = pz - b.z;
      return Math.hypot(
        Math.max(0, Math.abs(dx * c - dz * s) - (b.w || 4) / 2),
        Math.max(0, Math.abs(dx * s + dz * c) - (b.d || 4) / 2)
      );
    };

    (SCHOOL_CONFIG.trees || []).forEach((pos, idx) => {
      const sc = pos.scale || 1.1;
      if (solids.some(b => distToBox(pos.x, pos.z, b) < 2.2 * sc)) return;
      const tree = new THREE.Group();
      tree.position.set(pos.x, 0, pos.z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.36 * sc, 0.5 * sc, 3.0 * sc, 8), M.trunk);
      trunk.position.y = 1.5 * sc; trunk.castShadow = true;
      tree.add(trunk);
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2 * sc, 1), idx % 2 ? M.treeLight : M.treeFoliage);
      foliage.position.y = 4.2 * sc; foliage.scale.y = 0.85; foliage.castShadow = true;
      tree.add(foliage);
      this.scene.add(tree);
    });

    (SCHOOL_CONFIG.palms || []).forEach(p => {
      const grp = new THREE.Group();
      grp.position.set(p.x, 0, p.z);
      const h = p.h || 11;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, h, 8), M.trunk);
      trunk.position.y = h / 2; trunk.castShadow = true;
      grp.add(trunk);
      const frondGeo = createPalmFrond(4.2);
      for (let i = 0; i < 7; i++) {
        const frond = new THREE.Mesh(frondGeo, M.treeLight);
        frond.position.y = h - 0.2;
        frond.rotation.y = (i / 7) * Math.PI * 2;
        grp.add(frond);
      }
      this.scene.add(grp);
    });
  }
}
