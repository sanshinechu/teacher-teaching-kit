// 羅東國小 3D 視角控制：支援 3D 鳥瞰、2D 俯視與第三人稱主角跟隨漫遊行走
import * as THREE from '../vendor/three.module.js';
import { MascotPlayer } from './mascot.js?v=20261220p81';

export class ViewController {
  constructor(campusScene, buildings) {
    this.campus = campusScene;
    this.camera = campusScene.camera;
    this.controls = campusScene.controls;
    this.buildings = buildings;

    this.mode = 'orbit'; // 'orbit', 'top', 'walk'
    this.walkSpeed = 18; // 米/秒
    this.keysPressed = {};

    // 實體主角公仔：羅小東 / 蘿絲
    this.mascot = new MascotPlayer(this.campus.scene, 'luodong');
    // 出生點：清潭路迎賓中庭開闊處 (x: -4, z: -42)，面向南方風雨操場與校友館
    this.playerPos = new THREE.Vector3(-4, 0, -42);
    // 開場攝影機方位角 (從主角身後朝南望向整個校園核心)
    this.playerAngle = Math.PI;
    // 主角身體朝向角（面向南方校園核心）
    this.mascotHeading = 0; 
    this.mascot.setPosition(this.playerPos.x, this.playerPos.y, this.playerPos.z);
    this.mascot.setRotationY(this.mascotHeading);
    this.mascot.group.visible = true; // 各視角皆常駐顯示主角

    // 第三人稱攝影機參數：適當的跟隨距離與高度，主角在畫面正下方偏中，視野開闊
    this.camDistance = 12;
    this.camHeight = 5.8;
    this.camLookHeight = 2.2;

    this.setupKeyboardListeners();
    this.setupPointerListeners();
  }

  setMode(mode) {
    this.mode = mode;
    this.flightId = (this.flightId || 0) + 1; // 取消進行中的飛行
    this.campus.setLeafCut(mode === 'walk' ? this.camDistance : 0);
    this.mascot.group.visible = true; // 各視角皆保留主角

    if (mode === 'orbit') {
      this.controls.enabled = true;
      this.controls.maxPolarAngle = Math.PI * 0.48;
    } else if (mode === 'top') {
      this.controls.enabled = true;
      this.campus.setTopView();
    } else if (mode === 'walk') {
      this.controls.enabled = false;

      // 切換為地面漫遊時，相機平滑拉近到主角身後跟隨
      this.updateCameraFollow(true);
    }
  }

  // 切換主角造型 (羅小東 <-> 蘿絲)
  toggleMascot() {
    const next = (this.mascot.type === 'luodong') ? 'rose' : 'luodong';
    this.mascot.switchCharacter(next);
    this.campus.requestShadowUpdate();
    return next;
  }

  setupKeyboardListeners() {
    window.addEventListener('keydown', (e) => {
      this.keysPressed[e.code] = true;
      // 同步相容 e.key (大小寫或注音輸入法按鍵)
      if (e.key) {
        const k = e.key.toLowerCase();
        if (k === 'w') this.keysPressed['KeyW'] = true;
        if (k === 's') this.keysPressed['KeyS'] = true;
        if (k === 'a') this.keysPressed['KeyA'] = true;
        if (k === 'd') this.keysPressed['KeyD'] = true;
      }
      if (e.code === 'Escape' && this.mode === 'walk') {
        this.setMode('orbit');
        this.campus.resetView();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keysPressed[e.code] = false;
      if (e.key) {
        const k = e.key.toLowerCase();
        if (k === 'w') this.keysPressed['KeyW'] = false;
        if (k === 's') this.keysPressed['KeyS'] = false;
        if (k === 'a') this.keysPressed['KeyA'] = false;
        if (k === 'd') this.keysPressed['KeyD'] = false;
      }
    });
  }

  setupPointerListeners() {
    const dom = this.campus.renderer.domElement;
    let isDown = false;
    let lastX = 0;

    dom.addEventListener('pointerdown', (e) => {
      if (this.mode !== 'walk') return;
      isDown = true;
      lastX = e.clientX;
    });

    window.addEventListener('pointermove', (e) => {
      if (this.mode !== 'walk' || !isDown) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      this.playerAngle -= dx * 0.006;
    });

    window.addEventListener('pointerup', () => {
      isDown = false;
    });
  }

  update(deltaTime) {
    if (this.mode !== 'walk') return;

    // 計算移動
    let moveFwd = 0;
    let moveSide = 0;

    if (this.keysPressed['KeyW'] || this.keysPressed['ArrowUp']) moveFwd += 1;
    if (this.keysPressed['KeyS'] || this.keysPressed['ArrowDown']) moveFwd -= 1;
    if (this.keysPressed['KeyA'] || this.keysPressed['ArrowLeft']) moveSide -= 1;
    if (this.keysPressed['KeyD'] || this.keysPressed['ArrowRight']) moveSide += 1;

    const isMoving = (moveFwd !== 0 || moveSide !== 0);

    if (isMoving) {
      // 依據玩家旋轉角計算方向
      const fwd = new THREE.Vector3(-Math.sin(this.playerAngle), 0, -Math.cos(this.playerAngle));
      const right = new THREE.Vector3(Math.cos(this.playerAngle), 0, -Math.sin(this.playerAngle));

      const moveDir = new THREE.Vector3()
        .addScaledVector(fwd, moveFwd)
        .addScaledVector(right, moveSide)
        .normalize();

      const step = moveDir.multiplyScalar(this.walkSpeed * deltaTime);
      const nextPos = this.playerPos.clone().add(step);

      // 校舍碰撞偵測
      if (!this.checkBuildingCollision(nextPos)) {
        this.playerPos.copy(nextPos);
        this.mascot.setPosition(this.playerPos.x, this.playerPos.y, this.playerPos.z);
      }
      this.campus.requestShadowUpdate();

      // 主角身體轉向：讓正面面向實際移動方向
      // 模型局部 +Z 為臉部正面，世界座標中面向 moveDir 時需要的 Y 旋轉角為 Math.atan2(moveDir.x, moveDir.z)
      const targetHeading = Math.atan2(moveDir.x, moveDir.z);
      // 平滑轉向插值 (避免瞬間瞬轉)
      let diff = targetHeading - this.mascotHeading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.mascotHeading += diff * Math.min(1.0, deltaTime * 16.0);
      this.mascot.setRotationY(this.mascotHeading);
    }

    // 上下石階：腳下高度平滑跟隨地面
    const rise = this.groundHeight(this.playerPos) - this.playerPos.y;
    if (Math.abs(rise) > 0.002) {
      this.playerPos.y += rise * Math.min(1, deltaTime * 18);
      this.mascot.setPosition(this.playerPos.x, this.playerPos.y, this.playerPos.z);
      this.campus.requestShadowUpdate();
    }

    // 更新主角行走擺手踢腿動畫
    this.mascot.update(deltaTime, isMoving);

    // 第三人稱鏡頭平滑跟隨
    this.updateCameraFollow(false);
  }

  updateCameraFollow(instant = false) {
    // 鏡頭在主角後上方
    const indoor = this.findPassage(this.playerPos);
    const distance = indoor ? 8 : this.camDistance;
    // 川堂天花板較低，名牌改為不被遮擋
    this.mascot.group.traverse(o => { if (o.isSprite) o.material.depthTest = !indoor; });
    const offset = new THREE.Vector3(
      Math.sin(this.playerAngle) * distance,
      indoor ? indoor.camHeight : this.camHeight,
      Math.cos(this.playerAngle) * distance
    );
    const targetCamPos = this.playerPos.clone().add(offset);
    const lookAtTarget = this.playerPos.clone().add(new THREE.Vector3(0, this.camLookHeight, 0));

    if (instant) {
      this.camera.position.copy(targetCamPos);
      this.camera.lookAt(lookAtTarget);
    } else {
      this.camera.position.lerp(targetCamPos, 0.1);
      this.camera.lookAt(lookAtTarget);
    }
  }

  // 世界座標 → 建築物自身座標（考慮旋轉）
  toLocal(b, pos) {
    const dx = pos.x - b.x, dz = pos.z - b.z, c = Math.cos(b.rotationY || 0), s = Math.sin(b.rotationY || 0);
    return { x: dx * c - dz * s, z: dx * s + dz * c };
  }

  inRects(rects, p, margin = 0) {
    return (rects || []).some(([x1, x2, z1, z2]) => p.x > x1 - margin && p.x < x2 + margin && p.z > z1 - margin && p.z < z2 + margin);
  }

  // 有川堂的建築：川堂範圍可走，柱子與牆體照常阻擋
  hitsPassageBuilding(b, pos) {
    const p = this.toLocal(b, pos), { open, pillars, solids, frame } = b.passage;
    const walls = b.passage.walls || [[-b.w / 2, b.w / 2, -b.d / 2, b.d / 2]];
    const q = frame ? this.toLocal(frame, p) : p;
    if (this.inRects(solids, p, 0.8) || pillars.some(([x, z, r]) => Math.hypot(q.x - x, q.z - z) < r)) return true;
    return this.inRects(walls, p, 1) && !this.inRects(open, q);
  }

  // 腳下地面高度（有石階或平台的建築）
  groundHeight(pos) {
    for (const b of this.buildings) {
      if (!b.passage?.ground) continue;
      const own = this.toLocal(b, pos), p = b.passage.frame ? this.toLocal(b.passage.frame, own) : own;
      for (const { x, line } of b.passage.ground.ranges) {
        if (p.x < x[0] || p.x > x[1] || p.z < line[0][0] || p.z > line[line.length - 1][0]) continue;
        const i = line.findIndex(([z], k) => k > 0 && p.z <= z);
        const [z1, h1] = line[i - 1], [z2, h2] = line[i];
        return h1 + (h2 - h1) * (p.z - z1) / (z2 - z1);
      }
    }
    return 0;
  }

  // 主角所在（或正要進入）的川堂：鏡頭要拉近壓低，才不會被樓板擋住（露天石階／平台不壓低）
  findPassage(pos) {
    const hit = this.buildings.find(b => {
      if (!b.passage || b.passage.outdoor) return false;
      const p = this.toLocal(b, pos), q = b.passage.frame ? this.toLocal(b.passage.frame, p) : p;
      return Math.abs(p.x) < b.w / 2 + 3 && Math.abs(p.z) < b.d / 2 + 3 && this.inRects(b.passage.open, q);
    });
    return hit?.passage;
  }

  checkBuildingCollision(pos) {
    for (const b of this.buildings) {
      const margin = b.landmark ? 0.8 : 2.0; // 石碑等小地標可以靠近看
      if (b.passage) {
        if (this.hitsPassageBuilding(b, pos)) return true;
        continue;
      }
      // 排除大門、操場、中庭花園、停車場等開闊地面，主角可以在上面自由走動！
      if (!b.landmark && (b.category === 'gate' || b.category === 'service' || b.category === 'landscape' ||
          b.id === 'track_field' || b.id === 'courtyard' || b.id.startsWith('parking'))) continue;
      const minX = b.x - b.w / 2 - margin;
      const maxX = b.x + b.w / 2 + margin;
      const minZ = b.z - b.d / 2 - margin;
      const maxZ = b.z + b.d / 2 + margin;

      if (pos.x >= minX && pos.x <= maxX && pos.z >= minZ && pos.z <= maxZ) {
        return true;
      }
    }
    return false;
  }

  // 平滑飛向目標建築物
  flyTo(x, z, distance = 45) {
    if (this.mode === 'walk') {
      this.setMode('orbit');
      // 同步更新介面按鈕狀態
      document.querySelectorAll('.view-switch button').forEach(b => b.classList.remove('active'));
      document.querySelector('.view-switch button[data-mode="orbit"]')?.classList.add('active');
      const walkHelp = document.getElementById('walk-controls');
      if (walkHelp) walkHelp.hidden = true;
    }
    const target = new THREE.Vector3(x, 0, z);
    const startPos = this.camera.position.clone();
    const startTarget = this.controls.target.clone();
    // 鏡頭維持高空斜俯視眺望角度，視距拉遠，完整收納整棟建物與周遭空地
    const endPos = new THREE.Vector3(x - distance * 0.55, distance * 0.95, z - distance * 0.75);

    const duration = 1200;
    const startTime = performance.now();
    const flightId = this.flightId = (this.flightId || 0) + 1;

    // 巡航飛行期間暫時鎖定 OrbitControls 使用者手動操作，避免與 lerp 衝突
    this.controls.enabled = false;

    const animateFlight = (currentTime) => {
      if (flightId !== this.flightId) return; // 已切換視角或改飛別處
      const elapsed = currentTime - startTime;
      const t = Math.min(1, elapsed / duration);
      const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

      this.camera.position.lerpVectors(startPos, endPos, ease);
      this.controls.target.lerpVectors(startTarget, target, ease);
      this.camera.lookAt(this.controls.target);

      if (t < 1) {
        requestAnimationFrame(animateFlight);
      } else {
        this.controls.enabled = true;
      }
    };

    requestAnimationFrame(animateFlight);
  }
}
