// 範本主角：中性的 Q 版 3D 公仔（男女各一；髮色與服裝顏色在 config/school.js 的 look 設定）
import * as THREE from '../vendor/three.module.js';
import { NO_OUTLINE } from './toon_post.js?v=2';
import { SCHOOL_CONFIG } from '../config/school.js?v=2';

// 1. Canvas 動態繪製 Q 版大眼臉蛋貼圖（咖啡棕大眼、粉紅腮紅、開心大笑／甜美微笑）
function createCuteFaceTexture(type = 'luodong') {
  const isBoy = (type === 'luodong');
  const W = 512, H = 256;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');

  // 底色：柔和溫暖白皙膚色
  ctx.fillStyle = '#ffdfc4';
  ctx.fillRect(0, 0, W, H);

  // 正面中心 U = 0.25 (x = 128)，對應球體 +Z 正面
  const cx = W * 0.25;

  // 眼睛（大圓亮咖啡棕瞳孔＋雙高光＋黑描邊）
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 36;
    const ey = H * 0.54;

    // 眼白與深棕外框
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 21, 27, 0, 0, Math.PI * 2);
    ctx.fill();

    // 上眼線（粗圓弧）
    ctx.strokeStyle = '#331c10';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(ex, ey, 21, 27, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();

    // 咖啡棕大瞳孔
    ctx.fillStyle = '#5a2e16';
    ctx.beginPath();
    ctx.ellipse(ex, ey + 2, 16, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    // 瞳孔下方暖棕漸層亮區
    ctx.fillStyle = '#8b4c24';
    ctx.beginPath();
    ctx.ellipse(ex, ey + 11, 10, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 漫畫大高光
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 5, ey - 7, 7.5, 0, Math.PI * 2);
    ctx.fill();

    // 副高光
    ctx.beginPath();
    ctx.arc(ex + 6, ey + 6, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // 女主角上翹睫毛
    if (!isBoy) {
      ctx.strokeStyle = '#331c10';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(ex + sx * 16, ey - 16);
      ctx.lineTo(ex + sx * 25, ey - 24);
      ctx.stroke();
    }
  }

  // 可愛小巧弧形鼻
  ctx.strokeStyle = '#6b3e26';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx + 1, H * 0.65, 4, Math.PI * 0.65, Math.PI * 1.45);
  ctx.stroke();

  // 粉嫩橢圓腮紅
  ctx.fillStyle = '#f28b8b';
  ctx.globalAlpha = 0.78;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + sx * 60, H * 0.69, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;

  // 嘴巴：男主角張口大笑；女主角微笑
  if (isBoy) {
    ctx.fillStyle = '#b03c42';
    ctx.beginPath();
    ctx.arc(cx, H * 0.72, 16, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e86f78';
    ctx.beginPath();
    ctx.ellipse(cx, H * 0.755, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#5c241c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, H * 0.72, 16, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#f28c8c';
    ctx.beginPath();
    ctx.arc(cx, H * 0.71, 14, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 10, H * 0.715, 20, 4.5);

    ctx.strokeStyle = '#6b2c24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, H * 0.71, 14, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.closePath();
    ctx.stroke();
  }

  // 咖啡棕自然彎眉
  ctx.strokeStyle = '#542d14';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + sx * 36, H * 0.37, 15, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(cv);
  texture.needsUpdate = true;
  return texture;
}

// 2. Canvas 繪製素色上衣貼圖（胸前一個小圖案：sun 太陽／flower 小花／none 不畫）
function createShirtTexture(look) {
  const W = 512, H = 256;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = look.shirt;
  ctx.fillRect(0, 0, W, H);

  // 正面中心；圓柱周長大於高度，圖案橫向壓窄才會是正圓
  ctx.translate(W * 0.5, H * 0.52);
  ctx.scale(0.62, 1);
  ctx.fillStyle = look.iconColor;
  if (look.icon === 'sun') {
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.moveTo(-11, -42);
      ctx.lineTo(11, -42);
      ctx.lineTo(0, -64);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 33, 0, Math.PI * 2);
    ctx.fill();
  } else if (look.icon === 'flower') {
    for (let i = 0; i < 5; i++) {
      ctx.rotate(Math.PI * 0.4);
      ctx.beginPath();
      ctx.arc(0, -32, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = look.shirt;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(cv);
  texture.needsUpdate = true;
  return texture;
}

export class MascotPlayer {
  constructor(scene, type = 'luodong') {
    this.scene = scene;
    this.type = type; // 'luodong'＝男主角、'rose'＝女主角（沿用的內部代號）
    this.group = new THREE.Group();
    this.group.name = 'player-mascot';

    this.walkCycle = 0;
    this.isMoving = false;

    this.buildCharacter();
    this.scene.add(this.group);
  }

  buildCharacter() {
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }

    const isBoy = (this.type === 'luodong');

    // 配色由 config/school.js 的 look 決定
    const look = SCHOOL_CONFIG.mascots[this.type].look;
    const cSkin = '#ffdfc4';
    const cHair = look.hair;
    const cSleeve = look.sleeve;
    const cPants = look.pants;
    const cBag = look.bag;
    const cBagDark = new THREE.Color(look.bag).multiplyScalar(0.72);
    const cShoe = look.shoe;

    const toon = (color, opt = {}) => new THREE.MeshToonMaterial({ color, ...opt });

    // 整體浮動搖擺根節點
    this.bob = new THREE.Group();
    this.group.add(this.bob);

    // ───────── 1. Q 版大頭（半徑 0.52，二頭身萌比例） ─────────
    this.head = new THREE.Group();
    this.head.position.y = 1.40;

    // 臉龐球體（Canvas 貼圖大眼、腮紅、微笑）
    const faceTex = createCuteFaceTexture(this.type);
    const faceMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 32, 24),
      toon('#ffffff', { map: faceTex })
    );
    faceMesh.castShadow = true;
    this.head.add(faceMesh);

    // 兩側立體可愛小耳朵
    for (const sx of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), toon(cSkin));
      ear.scale.set(0.75, 1.0, 0.7);
      ear.position.set(sx * 0.51, -0.05, 0.02);
      this.head.add(ear);
    }

    // 圓潤包覆後腦勺與頭頂的咖啡棕髮帽
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.555, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.58),
      toon(cHair, { side: THREE.DoubleSide })
    );
    hairCap.rotation.x = -0.45;
    hairCap.position.set(0, 0.04, -0.04);
    hairCap.castShadow = true;
    this.head.add(hairCap);

    // 兩側鬢角圓弧髮束
    for (const sx of [-1, 1]) {
      const sideHair = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), toon(cHair));
      sideHair.scale.set(0.65, 1.35, 0.9);
      sideHair.position.set(sx * 0.47, 0.08, 0.08);
      this.head.add(sideHair);
    }

    if (isBoy) {
      // 男主角：蓬鬆短髮（頭頂三團）＋前額瀏海
      for (const [x, y, z, size] of [[-0.27, 0.37, 0.12, 0.24], [0.02, 0.43, 0.1, 0.27], [0.29, 0.35, 0.1, 0.23]]) {
        const tuft = new THREE.Mesh(new THREE.SphereGeometry(size, 14, 12), toon(cHair));
        tuft.scale.set(1, 0.62, 1.15);
        tuft.position.set(x, y, z);
        tuft.castShadow = true;
        this.head.add(tuft);
      }
      for (const bx of [-0.25, -0.08, 0.09, 0.26]) {
        const bang = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 10), toon(cHair));
        bang.position.set(bx, 0.35, 0.42 - Math.abs(bx) * 0.22);
        bang.rotation.set(0.65 + Math.PI, 0, -bx * 0.8);
        this.head.add(bang);
      }
    } else {
      // 女主角：左右兩束低馬尾＋圓形髮圈
      for (const sx of [-1, 1]) {
        const band = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), toon(look.shirt));
        band.position.set(sx * 0.54, 0.02, -0.16);
        this.head.add(band);

        const tail = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), toon(cHair));
        tail.scale.set(0.8, 1.45, 0.8);
        tail.position.set(sx * 0.66, -0.2, -0.18);
        tail.rotation.z = sx * 0.28;
        tail.castShadow = true;
        this.head.add(tail);
      }
      // 齊瀏海
      for (const bx of [-0.27, -0.14, 0, 0.14, 0.27]) {
        const bang = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), toon(cHair));
        bang.scale.set(0.85, 1.05, 0.6);
        bang.position.set(bx, 0.32, 0.43 - Math.abs(bx) * 0.28);
        this.head.add(bang);
      }
    }

    this.bob.add(this.head);

    // ───────── 2. 素色上衣＋圓領＋後背書包 ─────────
    this.torso = new THREE.Group();
    this.torso.position.y = 0.72;

    const shirtTex = createShirtTexture(look);
    const bodyMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.31, 0.52, 24),
      toon('#ffffff', { map: shirtTex })
    );
    bodyMesh.rotation.y = Math.PI; // 圓柱貼圖的正中央在背面，轉半圈讓胸前圖案朝前
    bodyMesh.castShadow = true;
    this.torso.add(bodyMesh);

    // 圓領
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 10, 24), toon(cSleeve));
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.25;
    this.torso.add(collar);

    // 立體後背書包＋胸前雙肩帶
    const bagGroup = new THREE.Group();
    bagGroup.position.set(0, 0.02, -0.34);

    const bagMain = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.22), toon(cBag));
    bagMain.castShadow = true;
    bagGroup.add(bagMain);

    const bagTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.46, 12), toon(cBag));
    bagTop.rotation.z = Math.PI / 2;
    bagTop.position.y = 0.22;
    bagGroup.add(bagTop);

    const bagPocket = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.08), toon(cBagDark));
    bagPocket.position.set(0, -0.09, -0.12);
    bagGroup.add(bagPocket);
    this.torso.add(bagGroup);

    // 胸前左右書包肩帶
    for (const sx of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.46, 0.08), toon(cBag));
      strap.position.set(sx * 0.21, 0.04, 0.22);
      strap.rotation.x = -0.14;
      this.torso.add(strap);
    }

    // 長袖手臂＋小圓手
    this.arms = [];
    for (const sx of [-1, 1]) {
      const armGroup = new THREE.Group();
      armGroup.position.set(sx * 0.30, 0.17, 0.02);
      armGroup.rotation.z = sx * 0.22;

      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), toon(cSleeve));
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.28, 12), toon(cSleeve));
      sleeve.position.y = -0.13;
      sleeve.castShadow = true;

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), toon(cSkin));
      hand.position.y = -0.30;

      armGroup.add(shoulder, sleeve, hand);
      this.torso.add(armGroup);
      this.arms.push(armGroup);
    }

    this.bob.add(this.torso);

    // ───────── 3. 素色長褲＋白底運動鞋 ─────────
    const hip = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.14, 20), toon(cPants));
    hip.position.y = 0.44;
    this.bob.add(hip);

    this.legs = [];
    for (const sx of [-1, 1]) {
      const legGroup = new THREE.Group();
      legGroup.position.set(sx * 0.15, 0.42, 0);

      // 褲管
      const pantLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.105, 0.34, 14), toon(cPants));
      pantLeg.position.y = -0.17;
      pantLeg.castShadow = true;
      legGroup.add(pantLeg);

      // 運動鞋＋厚實白鞋底＋白鞋帶條
      const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.28), toon('#ffffff'));
      shoeSole.position.set(0, -0.39, 0.05);
      shoeSole.castShadow = true;
      legGroup.add(shoeSole);

      const shoeUpper = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.095, 0.25), toon(cShoe));
      shoeUpper.position.set(0, -0.33, 0.045);
      shoeUpper.castShadow = true;
      legGroup.add(shoeUpper);

      const shoeLace = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.025, 0.09), toon('#ffffff'));
      shoeLace.position.set(0, -0.28, 0.10);
      legGroup.add(shoeLace);

      this.bob.add(legGroup);
      this.legs.push(legGroup);
    }

    // ───────── 4. 頭頂名牌（圓角貼紙風格） ─────────
    const tagCanvas = document.createElement('canvas');
    tagCanvas.width = 256;
    tagCanvas.height = 96;
    const ctx = tagCanvas.getContext('2d');
    ctx.fillStyle = SCHOOL_CONFIG.mascots[this.type].color;
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 68, 26);
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#2b3133';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px "LXGW WenKai TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(SCHOOL_CONFIG.mascots[this.type].name, 128, 48);

    const tagTex = new THREE.CanvasTexture(tagCanvas);
    tagTex.needsUpdate = true;
    const tagSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tagTex,
      depthWrite: false,
      ...NO_OUTLINE
    }));
    tagSprite.scale.set(1.5, 0.58, 1);
    tagSprite.layers.set(1); // 不參與描邊
    tagSprite.position.set(0, 2.38, 0);
    this.bob.add(tagSprite);

    // 整體比例適配校園地面
    this.group.scale.set(1.3, 1.3, 1.3);
  }

  switchCharacter(type) {
    this.type = type;
    this.buildCharacter();
  }

  update(deltaTime, isMoving) {
    this.isMoving = isMoving;
    if (isMoving) {
      this.walkCycle += deltaTime * 10.0;
      const swing = Math.sin(this.walkCycle) * 0.6;

      this.legs[0].rotation.x = swing;
      this.legs[1].rotation.x = -swing;
      this.arms[0].rotation.x = -swing * 0.75;
      this.arms[1].rotation.x = swing * 0.75;

      // 蹦蹦跳跳輕快感
      this.bob.position.y = Math.abs(Math.sin(this.walkCycle * 2)) * 0.08;
      this.head.rotation.z = Math.sin(this.walkCycle) * 0.08;
    } else {
      // 待機輕微呼吸律動
      this.walkCycle += deltaTime * 2.5;
      this.legs[0].rotation.x *= 0.8;
      this.legs[1].rotation.x *= 0.8;
      this.arms[0].rotation.x *= 0.8;
      this.arms[1].rotation.x *= 0.8;
      this.bob.position.y = Math.sin(this.walkCycle) * 0.02;
      this.head.rotation.z = 0;
    }
  }

  setPosition(x, y, z) {
    this.group.position.set(x, y, z);
  }

  setRotationY(angle) {
    this.group.rotation.y = angle;
  }
}
