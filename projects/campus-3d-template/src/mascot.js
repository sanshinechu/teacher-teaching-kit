// 羅東國小吉祥物：羅小東與蘿絲 Q 版 3D 公仔（依最新羅東國小運動服公仔設定精準重製）
import * as THREE from '../vendor/three.module.js';
import { NO_OUTLINE } from './toon_post.js?v=1';
import { SCHOOL_CONFIG } from '../config/school.js?v=1';

// 1. Canvas 動態繪製 Q 版大眼臉蛋貼圖（咖啡棕大眼、粉紅腮紅、開心大笑／甜美微笑）
function createCuteFaceTexture(type = 'luodong') {
  const isLuoDong = (type === 'luodong');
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

    // 蘿絲俏皮上翹睫毛
    if (!isLuoDong) {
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

  // 嘴巴：羅小東開心張口大笑；蘿絲甜美微笑
  if (isLuoDong) {
    ctx.fillStyle = '#b03c42';
    ctx.beginPath();
    ctx.arc(cx, H * 0.72, 16, 0.05 * Math.PI, 0.95 * Math.PI);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e86f78';
    ctx.beginPath();
    ctx.ellipse(cx, H * 0.80, 10, 5, 0, 0, Math.PI * 2);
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

// 2. Canvas 繪製羅東國小運動服上衣貼圖（上白＋胸前寶藍白橫條紋＋下紅＋前襟鈕扣）
function createUniformTexture() {
  const W = 512, H = 256;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');

  // 上半白色區
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, W, H * 0.38);

  // 胸前招牌寶藍＋白細條紋橫帶
  ctx.fillStyle = '#1b40bf';
  ctx.fillRect(0, H * 0.38, W, H * 0.055);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, H * 0.435, W, H * 0.025);
  ctx.fillStyle = '#1b40bf';
  ctx.fillRect(0, H * 0.46, W, H * 0.025);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, H * 0.485, W, H * 0.025);
  ctx.fillStyle = '#1b40bf';
  ctx.fillRect(0, H * 0.51, W, H * 0.05);

  // 下半大紅色區
  ctx.fillStyle = '#db212c';
  ctx.fillRect(0, H * 0.56, W, H * 0.44);

  // 正面中心（CylinderGeometry 正面 +Z 對應 U = 0.5 -> x = 256）畫 Polo 衫前襟與兩顆白鈕扣
  const fx = W * 0.5;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.strokeRect(fx - 13, 0, 26, H * 0.36);

  for (const by of [H * 0.14, H * 0.27]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(fx, by, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(cv);
  texture.needsUpdate = true;
  return texture;
}

export class MascotPlayer {
  constructor(scene, type = 'luodong') {
    this.scene = scene;
    this.type = type; // 'luodong' 或 'rose'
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

    const isLuoDong = (this.type === 'luodong');

    // 依實圖配色表
    const cSkin = '#ffdfc4';
    const cHair = isLuoDong ? '#694025' : '#7a4422';
    const cSleeve = '#1d45c8';      // 寶藍長袖
    const cPants = '#1d2026';       // 黑色長運動褲
    const cRed = '#db212c';         // 運動服／褲側紅條
    const cBag = isLuoDong ? '#263859' : '#f28522';     // 羅小東深藍書包 / 蘿絲亮橘書包
    const cBagDark = isLuoDong ? '#1c2a42' : '#d66c11';
    const cShoe = isLuoDong ? '#284580' : '#f2741f';    // 羅小東深藍鞋 / 蘿絲亮橘鞋
    const cBow = '#ef5682';         // 蘿絲桃粉紅蝴蝶結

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

    if (isLuoDong) {
      // 羅小東：頭頂左側招牌翹翹捲呆毛
      const curlBase = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), toon(cHair));
      curlBase.scale.set(1.2, 0.9, 1.0);
      curlBase.position.set(-0.20, 0.56, 0.04);
      curlBase.castShadow = true;
      this.head.add(curlBase);

      const curlTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 10), toon(cHair));
      curlTip.position.set(-0.24, 0.68, 0.06);
      curlTip.rotation.z = 0.45;
      curlTip.castShadow = true;
      this.head.add(curlTip);

      // 前額立體斜瀏海（三片層次）
      const bangs = [
        { x: -0.14, y: 0.36, z: 0.40, rz: 0.32, s: 1.0 },
        { x: 0.04, y: 0.35, z: 0.42, rz: 0.12, s: 1.1 },
        { x: 0.22, y: 0.34, z: 0.38, rz: -0.25, s: 0.9 }
      ];
      bangs.forEach(b => {
        const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12 * b.s, 0.28 * b.s, 10), toon(cHair));
        tuft.position.set(b.x, b.y, b.z);
        tuft.rotation.set(0.65, 0, b.rz);
        this.head.add(tuft);
      });
    } else {
      // 蘿絲：頭頂偏左高丸子馬尾＋大桃粉紅蝴蝶結
      const ponytail = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), toon(cHair));
      ponytail.scale.set(1.15, 0.95, 0.95);
      ponytail.position.set(-0.24, 0.66, -0.06);
      ponytail.rotation.z = 0.35;
      ponytail.castShadow = true;
      this.head.add(ponytail);

      const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 10), toon(cHair));
      tailTip.position.set(-0.46, 0.68, -0.06);
      tailTip.rotation.z = 1.25;
      this.head.add(tailTip);

      // 超醒目桃粉紅立體大蝴蝶結
      const bowGroup = new THREE.Group();
      bowGroup.position.set(-0.14, 0.54, 0.14);
      bowGroup.rotation.set(-0.2, 0.15, 0.32);

      const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), toon(cBow));
      bowGroup.add(bowKnot);

      for (const sx of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), toon(cBow));
        wing.scale.set(1.25, 0.78, 0.55);
        wing.position.set(sx * 0.18, 0.02, 0);
        wing.rotation.z = sx * -0.18;
        wing.castShadow = true;
        bowGroup.add(wing);
      }
      this.head.add(bowGroup);

      // 蘿絲可愛稀疏齊瀏海
      for (const bx of [-0.14, 0.0, 0.14]) {
        const bTuft = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8), toon(cHair));
        bTuft.position.set(bx, 0.38, 0.43);
        bTuft.rotation.set(0.62, 0, -bx * 0.6);
        this.head.add(bTuft);
      }
    }

    this.bob.add(this.head);

    // ───────── 2. 羅東國小運動服上身＋寶藍白邊 Polo 領＋後背書包 ─────────
    this.torso = new THREE.Group();
    this.torso.position.y = 0.72;

    const uniformTex = createUniformTexture();
    const bodyMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.31, 0.52, 24),
      toon('#ffffff', { map: uniformTex })
    );
    bodyMesh.castShadow = true;
    this.torso.add(bodyMesh);

    // 寶藍白邊 Polo 領片（左右兩片微開）
    for (const sx of [-1, 1]) {
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.12), toon(cSleeve));
      collar.position.set(sx * 0.09, 0.24, 0.19);
      collar.rotation.set(0.3, sx * -0.35, sx * 0.38);
      this.torso.add(collar);
    }

    // 立體後背書包（羅小東深藏青／蘿絲亮橘）＋胸前雙肩帶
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

    // 寶藍色長袖手臂＋小圓手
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

    // ───────── 3. 黑色紅白邊長運動褲＋專屬配色白底運動鞋 ─────────
    const hip = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.14, 20), toon(cPants));
    hip.position.y = 0.44;
    this.bob.add(hip);

    this.legs = [];
    for (const sx of [-1, 1]) {
      const legGroup = new THREE.Group();
      legGroup.position.set(sx * 0.15, 0.42, 0);

      // 黑色長運動褲管
      const pantLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.105, 0.34, 14), toon(cPants));
      pantLeg.position.y = -0.17;
      pantLeg.castShadow = true;
      legGroup.add(pantLeg);

      // 褲管外側招牌紅白細條紋
      const redStripe = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.33, 0.065), toon(cRed));
      redStripe.position.set(sx * 0.10, -0.17, 0);
      legGroup.add(redStripe);

      const whitePiping = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.33, 0.08), toon('#ffffff'));
      whitePiping.position.set(sx * 0.085, -0.17, 0);
      legGroup.add(whitePiping);

      // 專屬配色運動鞋（羅小東深藍／蘿絲亮橘）＋厚實白鞋底＋白鞋帶條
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
    ctx.fillStyle = isLuoDong ? '#1d45c8' : '#ef5682';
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
    ctx.fillText(isLuoDong ? SCHOOL_CONFIG.mascots.luodong.name : SCHOOL_CONFIG.mascots.rose.name, 128, 48);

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
