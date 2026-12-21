// 羅東國小 3D 校園建造器：依 Google 衛星空照真實形狀與方位建造高精細校舍、特色動物雕塑校門與周邊道路
import * as THREE from '../vendor/three.module.js';
import { BUILDINGS } from '../data/buildings.js?v=20261221p82';
import { buildLandmarks, raisedSign, addBailingPassageDetails, addPayMachines, addDolphinGateSurroundings, addScienceGateSurroundings, addAlumniCanopyMural, addScienceEntrance, addScienceFront } from './landmarks.js?v=20261221p82';
import { NO_OUTLINE } from './toon_post.js?v=20261221p82';
import { polishScene, createPalmFrond } from './polish.js?v=20261221p82';

export class CampusBuilder {
  constructor(scene, materials) {
    this.scene = scene;
    this.materials = materials;
    this.interactiveObjects = [];
  }

  buildAll() {
    this.buildGround();
    this.buildTrackAndField();
    this.buildBuildings();
    this.buildRoads();
    this.buildDropOffLoop(); // 涵育樓前圓弧接送車道
    this.buildPerimeterFences();
    this.buildFencesAndGates(); // 專屬實景校門＋特色動物雕塑校門
    this.buildMotoParking(); // 西南角機車停車場
    this.buildCarParking();  // 百齡樓與科學館前汽車停車場
    this.buildRealCampusLandmarks(); // 幼兒園遊戲場、孔雀門溜滑梯、原民竹木屋、公共藝術
    buildLandmarks(this); // 百年樹人碑、慈暉公共藝術、尊親精神堡壘
    this.buildTrees();
    polishScene(this.scene, this.materials, this.interactiveObjects); // 補細節並合併網格
    return this.interactiveObjects;
  }

  buildGround() {
    // 1. 周邊城市大地基座
    const outerGeo = new THREE.CircleGeometry(1100, 48);
    const outerGround = new THREE.Mesh(outerGeo, this.materials.outerGrass);
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.receiveShadow = true;
    this.scene.add(outerGround);

    // 2. 羅東國小空照真實多邊形校園草坪輪廓
    // （Shape 的 +Y 經 rotation.x = -PI/2 會對應世界 -Z，所以這裡的 Y = -Z）
    const campusShape = new THREE.Shape();
    campusShape.moveTo(-25, 88); // 北端清潭路大門段
    campusShape.lineTo(1, 74);
    campusShape.lineTo(15, 66);  // 清潭路新大門
    campusShape.lineTo(61, 20);  // 沿清潭路北側圍牆斜向東南至轉角（-45度斜線）
    campusShape.lineTo(81, 14);  // 操場東北角
    campusShape.lineTo(86, -79);   // 操場東南南昌街角
    campusShape.lineTo(82, -86);   // 東南角（南昌街東端）
    campusShape.lineTo(-54, -86);  // 南界南昌街西端
    campusShape.lineTo(-65, -79);  // 西南角切角
    campusShape.lineTo(-79, -68);  // 開元市場側門段
    campusShape.lineTo(-82, -39);  // 西界弧形向上
    campusShape.lineTo(-86, -7);   // 民族路/孔雀門段
    campusShape.lineTo(-82, 25);
    campusShape.lineTo(-74, 54); // 民族路歷史門牌段
    campusShape.lineTo(-57, 72); // 西北角弧線
    campusShape.lineTo(-39, 84); // 接回北界
    campusShape.closePath();

    const campusGeo = new THREE.ShapeGeometry(campusShape);
    const campusGround = new THREE.Mesh(campusGeo, this.materials.grass);
    campusGround.rotation.x = -Math.PI / 2;
    campusGround.position.y = 0.04;
    campusGround.receiveShadow = true;
    this.scene.add(campusGround);

    // 3. 北側清潭路新大門迎賓太陽能光電停車棚廣場（橫向平行圍牆、100% 收納於校內）
    const northCarportGroup = new THREE.Group();
    northCarportGroup.position.set(27, 0, -37);
    northCarportGroup.rotation.y = -Math.PI / 4; // 平行北側清潭路圍牆 (15,-66)->(61,-20)

    const northPlaza = new THREE.Mesh(new THREE.PlaneGeometry(28, 15), this.materials.parkingPave);
    northPlaza.rotation.x = -Math.PI / 2;
    northPlaza.position.y = 0.08;
    northPlaza.receiveShadow = true;
    northCarportGroup.add(northPlaza);

    // 停車格白線（南北兩排橫向對向停放）
    for (let i = -4; i <= 4; i++) {
      const lx = i * 2.8;
      for (let side of [-1, 1]) {
        const lineMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 4.2), this.materials.lineWhite);
        lineMesh.rotation.x = -Math.PI / 2;
        lineMesh.position.set(lx, 0.095, side * 4.8);
        northCarportGroup.add(lineMesh);
      }
    }

    // 雙排橫向太陽能光電停車棚（暖黃色立柱＋微傾太陽能板棚頂，完全在圍牆內側）
    for (let side of [-1, 1]) {
      const rowZ = side * 4.8;
      const pvRoof = new THREE.Mesh(new THREE.BoxGeometry(25.5, 0.16, 4.6), this.materials.solarPanel);
      pvRoof.position.set(0, 3.1, rowZ);
      pvRoof.rotation.x = side * -0.14;
      pvRoof.castShadow = true;
      northCarportGroup.add(pvRoof);

      const frameBeam = new THREE.Mesh(new THREE.BoxGeometry(25.6, 0.18, 0.24), this.materials.metal);
      frameBeam.position.set(0, 2.82, rowZ - side * 1.2);
      northCarportGroup.add(frameBeam);

      for (let px = -11.5; px <= 11.5; px += 4.6) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.9, 0.28), this.materials.carportPost);
        post.position.set(px, 1.45, rowZ - side * 1.2);
        post.castShadow = true;
        northCarportGroup.add(post);
      }
    }
    this.scene.add(northCarportGroup);

    // 3b. 清潭路新大門迎賓林蔭大道 ＋ 粉紅粉藍波浪彩繪廣場（依實景圖 2/3/4/6）
    const welcomeGroup = new THREE.Group();
    // 迎賓粉橘紅大道（從新大門 (8, -68) 筆直往南延伸至中庭彩繪廣場 (-4, -30)）
    const avePts = { x1: 6, z1: -66, x2: -2, z2: -26 };
    const adx = avePts.x2 - avePts.x1;
    const adz = avePts.z2 - avePts.z1;
    const alen = Math.hypot(adx, adz);
    const aang = Math.atan2(adx, adz);

    const aveRoad = new THREE.Mesh(new THREE.PlaneGeometry(7.2, alen), this.materials.plazaPink);
    aveRoad.rotation.x = -Math.PI / 2;
    aveRoad.rotation.z = aang; // 正負號寫反會讓大道偏離新大門
    aveRoad.position.set((avePts.x1 + avePts.x2) / 2, 0.085, (avePts.z1 + avePts.z2) / 2);
    aveRoad.receiveShadow = true;
    welcomeGroup.add(aveRoad);

    // 大道上的淺灰石磚橫條
    for (let t = 0.18; t <= 0.85; t += 0.22) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.1), this.materials.plazaCream);
      strip.rotation.x = -Math.PI / 2;
      strip.rotation.z = aang;
      strip.position.set(avePts.x1 + adx * t, 0.092, avePts.z1 + adz * t);
      welcomeGroup.add(strip);
    }

    // 中庭大型波浪彩繪廣場（粉紅＋粉藍＋米白大弧形，位於校友館北側與風雨操場北側交會處）
    const plazaCenter = new THREE.Group();
    plazaCenter.position.set(-4, 0.088, -26);

    const baseCircle = new THREE.Mesh(new THREE.CircleGeometry(13.5, 32), this.materials.plazaCream);
    baseCircle.rotation.x = -Math.PI / 2;
    baseCircle.receiveShadow = true;
    plazaCenter.add(baseCircle);

    const pinkWave = new THREE.Mesh(new THREE.CircleGeometry(10.2, 28), this.materials.plazaPink);
    pinkWave.rotation.x = -Math.PI / 2;
    pinkWave.scale.set(1.25, 0.72, 1);
    pinkWave.position.set(1.5, 0.008, -1.5);
    plazaCenter.add(pinkWave);

    const blueWave1 = new THREE.Mesh(new THREE.CircleGeometry(5.6, 24), this.materials.plazaBlue);
    blueWave1.rotation.x = -Math.PI / 2;
    blueWave1.scale.set(1.35, 0.68, 1);
    blueWave1.position.set(-1.5, 0.014, 1.8);
    plazaCenter.add(blueWave1);

    const blueWave2 = new THREE.Mesh(new THREE.CircleGeometry(4.0, 20), this.materials.plazaBlue);
    blueWave2.rotation.x = -Math.PI / 2;
    blueWave2.scale.set(1.2, 0.75, 1);
    blueWave2.position.set(5.5, 0.014, -4.5);
    plazaCenter.add(blueWave2);

    welcomeGroup.add(plazaCenter);
    this.scene.add(welcomeGroup);

    // 4. 羅東國小停車場（擴充涵蓋百齡樓前方至科學館前整片西南角；Shape +Y 經 rotation.x=-PI/2 對應世界 -Z，故取負值）
    const swParkShape = new THREE.Shape();
    swParkShape.moveTo(-68, -34);
    for (const [x, y] of [[-62.3, -34], [-62.3, -33], [-44.6, -33], [-44.6, -45]]) swParkShape.lineTo(x, y); // 百齡樓前
    // 百齡樓與科學館之間的道路，轉往科學館與體育館中間，接到南昌街側門
    for (const [x, y] of [[-18, -47.8], [-7.2, -59], [-9.6, -82], [-9.8, -85.7], [-18.9, -85.7], [-18.9, -62.2], [-45.1, -62.2], [-45.1, -85]]) swParkShape.lineTo(x, y);
    swParkShape.lineTo(-54.5, -85);
    swParkShape.lineTo(-63.5, -79);
    swParkShape.lineTo(-64.6, -61);
    swParkShape.lineTo(-70, -47.5);
    swParkShape.closePath();

    const swPlaza = new THREE.Mesh(new THREE.ShapeGeometry(swParkShape), this.materials.parkingPave);
    swPlaza.rotation.x = -Math.PI / 2;
    swPlaza.position.y = 0.08;
    swPlaza.receiveShadow = true;
    this.scene.add(swPlaza);


    // 5. 中庭溫潤石磚步道花園（迎曦樓、涵育樓與百齡樓之間）
    const courtGeo = new THREE.PlaneGeometry(26, 52);
    const courtMesh = new THREE.Mesh(courtGeo, this.materials.pave);
    courtMesh.rotation.x = -Math.PI / 2;
    courtMesh.position.set(-36, 0.07, -20);
    courtMesh.receiveShadow = true;
    this.scene.add(courtMesh);

    // 6. 迎風圓形司令台（實景 IMG_3745 / 3746：寬大平緩深灰／黑白條紋圓盤遮陽頂棚）
    const pavilionGroup = new THREE.Group();
    pavilionGroup.position.set(22, 0, 34);

    // 同心圓階梯舞台基座
    const step1Geo = new THREE.CylinderGeometry(7.2, 7.6, 0.35, 32);
    const step1 = new THREE.Mesh(step1Geo, this.materials.pave);
    step1.position.y = 0.18;
    step1.receiveShadow = true;
    pavilionGroup.add(step1);

    const step2Geo = new THREE.CylinderGeometry(6.2, 6.4, 0.3, 32);
    const step2 = new THREE.Mesh(step2Geo, this.materials.wallWhite);
    step2.position.y = 0.48;
    step2.receiveShadow = true;
    pavilionGroup.add(step2);

    // 8 根白色鋼構立柱
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const pillarGeo = new THREE.CylinderGeometry(0.14, 0.14, 3.8, 12);
      const pillar = new THREE.Mesh(pillarGeo, this.materials.wallWhite);
      pillar.position.set(Math.cos(a) * 5.2, 2.4, Math.sin(a) * 5.2);
      pillar.castShadow = true;
      pavilionGroup.add(pillar);
    }

    // 寬大平緩深灰圓盤遮陽棚 + 黑白條紋放射飾帶
    const canopyGeo = new THREE.ConeGeometry(6.8, 0.85, 32);
    const canopy = new THREE.Mesh(canopyGeo, this.materials.stripeDark);
    canopy.position.y = 4.65;
    canopy.castShadow = true;
    pavilionGroup.add(canopy);

    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 6.6), this.materials.wallWhite);
      stripe.position.set(Math.sin(ang) * 3.2, 4.68, Math.cos(ang) * 3.2);
      stripe.rotation.y = ang;
      stripe.rotation.x = 0.11;
      pavilionGroup.add(stripe);
    }

    const ringGeo = new THREE.TorusGeometry(6.8, 0.18, 8, 36);
    const ring = new THREE.Mesh(ringGeo, this.materials.wallWhite);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 4.24;
    pavilionGroup.add(ring);

    this.scene.add(pavilionGroup);

    // 7. 圓形兒童共融遊戲場（司令台北側，依 IMG_3746 導覽圖與 IMG_3745 實景）
    const playGroup = new THREE.Group();
    playGroup.position.set(20, 0.08, 18);

    const playPad = new THREE.Mesh(new THREE.CircleGeometry(6.8, 28), this.materials.washStone);
    playPad.rotation.x = -Math.PI / 2;
    playPad.receiveShadow = true;
    playGroup.add(playPad);

    const playRing = new THREE.Mesh(new THREE.RingGeometry(5.6, 6.8, 28), this.materials.pave);
    playRing.rotation.x = -Math.PI / 2;
    playRing.position.y = 0.02;
    playGroup.add(playRing);

    // 彩色溜滑梯主塔
    const tower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.8, 2.2), this.materials.playYellow);
    tower.position.set(0, 1.4, 0);
    tower.castShadow = true;
    playGroup.add(tower);

    const towerRoof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.2, 4), this.materials.playBlue);
    towerRoof.position.set(0, 3.3, 0);
    towerRoof.rotation.y = Math.PI / 4;
    towerRoof.castShadow = true;
    playGroup.add(towerRoof);

    const slide1 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.18, 3.2), this.materials.playRed);
    slide1.position.set(0, 1.1, 2.2);
    slide1.rotation.x = 0.65;
    slide1.castShadow = true;
    playGroup.add(slide1);

    const slide2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 2.8), this.materials.playBlue);
    slide2.position.set(2.0, 1.0, -0.4);
    slide2.rotation.y = Math.PI / 2;
    slide2.rotation.x = 0.65;
    playGroup.add(slide2);

    this.scene.add(playGroup);
  }

  // --- 200M PU 操場跑道與內圈多功能球場（精確定位於東南開闊區） ---
  buildTrackAndField() {
    const trackGroup = new THREE.Group();
    trackGroup.userData = { id: "track_field", name: "200M 湛藍 PU 操場" };
    // 操場跑道中心：X=54（東南象限）、Z=34（南依南昌街、東臨南昌街東段）
    trackGroup.position.set(54, 0.12, 34);
    trackGroup.rotation.y = -0.05; // 微傾斜約 3 度，對齊開照道路走向

    // 南北向標準 200M 跑道幾何形狀（直線跑道沿 Z 軸長 38 米，兩端半圓沿 X 軸半徑 24 米）
    const slen = 19; // 直線段半長 (Z 軸向從 -19 到 +19，全長 38 米)
    const r = 24;    // 彎道外半徑 (X 軸向從 -24 到 +24，跑道全寬 48 米，範圍 X: 30 到 78)

    const trackShape = new THREE.Shape();
    trackShape.moveTo(-r, -slen);
    trackShape.absarc(0, -slen, r, Math.PI, 0, false); // 北端半圓彎道（弧頂朝北）
    trackShape.lineTo(r, slen);                       // 東側直線跑道
    trackShape.absarc(0, slen, r, 0, Math.PI, false);  // 南端半圓彎道（弧頂朝南）
    trackShape.lineTo(-r, -slen);                      // 西側直線跑道

    const trackGeo = new THREE.ShapeGeometry(trackShape);
    const trackMesh = new THREE.Mesh(trackGeo, this.materials.track); // 湛藍色 PU 跑道
    trackMesh.rotation.x = -Math.PI / 2;
    trackMesh.receiveShadow = true;
    trackMesh.userData = { id: "track_field", name: "200M 湛藍 PU 操場" };
    trackGroup.add(trackMesh);
    this.interactiveObjects.push(trackMesh);

    // 西側直道北端 100M 起跑延伸跑道（依 IMG_3746 導覽圖實景，與跑道同高不穿模）
    const sprintExt = new THREE.Mesh(new THREE.PlaneGeometry(r - 16.5, 11), this.materials.track);
    sprintExt.rotation.x = -Math.PI / 2;
    sprintExt.position.set(-(16.5 + (r - 16.5) / 2), 0.01, -slen - 5.5);
    sprintExt.receiveShadow = true;
    trackGroup.add(sprintExt);

    // 內圈基座：兩端半圓綠草皮 + 中央大地色多功能球場（拉開 Y 層級杜絕遠距 Z-fighting）
    const ir = 16.5; // 內圈半徑
    const innerShape = new THREE.Shape();
    innerShape.moveTo(-ir, -slen);
    innerShape.absarc(0, -slen, ir, Math.PI, 0, false);
    innerShape.lineTo(ir, slen);
    innerShape.absarc(0, slen, ir, 0, Math.PI, false);
    innerShape.lineTo(-ir, -slen);

    const innerGeo = new THREE.ShapeGeometry(innerShape);
    const innerMesh = new THREE.Mesh(innerGeo, this.materials.artificialTurf);
    innerMesh.rotation.x = -Math.PI / 2;
    innerMesh.position.y = 0.08;
    innerMesh.receiveShadow = true;
    trackGroup.add(innerMesh);

    // 中央大地色多功能球場地坪（籃球／排球複合場，對齊 IMG_3745 實景）
    const clayCourtGeo = new THREE.PlaneGeometry(ir * 1.88, slen * 1.95);
    const clayCourt = new THREE.Mesh(clayCourtGeo, this.materials.fieldClay);
    clayCourt.rotation.x = -Math.PI / 2;
    clayCourt.position.set(0, 0.14, 0);
    clayCourt.receiveShadow = true;
    trackGroup.add(clayCourt);

    // 中央主球場淺灰藍內框（對齊 IMG_3746 導覽圖中央場）
    const centerPad = new THREE.Mesh(new THREE.PlaneGeometry(14, 12), this.materials.washStoneLight);
    centerPad.rotation.x = -Math.PI / 2;
    centerPad.position.set(0, 0.19, 0);
    trackGroup.add(centerPad);

    // 6 條白漆跑道分隔線（完美封閉同心圓滑環）
    for (let i = 0; i <= 5; i++) {
      const cr = ir + (r - ir) * (i / 5);
      const linePoints = [];
      for (let a = Math.PI; a >= 0; a -= Math.PI / 32) {
        linePoints.push(new THREE.Vector3(Math.cos(a) * cr, 0.12, -slen - Math.sin(a) * cr));
      }
      linePoints.push(new THREE.Vector3(cr, 0.12, slen));
      for (let a = 0; a <= Math.PI; a += Math.PI / 32) {
        linePoints.push(new THREE.Vector3(Math.cos(a) * cr, 0.12, slen + Math.sin(a) * cr));
      }
      linePoints.push(new THREE.Vector3(-cr, 0.12, -slen));
      linePoints.push(linePoints[0]);

      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
      const line = new THREE.Line(lineGeo, this.materials.lineWhite);
      trackGroup.add(line);
    }

    // 人工草皮球場專屬白色標線（足球/多功能球場）
    // 1. 球場外圍邊界白線
    const fw = 13.0; // 球場半寬
    const fl = 25.0; // 球場半長
    const fieldBorderPts = [
      new THREE.Vector3(-fw, 0.22, -fl),
      new THREE.Vector3(fw, 0.22, -fl),
      new THREE.Vector3(fw, 0.22, fl),
      new THREE.Vector3(-fw, 0.22, fl),
      new THREE.Vector3(-fw, 0.22, -fl)
    ];
    trackGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(fieldBorderPts), this.materials.lineWhite));

    // 2. 中央半場中線
    const midLinePts = [
      new THREE.Vector3(-fw, 0.22, 0),
      new THREE.Vector3(fw, 0.22, 0)
    ];
    trackGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(midLinePts), this.materials.lineWhite));

    // 3. 中央開球圓圈 (半徑 4.5 米)
    const centerCirclePts = [];
    for (let a = 0; a <= Math.PI * 2; a += Math.PI / 20) {
      centerCirclePts.push(new THREE.Vector3(Math.cos(a) * 4.5, 0.22, Math.sin(a) * 4.5));
    }
    trackGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(centerCirclePts), this.materials.lineWhite));

    // 4. 南北兩側大禁區、小球門區與 3D 足球門
    // 足球門網紋：一格方形網孔，重複貼滿
    const goalNetCv = document.createElement('canvas');
    goalNetCv.width = goalNetCv.height = 64;
    const goalNetCtx = goalNetCv.getContext('2d');
    goalNetCtx.strokeStyle = '#ffffff';
    goalNetCtx.lineWidth = 10;
    goalNetCtx.strokeRect(0, 0, 64, 64);
    const goalNetTex = new THREE.CanvasTexture(goalNetCv);
    goalNetTex.wrapS = goalNetTex.wrapT = THREE.RepeatWrapping;
    goalNetTex.anisotropy = 8;
    const goalNetMat = new THREE.MeshBasicMaterial({ map: goalNetTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });

    for (let side of [-1, 1]) {
      const penaltyBoxPts = [
        new THREE.Vector3(-8.5, 0.22, side * fl),
        new THREE.Vector3(-8.5, 0.22, side * (fl - 7.5)),
        new THREE.Vector3(8.5, 0.22, side * (fl - 7.5)),
        new THREE.Vector3(8.5, 0.22, side * fl)
      ];
      trackGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(penaltyBoxPts), this.materials.lineWhite));

      const goalAreaPts = [
        new THREE.Vector3(-4.5, 0.22, side * fl),
        new THREE.Vector3(-4.5, 0.22, side * (fl - 3.5)),
        new THREE.Vector3(4.5, 0.22, side * (fl - 3.5)),
        new THREE.Vector3(4.5, 0.22, side * fl)
      ];
      trackGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(goalAreaPts), this.materials.lineWhite));

      // 白色 3D 足球門立體架構
      const goalGroup = new THREE.Group();
      goalGroup.position.set(0, 0, side * fl);
      goalGroup.rotation.y = side === 1 ? Math.PI : 0;

      const goalMat = this.materials.wallWhite;
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 8), goalMat);
      postL.position.set(-2.5, 1.1, 0);
      goalGroup.add(postL);

      const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 8), goalMat);
      postR.position.set(2.5, 1.1, 0);
      goalGroup.add(postR);

      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.0, 8), goalMat);
      crossbar.rotation.z = Math.PI / 2;
      crossbar.position.set(0, 2.2, 0);
      goalGroup.add(crossbar);

      const backL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), goalMat);
      backL.position.set(-2.5, 1.1, -0.6);
      backL.rotation.x = 0.5; // 由橫桿往後斜撐到地面
      goalGroup.add(backL);

      const backR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), goalMat);
      backR.position.set(2.5, 1.1, -0.6);
      backR.rotation.x = 0.5;
      goalGroup.add(backR);

      const backBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.0, 8), goalMat);
      backBar.rotation.z = Math.PI / 2;
      backBar.position.set(0, 0.06, -1.18);
      goalGroup.add(backBar);

      // 白色球網：後方斜面一片、左右三角形各一片
      const T = 2.2, B = -1.18, S = 2.5, slant = Math.hypot(T, B);
      const netGeo = new THREE.BufferGeometry();
      netGeo.setAttribute('position', new THREE.Float32BufferAttribute([
        -S, T, 0, S, T, 0, S, 0.02, B, -S, 0.02, B,
        -S, T, 0, -S, 0.02, 0, -S, 0.02, B,
        S, T, 0, S, 0.02, 0, S, 0.02, B
      ], 3));
      netGeo.setAttribute('uv', new THREE.Float32BufferAttribute([
        0, slant, S * 2, slant, S * 2, 0, 0, 0,
        0, T, 0, 0, B, 0,
        0, T, 0, 0, B, 0
      ].map(v => v * 4), 2)); // 每公尺 4 格
      netGeo.setIndex([0, 3, 2, 0, 2, 1, 4, 5, 6, 7, 9, 8]);
      netGeo.computeVertexNormals();
      goalGroup.add(new THREE.Mesh(netGeo, goalNetMat));

      trackGroup.add(goalGroup);
    }

    this.scene.add(trackGroup);
  }

  // --- 共用立面窗格與水平走廊欄杆生成器 ---
  addFacadeWindows(parent, w, h, d, floors, opts = {}) {
    const {
      offsetX = 0,
      offsetZ = 0,
      frontBack = true,
      leftRight = false,
      corridorRail = false,
      frameColor = null,
      startFloor = 0,
      sides = [-1, 1], // 前後立面只做其中一側時使用
      noWindow = null, // (x, z) => true 表示 1F 此處不放窗（例如改放繳費機）
      noWindowUp = null, // (f, x, z) => true 表示 2F 以上此處不放窗（f 從 1 起算為 2F）
      gap = null // (x, z) => true 表示此處為川堂開口：1F 不放窗，2F 欄板在此斷開
    } = opts;
    const blocked = (f, x, z) => f === 0 && ((gap && gap(x, z)) || (noWindow && noWindow(x, z)))
      || (f > 0 && noWindowUp && noWindowUp(f, x, z));
    // 沿牆面放一條欄板；2F 遇到川堂開口就分段
    const addRail = (f, alongX, fixed, center, length, y) => {
      const n = gap && f === 1 ? Math.ceil(length / 0.4) : 1, step = length / n;
      for (let i = 0, from = null; i <= n; i++) {
        const p = center - length / 2 + (i + 0.5) * step;
        const ok = i < n && !(gap && f === 1 && gap(alongX ? p : fixed, alongX ? fixed : p));
        if (ok && from === null) from = i;
        if (!ok && from !== null) {
          const len = (i - from) * step, mid = center - length / 2 + (from + i) / 2 * step;
          const rail = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len : 0.28, floorH * 0.28, alongX ? 0.28 : len), railMat);
          rail.position.set(alongX ? mid : fixed, y, alongX ? fixed : mid);
          parent.add(rail);
          from = null;
        }
      }
    };

    const floorH = h / Math.max(1, floors);
    const winMat = this.materials.window;
    const railMat = frameColor || this.materials.washStoneLight;

    for (let f = startFloor; f < floors; f++) {
      const fy = f * floorH + floorH * 0.54;

      if (frontBack) {
        const cols = Math.max(3, Math.floor(w / 3.4));
        const spanW = w * 0.86;
        const winW = (spanW / cols) * 0.66;
        const winH = floorH * 0.42;

        for (let side of sides) {
          const zPos = offsetZ + side * (d / 2 + 0.07);
          for (let c = 0; c < cols; c++) {
            const wx = offsetX - spanW / 2 + (c + 0.5) * (spanW / cols);
            if (blocked(f, wx, zPos)) continue;
            const win = new THREE.Mesh(new THREE.BoxGeometry(winW, winH, 0.12), winMat);
            win.position.set(wx, fy, zPos);
            parent.add(win);
          }
          if (corridorRail && f > 0) {
            addRail(f, true, offsetZ + side * (d / 2 + 0.16), offsetX, w * 0.94, f * floorH + floorH * 0.18);
          }
        }
      }

      if (leftRight) {
        const cols = Math.max(2, Math.floor(d / 3.4));
        const spanD = d * 0.84;
        const winD = (spanD / cols) * 0.66;
        const winH = floorH * 0.42;

        for (let side of [-1, 1]) {
          const xPos = offsetX + side * (w / 2 + 0.07);
          for (let c = 0; c < cols; c++) {
            const wz = offsetZ - spanD / 2 + (c + 0.5) * (spanD / cols);
            if (blocked(f, xPos, wz)) continue;
            const win = new THREE.Mesh(new THREE.BoxGeometry(0.12, winH, winD), winMat);
            win.position.set(xPos, fy, wz);
            parent.add(win);
          }
          if (corridorRail && f > 0) {
            addRail(f, false, offsetX + side * (w / 2 + 0.16), offsetZ, d * 0.94, f * floorH + floorH * 0.18);
          }
        }
      }
    }
  }

  // --- 核心校舍群立體造型（依 1151218 實景 24 張照片精準還原立面細節） ---
  buildBuildings() {
    BUILDINGS.forEach(b => {
      if (b.category === "gate" || b.landmark || b.id === "track_field" || b.id === "courtyard" || b.id === "circular_pavilion" || b.id === "atayal_house" || b.id.startsWith("parking")) return;

      const group = new THREE.Group();
      group.userData = { id: b.id, name: b.name };
      group.position.set(b.x, 0, b.z);
      if (b.rotationY) {
        group.rotation.y = b.rotationY;
      }

      // 開放式風雨操場專屬建造（人字形褐紅鋼構＋雙色球場）
      if (b.id === "wind_rain_court") {
        this.buildWindRainCourt(group, b);
        this.scene.add(group);
        return;
      }

      // 主體量體
      if (b.id === "bailing") {
        // 🏛️ 百齡樓（實景 IMG_3741 / 3750：灰白洗石子雙翼＋中央歐式尖頂山牆塔樓與半圓拱門穿堂）
        // 北翼：高年級教學棟
        const passH = 4.8; // 川堂淨高
        // 川堂為 45 度斜向通道：x + z 介於 -2.66 與 8.66 之間（寬 8 公尺，通過塔樓中心 -2.5, 5.5）
        const inPass = (x, z) => (x + z > -3.4 && x + z < 9.4)
          || (Math.abs(x + z - 3) < 8.9 && Math.abs(z - x - 8) < 8.9); // 塔樓範圍內的窗與欄板也一併略過
        // 依平面多邊形往上拉出量體（點為 [x, z]）
        const prism = (pts, y0, h, mat, pick) => {
          const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: h, bevelEnabled: false });
          geo.rotateX(-Math.PI / 2);
          const m = new THREE.Mesh(geo, mat);
          m.position.y = y0;
          m.castShadow = true;
          m.userData = { ...b };
          group.add(m);
          if (pick) this.interactiveObjects.push(m);
        };
        prism([[-18, -19], [0, -19], [0, -2.66], [-9.66, 7], [-18, 7]], 0, passH, this.materials.bailing_main, true);
        prism([[-18.12, -19.12], [0.12, -19.12], [0.12, -2.6], [-9.6, 7.12], [-18.12, 7.12]], 0, 1.4, this.materials.redBrick);
        prism([[6.16, 2.5], [25, 2.5], [25, 19.5], [-1, 19.5], [-1, 9.66]], 0, passH, this.materials.bailing_main, true);
        prism([[6.1, 2.38], [25.12, 2.38], [25.12, 19.62], [-1.12, 19.62], [-1.12, 9.6]], 0, 1.4, this.materials.redBrick);

        const w1Geo = new THREE.BoxGeometry(18, b.h - passH, 26);
        const w1 = new THREE.Mesh(w1Geo, this.materials.bailing_main);
        w1.position.set(-9, (b.h + passH) / 2, -6);
        w1.castShadow = true;
        w1.receiveShadow = true;
        w1.userData = { ...b };
        group.add(w1);
        this.interactiveObjects.push(w1);

        // 北翼各層連續走廊窗格
        this.addFacadeWindows(group, 18, b.h, 26, 4, { offsetX: -9, offsetZ: -6, frontBack: true, leftRight: true, corridorRail: true, gap: inPass, noWindow: (x, z) => z > 6.9, noWindowUp: (f, x, z) => (z > 6.9 && (f === 1 || x > -10)) || (x > 0 && z > -1.5) }); // 停車場側：2F 掛 LED 看板；3、4F 靠塔樓的窗會被切成半邊，不放
        addPayMachines(this, group, [-15.9, -13.1], 7.12); // 停車場側 1F 兩台繳費機

        const edge1 = new THREE.Mesh(new THREE.BoxGeometry(18.6, 0.5, 26.6), this.materials.roofDark);
        edge1.position.set(-9, b.h + 0.25, -6);
        edge1.castShadow = true;
        group.add(edge1);

        const solar1 = new THREE.Mesh(new THREE.BoxGeometry(14, 0.15, 20), this.materials.solarPanel);
        solar1.position.set(-9, b.h + 0.6, -6); // 平屋頂的光電板一律水平、貼齊屋頂（老師 2026-12-19 指定）
        group.add(solar1);

        // 南翼：行政、幼兒園與中央廚房棟
        const h2 = b.h; // 左右兩翼同為 4 層、同高（老師 2026-12-19 確認）
        const w2Geo = new THREE.BoxGeometry(26, h2 - passH, 17);
        const w2 = new THREE.Mesh(w2Geo, this.materials.bailing_main);
        w2.position.set(12, (h2 + passH) / 2, 11);
        w2.castShadow = true;
        w2.receiveShadow = true;
        w2.userData = { ...b };
        group.add(w2);
        this.interactiveObjects.push(w2);

        this.addFacadeWindows(group, 26, h2, 17, 4, { offsetX: 12, offsetZ: 11, frontBack: true, leftRight: true, corridorRail: true, gap: inPass, noWindow: (x, z) => x < 0 && z < 15, noWindowUp: (f, x, z) => (z < 3 && x < 4) || (x < 0 && z < 15) }); // 中庭側與停車場側靠塔樓的窗會被切成半邊，不放

        const edge2 = new THREE.Mesh(new THREE.BoxGeometry(26.6, 0.5, 17.6), this.materials.roofDark);
        edge2.position.set(12, h2 + 0.25, 11);
        edge2.castShadow = true;
        group.add(edge2);

        const solar2 = new THREE.Mesh(new THREE.BoxGeometry(20, 0.15, 12), this.materials.solarPanel);
        solar2.position.set(12, h2 + 0.6, 11);
        group.add(solar2);

        // 🏛️ 百齡樓中央地標：歐式尖頂山牆塔樓 ＋ 1F 半圓拱門挑高大穿堂（旋轉 -45 度正對西南停車場與東北中庭，對齊 IMG_3741 / 3750）
        const upperH = 10.6;
        const towerGroup = new THREE.Group();
        towerGroup.position.set(-2.5, 0, 5.5);
        towerGroup.rotation.y = -Math.PI / 4; // 正面 (+Z) 正對西南停車場，背面 (-Z) 正對東北中庭！

        // 1. 2~4 樓上層實體塔樓量體（沉穩洗石子灰）
        const upper = new THREE.Mesh(new THREE.BoxGeometry(12.2, upperH, 12.2), this.materials.washStone);
        upper.position.set(0, passH + upperH / 2, 0);
        upper.castShadow = true;
        upper.receiveShadow = true;
        upper.userData = { ...b };
        towerGroup.add(upper);
        this.interactiveObjects.push(upper);

        // 停車場側塔樓左緣約 2 公尺被北翼牆面擋住，樓名與 3F 窗改對齊露出牆面的中心，才不會貼到左邊窗戶（老師 2026-12-19 指定右移）
        const FRONT_X = 1.05;
        const BACK_X = -0.36; // 中庭側兩邊都被校舍擋住，只露出中間約 4.4 公尺：字縮小、窗只留中間一扇（老師 2026-12-19 指定）
        // 樓名（由右至左）：兩面都在 3F 窗與山牆小窗之間的空牆置中；停車場側古銅立體字、中庭側金字（位置為老師指定）
        raisedSign(towerGroup, '百齡樓', 7.5, 2.4, '#c2a670', '#4b3a22', FRONT_X, passH + 8.35, 6.14, false);
        raisedSign(towerGroup, '百齡樓', 3.5, 1.15, '#f0c43c', '#4a3a12', BACK_X, passH + 8.5, -6.14, true);
        towerGroup.userData.home = group;
        addBailingPassageDetails(this, towerGroup);
        delete towerGroup.userData.home;

        // 塔樓正反面細節（半圓拱門框、去背「百齡樓」大字於 3F 窗與山牆窗之間空白處、3F 窗列、山牆三小窗）
        for (let side of [-1, 1]) {
          // 拱門門眉厚實淺灰飾框＋拱洞深影
          const SPRING = 3.1, RISE = 1.5, HALF = 3.9; // 起拱高、拱高、半寬
          const arc = (grow, steps = 20) => Array.from({ length: steps + 1 }, (_, i) => {
            const a = Math.PI * i / steps;
            return new THREE.Vector2(Math.cos(a) * (HALF + grow), SPRING + Math.sin(a) * (RISE + grow));
          });
          const slab = (pts, depth, mat, z) => {
            const m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth, bevelEnabled: false }), mat);
            m.position.z = z;
            m.castShadow = true;
            towerGroup.add(m);
          };
          const V = (x, y) => new THREE.Vector2(x, y);
          // 門洞上方與兩側牆面（外框減去拱形門洞）
          slab([V(-6.1, 0), V(-HALF, 0), ...arc(0).reverse(), V(HALF, 0), V(6.1, 0), V(6.1, passH + 0.05), V(-6.1, passH + 0.05)],
            0.5, this.materials.washStone, side > 0 ? 5.6 : -6.1);
          // 拱形淺灰飾邊
          slab([V(HALF, 0), V(HALF + 0.32, 0), ...arc(0.32), V(-HALF - 0.32, 0), V(-HALF, 0), ...arc(0).reverse()],
            0.12, this.materials.washStoneLight, side > 0 ? 6.1 : -6.22);

          // 3F 三格教室窗＋白色護欄
          for (let wx of side > 0 ? [-3.0, 0, 3.0] : [0]) {
            const tw = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.3, 0.2), this.materials.window);
            tw.position.set(wx + (side > 0 ? FRONT_X : BACK_X), passH + 4.8, side * 6.14);
            towerGroup.add(tw);
          }
          const railBand = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.5, 0.35), this.materials.washStoneLight);
          railBand.position.set(0, passH + 3.2, side * 6.18);
          towerGroup.add(railBand);

          // 歐式山牆頂部經典三拱小窗（中高兩側矮，對齊 IMG_3741）
          const midWin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.22), this.materials.window);
          midWin.position.set(0, passH + upperH + 1.4, side * 6.12);
          towerGroup.add(midWin);
          for (let sx of [-2.6, 2.6]) {
            const sideWin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 0.22), this.materials.window);
            sideWin.position.set(sx, passH + upperH + 0.9, side * 6.12);
            towerGroup.add(sideWin);
          }
        }

        // 正面（朝西南停車場）左側 2F 醒目彩色 LED 電視牆看板（IMG_3741 實景特色！）
        const ledCv = document.createElement('canvas');
        ledCv.width = 640; ledCv.height = 300;
        const ledCtx = ledCv.getContext('2d');
        const grad = ledCtx.createLinearGradient(0, 0, 640, 0);
        grad.addColorStop(0, '#3aa7dc'); grad.addColorStop(0.16, '#d6348f'); grad.addColorStop(0.85, '#c72c86'); grad.addColorStop(1, '#7a4fc0');
        ledCtx.fillStyle = grad;
        ledCtx.fillRect(0, 0, 640, 300);
        ledCtx.fillStyle = '#0d0f14';
        ledCtx.fillRect(34, 74, 572, 166);
        ledCtx.textAlign = 'center'; ledCtx.textBaseline = 'middle';
        const ledText = (text, x, y, size, color) => {
          ledCtx.font = `900 ${size}px "Microsoft JhengHei", sans-serif`;
          ledCtx.fillStyle = color;
          ledCtx.fillText(text, x, y);
        };
        ledText('羅東囝仔的學習樂園', 320, 39, 42, '#fff3b0');
        ledText('羅東國小歡迎您', 320, 130, 60, '#ffd92e');
        ledText('百年薪傳　羅小展翅', 320, 200, 38, '#ff5a4d');
        ledText('宜蘭中山獅子會　捐贈', 320, 271, 30, '#ffffff');
        const ledBoard = new THREE.Mesh(new THREE.BoxGeometry(5.4, 2.55, 0.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ledCv) }));
        ledBoard.position.set(-13.64, 6.0, 7.62); // 川堂左側北翼外牆 2F，對齊上排兩扇窗（x -15.19、-12.10）的中間；這面 2F 不放窗（老師 2026-12-19 指定）
        group.add(ledBoard);

        // 歐式三角形尖頂山牆屋頂
        const gableShape = new THREE.Shape();
        gableShape.moveTo(-6.3, 0);
        gableShape.lineTo(0, 4.6);
        gableShape.lineTo(6.3, 0);
        gableShape.closePath();
        const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 12.2, bevelEnabled: false });
        gableGeo.translate(0, 0, -6.1);
        const gable = new THREE.Mesh(gableGeo, this.materials.washStone);
        gable.position.set(0, passH + upperH, 0);
        gable.castShadow = true;
        towerGroup.add(gable);

        // 尖頂斜坡壓頂淺灰收邊
        for (let s of [-1, 1]) {
          const slopeEdge = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.48, 12.6), this.materials.washStoneLight);
          slopeEdge.position.set(s * 3.15, passH + upperH + 2.35, 0);
          slopeEdge.rotation.z = -s * 0.63;
          towerGroup.add(slopeEdge);
        }

        // 2. 1 樓穿堂石材地坪鋪面
        const passFloor = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.45, 18.4), this.materials.pave);
        passFloor.position.set(0, 0.225, -1.8); // 由停車場側貫穿到中庭，比地面高三階
        passFloor.receiveShadow = true;
        towerGroup.add(passFloor);

        // 3. 1 樓穿堂兩側厚實洗石子柱體（中間寬闊挑空貫通）
        for (let px of [-5.0, 5.0]) {
          for (let pz of [-5.0, 5.0]) {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.9, passH, 1.9), this.materials.washStone);
            pillar.position.set(px, passH / 2, pz);
            pillar.castShadow = true;
            pillar.receiveShadow = true;
            towerGroup.add(pillar);
          }
        }
        group.add(towerGroup);
      } else if (b.id === "yingxi") {
        // 🏛️ 迎曦樓（依實景 IMG_3736 / 3737 / 3747：雙棟並列＋灰色洗石子牆＋1F 橘色小磚＋淺色水泥欄板與紅花格磚＋金色樓名）
        const wingDefs = [
          { wz: -8.2, wh: 15.5 },
          { wz: 8.2, wh: 16.2 }
        ];
        // 紅色花格磚（一片四孔）
        const lattice = (x, y, z) => {
          const tile = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.46), this.materials.frameRed);
          tile.position.set(x, y, z);
          group.add(tile);
          for (const dy of [-0.1, 0.1]) for (const dz of [-0.1, 0.1]) {
            const hole = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.12), this.materials.metal);
            hole.position.set(x, y + dy, z + dz);
            group.add(hole);
          }
        };
        wingDefs.forEach(wd => {
          const fh = wd.wh / 4, inner = -Math.sign(wd.wz); // inner：朝向兩棟中間的方向
          const solid = (w, h, d, mat, x, y, z) => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
            m.position.set(x, y, z);
            m.castShadow = true;
            m.receiveShadow = true;
            m.userData = { ...b };
            group.add(m);
            this.interactiveObjects.push(m);
          };
          // 2F 以上：灰色洗石子量體
          // 靠川堂的一側只有 |x| < 7 的灰牆段，兩端外角退開，讓出紅磚廣場
          const upY = fh + (wd.wh - fh) / 2;
          solid(b.w, wd.wh - fh, 8, this.materials.yingxi, 0, upY, wd.wz - inner * 1.6);
          solid(14, wd.wh - fh, 3.2, this.materials.yingxi, 0, upY, wd.wz + inner * 4);
          // 1F：橘磚教室；靠中間的一側在 |x| < 5.5 處內縮 3.2 公尺，讓出川堂
          solid(b.w, fh, 8, this.materials.yingxiBrick, 0, fh / 2, wd.wz - inner * 1.6);
          for (const sx of [-1, 1]) solid(1.5, fh, 3.2, this.materials.yingxi, sx * 6.25, fh / 2, wd.wz + inner * 4);

          // 1F 窗戶：外側整排，內側只留川堂以外的教室窗
          const cell = b.w * 0.86 / 6;
          for (let c = 0; c < 6; c++) {
            const wx = (c - 2.5) * cell;
            for (const side of Math.abs(wx) > 6.5 ? [inner, -inner] : [-inner]) {
              const win = new THREE.Mesh(new THREE.BoxGeometry(cell * 0.66, fh * 0.42, 0.12), this.materials.window);
              win.position.set(wx, fh * 0.54, wd.wz + side * (side === inner ? 2.47 : 5.67));
              group.add(win);
            }
          }
          // 川堂兩側橘磚柱
          for (const sx of [-1, 1]) solid(0.8, fh, 0.8, this.materials.yingxiBrick, sx * 5.1, fh / 2, wd.wz + inner * 5.2);

          for (let f = 1; f <= 3; f++) {
            const band = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.16, 0.18, 8.16), this.materials.concrete);
            band.position.set(0, (wd.wh / 4) * f, wd.wz - inner * 1.6);
            group.add(band);
            for (const sx of [-1, 1]) { // 廣場側教室窗與欄板
              const win = new THREE.Mesh(new THREE.BoxGeometry(2.3, fh * 0.42, 0.12), this.materials.window);
              win.position.set(sx * 9, fh * (f + 0.54), wd.wz + inner * 2.47);
              group.add(win);
              const rail = new THREE.Mesh(new THREE.BoxGeometry(3.7, fh * 0.28, 0.28), this.materials.concrete);
              rail.position.set(sx * 9, fh * (f + 0.18), wd.wz + inner * 2.56);
              group.add(rail);
            }
          }

          this.addFacadeWindows(group, b.w, wd.wh, 11.2, 4, { offsetZ: wd.wz, frontBack: true, leftRight: false, corridorRail: true, frameColor: this.materials.concrete, startFloor: 1, sides: [-inner] });

          // 端牆靠中庭側的外凸欄板：上段淺色水泥板、下段洗石子嵌四格紅花格磚（IMG_3737）
          for (const sx of [-1, 1]) {
            const bayZ = wd.wz - Math.sign(wd.wz) * 0.9;
            for (const f of [1, 2]) {
              const y0 = (wd.wh / 4) * f + 0.35;
              const lower = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 3.0), this.materials.yingxi);
              lower.position.set(sx * (b.w / 2 + 0.55), y0 + 0.55, bayZ);
              lower.castShadow = true;
              group.add(lower);
              const upper = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.5, 2.9), this.materials.concrete);
              upper.position.set(sx * (b.w / 2 + 0.5), y0 + 1.85, bayZ);
              upper.castShadow = true;
              group.add(upper);
              for (let k = 0; k < 4; k++) lattice(sx * (b.w / 2 + 1.12), y0 + 0.62, bayZ - 1.02 + k * 0.68);
              for (let k = 0; k < 5; k++) { // 欄板上的盆栽
                const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + (k % 2) * 0.08, 1), this.materials.bamboo);
                bush.position.set(sx * (b.w / 2 + 0.55), y0 + 2.75, bayZ - 1.1 + k * 0.55);
                group.add(bush);
              }
            }
          }

          for (const [w, h, d, mat, y, dz] of [
            [b.w + 0.6, 0.5, 8.6, this.materials.roofDark, 0.25, -1.6], [14.6, 0.5, 3.2, this.materials.roofDark, 0.25, 4.2],
            [b.w * 0.92, 0.9, 7.2, this.materials.concrete, 0.75, -1.5], [12.8, 0.9, 3, this.materials.concrete, 0.75, 3.6]
          ]) {
            const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
            slab.position.set(0, wd.wh + y, wd.wz + inner * dz);
            slab.castShadow = true;
            group.add(slab);
          }

          // 川堂兩側灰牆：錯落的白框小方窗，牆腳矮花台與灌木
          const wallZ = wd.wz + inner * 4;
          for (const sx of [-1, 1]) {
            const spot = (x, y, dz, h, w, mat) => {
              const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, h, w), mat);
              m.position.set(sx * x, y, wallZ + inner * dz);
              group.add(m);
            };
            for (const [y, dz] of [[3.2, -0.9], [5.2, 0.1], [7.1, -1], [9.2, 0.1], [11.2, -0.9], [13.2, 0.1]]) {
              spot(7.02, y, dz, 0.66, 0.66, this.materials.wallWhite);
              spot(7.05, y, dz, 0.4, 0.4, this.materials.metal);
            }
            const bed = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 2.6), this.materials.washStone);
            bed.position.set(sx * 7.5, 0.25, wallZ - inner * 0.25);
            group.add(bed);
            for (let k = 0; k < 4; k++) {
              const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 + (k % 2) * 0.12, 1), this.materials.bamboo);
              bush.position.set(sx * 7.5, 0.75, wallZ - inner * 0.25 - 0.95 + k * 0.62);
              group.add(bush);
            }
          }
        });

        // 兩棟之間的連接樓：1F 挑空為川堂，2~4F 為走廊陽台（IMG_3737 / 3747）
        const part = (w, h, d, mat, x, y, z, cast = true) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
          m.position.set(x, y, z);
          m.castShadow = cast;
          group.add(m);
          return m;
        };
        const linkH = 3.9;
        const core = part(11.6, linkH * 3, 5.15, this.materials.stripeDark, 0, linkH * 2.5, 0); // 走廊深處
        core.userData = { ...b };
        this.interactiveObjects.push(core);
        part(16.4, 0.4, 5.1, this.materials.roofDark, 0, linkH * 4 + 0.2, 0);
        for (let f = 1; f <= 3; f++) {
          const y0 = linkH * f;
          part(15.8, 0.35, 5.1, this.materials.concrete, 0, y0, 0);                        // 樓板
          for (const sx of [-1, 1]) {
            part(0.25, 0.5, 5.1, this.materials.yingxi, sx * 7.85, y0 + 0.05, 0);          // 樓板前緣
            // 欄板：中間一大片、兩側各一小片，上段紅花格磚、下段鏤空
            for (const [cz, w, cols] of [[0, 3.0, 11], [-2.05, 0.86, 3], [2.05, 0.86, 3]]) {
              part(0.22, 2.05, w, this.materials.concrete, sx * 7.15, y0 + 1.2, cz);
              part(0.26, 0.62, w - 0.26, this.materials.frameRed, sx * 7.16, y0 + 1.78, cz, false);
              part(0.26, 0.82, w - 0.26, this.materials.metal, sx * 7.16, y0 + 0.92, cz, false);
              const step = (w - 0.26) / cols;
              for (let c = 0; c < cols; c++) for (const dy of [-0.15, 0.15]) {
                part(0.3, 0.15, step * 0.55, this.materials.metal, sx * 7.16, y0 + 1.78 + dy, cz + (c - (cols - 1) / 2) * step, false);
              }
            }
            for (const y of [0.5, 0.85, 1.2, 1.55]) part(0.05, 0.05, 5.0, this.materials.silverArt, sx * 7.85, y0 + y, 0, false); // 欄杆
            for (let k = 0; k <= 12; k++) part(0.05, 1.35, 0.05, this.materials.silverArt, sx * 7.85, y0 + 0.9, -2.5 + k * 5 / 12, false);
          }
        }
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const x of [3.1, 6.9]) {
          part(0.55, linkH, 0.55, this.materials.concrete, sx * x, linkH / 2, sz * 2.2); // 連接樓水泥柱
        }
        // 紅色地磚：中央大廳、貫穿的通道、兩端廣場（各塊不重疊）
        for (const [x, w, d, top] of [[0, 11, 11.4, 0.16], [0, 14.2, 5.2, 0.15], [-11.4, 8.6, 11.4, 0.15], [11.2, 8.2, 11.4, 0.15]]) {
          const tiles = part(w, 0.1, d, this.materials.hallFloor, x, top - 0.05, 0, false);
          tiles.receiveShadow = true;
        }

        // 南北兩棟都是平屋頂，各鋪一片水平光電板（老師 2026-12-19 指定，沒有尖屋頂）
        for (const [y, z] of [[16.8, -9.7], [17.5, 9.7]]) {
          const pv = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.78, 0.18, 6.2), this.materials.solarPanel);
          pv.position.set(0, y, z); // 對齊各棟屋頂平台中心
          group.add(pv);
        }

        // 南棟側面透明去背「迎 曦 樓」大字（對齊官方導覽圖）
        const yxCv = document.createElement('canvas');
        yxCv.width = 512; yxCv.height = 160;
        const yxCtx = yxCv.getContext('2d');
        yxCtx.clearRect(0, 0, 512, 160);
        yxCtx.font = '900 96px "LXGW WenKai TC", "Microsoft JhengHei", serif';
        yxCtx.textAlign = 'center';
        yxCtx.textBaseline = 'middle';
        yxCtx.lineWidth = 8;
        yxCtx.strokeStyle = '#4a3a12';
        yxCtx.strokeText('迎 曦 樓', 256, 84);
        yxCtx.fillStyle = '#f2cf5b';
        yxCtx.fillText('迎 曦 樓', 256, 84);
        const yxMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(yxCv), transparent: true, alphaTest: 0.15 });
        for (let sx of [-1, 1]) {
          const yxSign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.2), yxMat);
          yxSign.position.set(sx * (b.w / 2 + 0.2), 14.2, 9.8);
          yxSign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          group.add(yxSign);
        }
      } else {
        const lift = b.id === 'hanyu' ? b.h / 4 : 0; // 涵育樓一樓另外處理（川堂）
        const xy = b.id === 'xiaoyou'; // 校友館主樓 z -9～12.5，南北兩端是樓梯
        const bodyGeo = new THREE.BoxGeometry(b.w, b.h - lift, xy ? 21.5 : b.d);
        const bodyMat = this.materials[b.id] || this.materials.wallCream;
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.y = (b.h + lift) / 2;
        if (xy) body.position.z = 1.75;
        body.castShadow = true;
        body.receiveShadow = true;
        body.userData = { ...b };
        group.add(body);
        this.interactiveObjects.push(body);

        // 女兒牆收邊
        const edgeGeo = new THREE.BoxGeometry(b.w + 0.7, 0.55, b.d + 0.7);
        const edge = new THREE.Mesh(edgeGeo, this.materials.roofDark);
        edge.position.y = b.h + 0.28;
        edge.castShadow = true;
        if (!xy) group.add(edge); // 校友館是白牆到頂，沒有深色收邊
      }

      // --- 各棟專屬實景立面與屋頂細節 ---
      if (b.id === "gymnasium") {
        // 🏛️ 體育館（樹人館，IMG_3743~3745）：白磁磚＋三道深黑灰水平寬帶＋轉角圓弧窗塔＋雙斜坡屋頂與山牆三角窗
        for (let sy of [b.h * 0.22, b.h * 0.54, b.h * 0.84]) {
          const band = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.25, 1.15, b.d + 0.25), this.materials.stripeDark);
          band.position.y = sy;
          group.add(band);
        }
        this.addFacadeWindows(group, b.w, b.h, b.d, 2, { frontBack: true, leftRight: false });

        // 東西兩端轉角圓弧形階梯窗塔（IMG_3743 / 3744 / 3745 招牌特徵）
        for (let sx of [-1, 1]) {
          const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, b.h * 0.88, 18), this.materials.tileWhite);
          tower.position.set(sx * (b.w / 2 - 0.5), b.h * 0.44, -b.d / 2 + 3.2);
          tower.castShadow = true;
          group.add(tower);

          for (let wy of [3.5, 6.2, 8.9]) {
            const cWin = new THREE.Mesh(new THREE.CylinderGeometry(3.32, 3.32, 1.0, 18), this.materials.window);
            cWin.position.set(sx * (b.w / 2 - 0.5), wy, -b.d / 2 + 3.2);
            group.add(cWin);
          }
        }

        // 大跨度雙斜坡人字屋頂（南北兩坡紅瓦、兩側山牆三角形採光窗；沒有光電板，老師 2026-12-19 指正）
        const roofH = 4.6;
        const roofGroup = new THREE.Group();
        roofGroup.position.set(0, b.h + 0.5, 0);

        const gableShape = new THREE.Shape();
        gableShape.moveTo(-b.d / 2, 0);
        gableShape.lineTo(0, roofH);
        gableShape.lineTo(b.d / 2, 0);
        gableShape.closePath();
        const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: b.w * 0.96, bevelEnabled: false });
        gableGeo.rotateY(Math.PI / 2);
        gableGeo.translate(-b.w * 0.48, 0, 0);
        const gableMesh = new THREE.Mesh(gableGeo, this.materials.washStoneLight);
        gableMesh.castShadow = true;
        roofGroup.add(gableMesh);

        // 山牆三角形採光窗
        for (let sx of [-1, 1]) {
          const triWin = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.0, 3), this.materials.window);
          triWin.rotation.z = sx * 0;
          triWin.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
          triWin.position.set(sx * (b.w * 0.485), 1.8, 0);
          roofGroup.add(triWin);
        }

        // 南北兩坡皆為紅瓦屋頂
        const slopeLen = Math.hypot(b.d / 2, roofH);
        const slopeAngle = Math.atan2(roofH, b.d / 2);

        const northSlope = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.8, 0.28, slopeLen + 0.6), this.materials.roofRed);
        northSlope.position.set(0, roofH / 2 + 0.1, -b.d / 4);
        northSlope.rotation.x = -slopeAngle;
        roofGroup.add(northSlope);

        const southSlope = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.8, 0.28, slopeLen + 0.6), this.materials.roofRed);
        southSlope.position.set(0, roofH / 2 + 0.1, b.d / 4);
        southSlope.rotation.x = slopeAngle;
        roofGroup.add(southSlope);

        group.add(roofGroup);
      } else if (b.id === "science") {
        // 🏛️ 科學館（IMG_3741 右側 / IMG_3743 左側）：灰白牆＋2F 招牌大型紅磚半圓拱窗立面＋頂樓白色弧形觀星平台
        const brickFront = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.25, b.h * 0.45, b.d + 0.25), this.materials.redBrick);
        brickFront.position.y = b.h * 0.48;
        group.add(brickFront);

        // 前後立面三個招牌白色半圓拱窗
        for (let side of [-1, 1]) {
          for (let ax of [-b.w * 0.246, 0, b.w * 0.246]) {
            const archWin = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.22, 16, 1, false, 0, Math.PI), this.materials.wallWhite);
            archWin.rotation.x = Math.PI / 2;
            archWin.rotation.z = Math.PI / 2;
            archWin.position.set(ax, b.h * 0.52, side * (b.d / 2 + 0.12));
            group.add(archWin);

            const archGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.26, 16, 1, false, 0, Math.PI), this.materials.window);
            archGlass.rotation.x = Math.PI / 2;
            archGlass.rotation.z = Math.PI / 2;
            archGlass.position.set(ax, b.h * 0.52, side * (b.d / 2 + 0.14));
            group.add(archGlass);
          }
        }
        this.addFacadeWindows(group, b.w, b.h, b.d, 2, { frontBack: true, leftRight: true, startFloor: 0, noWindow: (x) => x < -b.w / 2, noWindowUp: (f, x) => x < -b.w / 2 }); // 西側正面另外做
        addScienceEntrance(this, group, -b.w / 2, b.d);
        addScienceFront(this, group, -b.w / 2, b.d);

        // 頂樓白色弧形觀星平台（IMG_3741 右側頂部）
        const obsW = b.w * 0.78;
        const obsD = b.d * 0.72;
        const obsBox = new THREE.Mesh(new THREE.BoxGeometry(obsW, 2.4, obsD), this.materials.tileWhite);
        obsBox.position.set(0, b.h + 1.2, 0);
        obsBox.castShadow = true;
        group.add(obsBox);

        const obsRoof = new THREE.Mesh(
          new THREE.CylinderGeometry(b.w * 0.48, b.w * 0.48, obsD + 0.6, 18, 1, false, -Math.PI / 2, Math.PI),
          this.materials.washStoneLight
        );
        obsRoof.rotation.x = -Math.PI / 2;
        obsRoof.scale.set(1, 1, 3.92 / b.w); // 加寬後弧頂高度不變
        obsRoof.position.set(0, b.h + 2.4, 0);
        group.add(obsRoof);

        // 北側是道路，沒有石梯（老師 2026-12-19 指定）

        // 「科 學 館」透明去背大字直接放在頂樓觀星平台乾淨空白白牆處（完全不壓窗戶）
        const scCv = document.createElement('canvas');
        scCv.width = 512; scCv.height = 160;
        const scCtx = scCv.getContext('2d');
        scCtx.clearRect(0, 0, 512, 160);
        scCtx.font = '900 92px "LXGW WenKai TC", "Microsoft JhengHei", serif';
        scCtx.textAlign = 'center'; scCtx.textBaseline = 'middle';
        scCtx.lineWidth = 7; scCtx.strokeStyle = '#ffffff';
        scCtx.strokeText('科 學 館', 256, 84);
        scCtx.fillStyle = '#1e293b';
        scCtx.fillText('科 學 館', 256, 84);

        const scMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(scCv), transparent: true, alphaTest: 0.15 });
        const scY = b.h + 1.3;

        const scNorth = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.0), scMat);
        scNorth.position.set(0, scY, -obsD / 2 - 0.12);
        scNorth.rotation.y = Math.PI;
        group.add(scNorth);

        const scSouth = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.0), scMat);
        scSouth.position.set(0, scY, obsD / 2 + 0.12);
        group.add(scSouth);

        const scWest = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 2.0), scMat);
        scWest.position.set(-obsW / 2 - 0.12, scY, 0);
        scWest.rotation.y = -Math.PI / 2;
        group.add(scWest);
      } else if (b.id === "xiaoyou") {
        // 🏛️ 校友館（IMG_3749、2025-07 街景、2020 校園全景）：白磁磚立柱格子立面＋1~2F 紅磚窗台、北端圓筒樓梯塔、南端開放式樓梯
        const M = this.materials, zc = 1.75, L = 21.5; // 主樓中心與長度
        const bx = (x0, x1, y0, y1, z0, z1, mat, pick) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
          m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
          m.castShadow = true;
          if (pick) { m.userData = { ...b }; this.interactiveObjects.push(m); }
          group.add(m);
          return m;
        };
        // 東（操場）西（風雨操場）兩面：凸出 0.4 的白牆、立柱與橫帶，窗戶退在裡面
        const endW = 1.9, narrow = 1.25, wide = (L - endW * 2 - narrow * 2) / 5;
        const cuts = [zc - L / 2 + endW];
        for (const w of [narrow, wide, wide, wide, wide, wide, narrow]) cuts.push(cuts[cuts.length - 1] + w);
        for (const s of [-1, 1]) {
          const face = (d, y0, y1, z0, z1, mat) => bx(s > 0 ? b.w / 2 : -b.w / 2 - d, s > 0 ? b.w / 2 + d : -b.w / 2, y0, y1, z0, z1, mat);
          face(0.4, 0, b.h, zc - L / 2, cuts[0], M.xiaoyou);
          face(0.4, 0, b.h, cuts[7], zc + L / 2, M.xiaoyou);
          face(0.4, 12.9, b.h, cuts[0], cuts[7], M.xiaoyou);   // 頂部留白牆，掛樓名
          face(0.4, 8.9, 10, cuts[0], cuts[7], M.xiaoyou);     // 2、3 樓之間的白色橫帶
          for (let i = 1; i < 7; i++) face(0.5, 0, 12.9, cuts[i] - 0.2, cuts[i] + 0.2, M.xiaoyou); // 立柱
          for (let i = 0; i < 7; i++) {
            const z0 = cuts[i] + 0.2, z1 = cuts[i + 1] - 0.2, door = s < 0 && i === 3;
            [[0, 2], [4.6, 6.3], [10, 10.1]].forEach(([base, sill], f) => {
              const top = [4.6, 8.9, 12.9][f], fin = f < 2 ? M.redBrick : M.xiaoyou;
              if (f < 2 && !(door && f === 0)) face(0.2, base, sill, z0, z1, M.redBrick);   // 窗下紅磚
              if (f === 0 && !door) face(0.23, 0.35, 0.8, z0 + 0.15, z1 - 0.15, M.washStoneLight); // 地下室通風窗
              face(0.06, top - 0.75, top - 0.15, z0, z1, M.carGlass);                        // 高窗一排小氣窗
              face(0.3, top - 0.9, top - 0.75, z0, z1, fin);
              const n = i === 0 || i === 6 ? 1 : 3;
              for (let k = 1; k < n; k++) { const z = z0 + (z1 - z0) * k / n; face(0.28, top - 0.75, top - 0.1, z - 0.06, z + 0.06, fin); }
              if (door && f === 0) { face(0.1, 0.7, top - 0.95, z0, z1, M.carGlass); return; }
              // 東面多為白色百葉遮板，西面多為玻璃窗
              const shutter = i > 0 && i < 6 && (s > 0 ? (f === 2 || i % 2 === 0) : (f === 2 && (i === 2 || i === 3)));
              if (shutter) {
                face(0.14, sill, top - 0.9, z0, z1, M.wallWhite);
                for (let y = sill + 0.3; y < top - 1; y += 0.3) face(0.18, y, y + 0.05, z0, z1, M.washStoneLight);
              } else {
                const win = new THREE.Mesh(new THREE.BoxGeometry(0.12, top - sill - 1.2, z1 - z0 - 0.3), M.window);
                win.position.set(s * (b.w / 2 + 0.1), (sill + top - 0.9) / 2, (z0 + z1) / 2);
                group.add(win);
              }
            });
          }
        }

        // 北端：退縮的樓梯間＋帶灰色環帶的圓筒塔（塔頂高出主樓約一層，塔身直書樓名）
        const stairTop = b.h + 1.6, drumTop = b.h + 3.6, dx = 1.6, dz = -12.1, dr = 2.9;
        bx(-5.4, 2, 0, stairTop, -14.6, -8.9, M.tileWhite, true);
        for (const [y0, y1] of [[1, 5], [5.6, 10], [10.6, 15.2]]) bx(-5.45, 2, y0, y1, -14.65, -8.9, M.washStone);
        for (const y of [3.1, 7.8, 12.9]) {
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.7, 2), M.window);
          win.position.set(-5.5, y, -11.7);
          group.add(win);
        }
        const drum = (r, y0, y1, mat) => {
          const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, y1 - y0, 28), mat);
          m.position.set(dx, (y0 + y1) / 2, dz);
          m.castShadow = true;
          group.add(m);
          return m;
        };
        const tower = drum(dr, 0, drumTop, M.tileWhite);
        tower.userData = { ...b };
        this.interactiveObjects.push(tower);
        for (const [y0, y1] of [[1, 5], [5.6, 10], [10.6, 15.2]]) drum(dr + 0.05, y0, y1, M.washStone);
        bx(-4.4, 5, drumTop - 1.2, drumTop - 0.4, -12.6, -10.6, M.washStoneLight); // 塔頂外挑的水平版
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 4.4, 6), M.metal);
        mast.position.set(dx, drumTop + 2.2, dz);
        group.add(mast);

        // 南端：開放式樓梯，橘色天花板＋白色欄板，頂版外挑
        const southZ = zc + L / 2;
        bx(-1, -0.6, 0, b.h - 0.6, southZ, 15, M.tileWhite);
        for (const y of [4.6, 8.9, 13]) {
          bx(-4, 4, y - 0.3, y, southZ, 15, M.washStoneLight);
          bx(-3.9, 3.9, y - 0.42, y - 0.3, southZ, 14.9, M.gateOrange);
          bx(-4, 4, y, y + 1, 14.8, 15, M.wallWhite);
          for (const s of [-1, 1]) bx(s > 0 ? 3.8 : -4, s > 0 ? 4 : -3.8, y, y + 1, southZ, 15, M.wallWhite);
        }
        bx(-4.6, 4.6, b.h - 0.6, b.h - 0.2, southZ, 15.6, M.washStoneLight);
        bx(-4.5, 4.5, b.h - 0.75, b.h - 0.6, southZ, 15.5, M.gateOrange);

        // 正面頂部金色透明去背「校  友  館」大字（面向 -X 風雨操場，對齊實景照片）
        const xyCv = document.createElement('canvas');
        xyCv.width = 1280; xyCv.height = 240;
        const xyCtx = xyCv.getContext('2d');
        xyCtx.clearRect(0, 0, 1280, 240);
        xyCtx.font = '900 190px "LXGW WenKai TC", "Microsoft JhengHei", serif';
        xyCtx.textAlign = 'center';
        xyCtx.textBaseline = 'middle';
        xyCtx.lineWidth = 16;
        xyCtx.lineJoin = 'round';
        xyCtx.strokeStyle = '#5c4208';
        xyCtx.fillStyle = '#f2c230';
        ['校', '友', '館'].forEach((ch, idx) => {
          const cx = 180 + idx * 460;
          xyCtx.strokeText(ch, cx, 124);
          xyCtx.fillText(ch, cx, 124);
        });
        const xySignMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(xyCv), transparent: true, alphaTest: 0.15 });
        const goldTitle = new THREE.Mesh(new THREE.PlaneGeometry(14.4, 2.7), xySignMat);
        goldTitle.position.set(-b.w / 2 - 0.46, b.h - 1.65, zc);
        goldTitle.rotation.y = -Math.PI / 2;
        group.add(goldTitle);

        // 操場側同樣位置也掛「校友館」（實景為「羅東國民小學」，老師 2026-12-19 指定改放樓名）
        const trackTitle = goldTitle.clone();
        trackTitle.position.x = b.w / 2 + 0.46;
        trackTitle.rotation.y = Math.PI / 2;
        group.add(trackTitle);

        // 圓筒塔身朝清潭路大門方向的直書樓名（2025-07 街景）
        const tvCv = document.createElement('canvas');
        tvCv.width = 160; tvCv.height = 640;
        const tvCtx = tvCv.getContext('2d');
        tvCtx.font = '900 130px "LXGW WenKai TC", "Microsoft JhengHei", serif';
        tvCtx.textAlign = 'center';
        tvCtx.textBaseline = 'middle';
        tvCtx.lineWidth = 12;
        tvCtx.lineJoin = 'round';
        tvCtx.strokeStyle = '#5c4208';
        tvCtx.fillStyle = '#f2c230';
        ['校', '友', '館'].forEach((ch, i) => { tvCtx.strokeText(ch, 80, 110 + i * 210); tvCtx.fillText(ch, 80, 110 + i * 210); });
        const towerTitle = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 6.4),
          new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tvCv), transparent: true, alphaTest: 0.15 }));
        towerTitle.position.set(dx, 11.6, dz - dr - 0.2);
        towerTitle.rotation.y = Math.PI;
        group.add(towerTitle);

        // 正面（-X）突出入口彩繪雨庇＋石階
        const cx0 = -b.w / 2 - 3.4; // 雨庇前緣
        bx(cx0, -b.w / 2, 3.72, 4.95, zc - 4.3, zc + 4.3, M.tileWhite);
        bx(cx0 + 0.12, -b.w / 2, 3.5, 3.72, zc - 4.18, zc + 4.18, M.metal); // 底部深色收邊
        addAlumniCanopyMural(group, cx0, 4.335, zc, 8.6, 1.23);

        // 三面可上的石階，最下階鑲黃色警示邊
        for (let i = 0; i < 4; i++) {
          const out = 3.3 - i * 0.42, hw = 4.3 - i * 0.42;
          bx(-b.w / 2 - out, -b.w / 2, i * 0.18, (i + 1) * 0.18, zc - hw, zc + hw, M.washStone);
        }
        bx(-b.w / 2 - 3.33, -b.w / 2 - 3.18, 0.13, 0.195, zc - 4.32, zc + 4.32, M.playYellow);
        for (const s of [-1, 1]) bx(-b.w / 2 - 3.33, -b.w / 2, 0.13, 0.195, zc + s * 4.25 - 0.075, zc + s * 4.25 + 0.075, M.playYellow);

        // 前方三支升旗桿（IMG_3749 左前方；旁邊的校史鐘塔在 landmarks.js）
        for (let fi = 0; fi < 3; fi++) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 9.0, 8), this.materials.silverArt);
          pole.position.set(-b.w / 2 - 2.6, 4.5, -6.2 - fi * 1.4);
          group.add(pole);
          if (fi === 1) {
            const flag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 1.4), this.materials.playRed);
            flag.position.set(-b.w / 2 - 2.6, 8.2, -6.2 - fi * 1.4 + 0.75);
            group.add(flag);
          }
        }

        // 北側連通遮雨棚（實景圖 2/4）
        const northLinkRoof = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.9, 0.2, 5.2), this.materials.steelBrown);
        northLinkRoof.position.set(-1.5, 3.8, -b.d / 2 - 2.6);
        northLinkRoof.rotation.x = -0.12;
        northLinkRoof.castShadow = true;
        group.add(northLinkRoof);
        for (let sx of [-4.2, 1.6]) {
          const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.7, 8), this.materials.steelBrown);
          lp.position.set(sx, 1.85, -b.d / 2 - 4.4);
          group.add(lp);
        }

        // 屋頂滿鋪太陽能光電板陣列
        const solarGroup = new THREE.Group();
        solarGroup.position.set(0, b.h + 1.2, zc); // 架高的黑色光電棚，從地面看得到深色側緣
        const frame = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.94, 0.4, L * 0.94), this.materials.metal);
        solarGroup.add(frame);
        for (const px of [-4.8, 4.8]) for (const pz of [-9, -3, 3, 9]) bx(px - 0.08, px + 0.08, b.h, b.h + 1.1, zc + pz - 0.08, zc + pz + 0.08, M.metal);

        const panelCount = 7;
        const pLen = (L * 0.90) / panelCount;
        for (let pi = 0; pi < panelCount; pi++) {
          const pz = -L * 0.45 + (pi + 0.5) * pLen;
          const pv = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.88, 0.1, pLen * 0.88), this.materials.solarPanel);
          pv.position.set(0, 0.3, pz);
          pv.castShadow = true;
          solarGroup.add(pv);
        }
        group.add(solarGroup);
      } else if (b.id === "hanyu") {
        // 🏛️ 涵育樓（IMG_3729 / 3730）：白磁磚主體＋3 道深灰水平層間腰帶＋1F 紅磚基座＋側面 3 層突出紅磚陽台＋入口長拱遮雨棚＋羅東船仔頭石碑
        // 一樓川堂（IMG_3729 與街景）：只有中段挑空、前後貫通；兩邊為教室
        const gf = b.h / 4;
        const block = (w, d, x, z) => { // 白磁磚牆（柱）＋紅磚底
          const wall = new THREE.Mesh(new THREE.BoxGeometry(w, gf, d), this.materials.hanyu);
          wall.position.set(x, gf / 2, z);
          wall.castShadow = true;
          wall.userData = { ...b };
          group.add(wall);
          this.interactiveObjects.push(wall);
          const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 1.5, d + 0.16), this.materials.redBrick);
          base.position.set(x, 0.75, z);
          group.add(base);
          for (const y of [1.64, 1.8]) { // 磚底上方兩道紅線
            const stripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.06, d + 0.05), this.materials.frameRed);
            stripe.position.set(x, y, z);
            group.add(stripe);
          }
        };
        block(4.5, b.d, -8.75, 0);  // 石碑側房間
        block(7.3, b.d, 7.35, 0);   // 警衛室側教室
        for (const pz of [-5.5, 5.5]) block(0.8, 0.8, -1.6, pz);
        for (const side of [-1, 1]) {
          for (const [wx, ww] of [[-8.75, 2.1], [5.6, 2.6], [9, 2.6]]) {
            const win = new THREE.Mesh(new THREE.BoxGeometry(ww, gf * 0.42, 0.12), this.materials.window);
            win.position.set(wx, gf * 0.64, side * (b.d / 2 + 0.07));
            group.add(win);
          }
        }
        // 川堂平台（高 0.48）與前後石階；走路高度見 buildings.js 的 passage.ground
        const PLAT = 0.48;
        const deck = (w, h, d, mat, x, top, z) => {
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
          m.position.set(x, top - h / 2, z);
          m.castShadow = true;
          group.add(m);
        };
        deck(10.2, PLAT, 12.3, this.materials.slate, -1.4, PLAT, 0.15);      // 川堂內
        deck(17.4, PLAT, 2.1, this.materials.slate, 1.7, PLAT, -7.05);       // 雨棚下平台
        for (let i = 1; i <= 3; i++) { // 每階 12 公分，前緣加黃色止滑條
          const top = PLAT - i * 0.12, zf = -8.1 - i * 0.4 + 0.2, zb = 6.3 + i * 0.4 - 0.2;
          deck(17.4, top, 0.4, this.materials.washStone, 1.7, top, zf);
          deck(10.2, top, 0.4, this.materials.washStone, -1.4, top, zb);
          deck(17.4, 0.02, 0.06, this.materials.playYellow, 1.7, top + 0.015, zf - 0.16);
          deck(10.2, 0.02, 0.06, this.materials.playYellow, -1.4, top + 0.015, zb + 0.16);
        }
        // 川堂天花板：開口上方腰帶較薄，留出淨高
        deck(10.2, 0.45, b.d + 0.26, this.materials.stripeDark, -1.4, gf + 0.36, 0);

        // 3 道醒目的深灰水平層間腰帶
        for (let f = 1; f <= 3; f++) {
          // 2F 腰帶在川堂開口處斷開
          for (const [x1, x2] of f === 1 ? [[-b.w / 2 - 0.13, -6.5], [3.7, b.w / 2 + 0.13]] : [[-b.w / 2 - 0.13, b.w / 2 + 0.13]]) {
            const band = new THREE.Mesh(new THREE.BoxGeometry(x2 - x1, 0.72, b.d + 0.26), this.materials.stripeDark);
            band.position.set((x1 + x2) / 2, (b.h / 4) * f, 0);
            group.add(band);
          }
        }

        // 主樓端牆 3～4 樓（+X，面向警衛室與新大門）：金色直書樓名（2025-07 街景）
        const hyVertCv = document.createElement('canvas');
        hyVertCv.width = 220; hyVertCv.height = 640;
        const hyVCtx = hyVertCv.getContext('2d');
        hyVCtx.clearRect(0, 0, 220, 640);
        hyVCtx.font = '900 132px "LXGW WenKai TC", "Microsoft JhengHei", serif';
        hyVCtx.textAlign = 'center';
        hyVCtx.textBaseline = 'middle';
        hyVCtx.lineWidth = 10;
        hyVCtx.strokeStyle = '#6b4a12';
        ['涵', '育', '樓'].forEach((ch, idx) => {
          const cy = 125 + idx * 195;
          hyVCtx.strokeText(ch, 110, cy);
          hyVCtx.fillStyle = '#e0a92e';
          hyVCtx.fillText(ch, 110, cy);
        });
        const hyVertMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(hyVertCv), transparent: true, alphaTest: 0.15 });

        // 側棟只有 2 層，字掛在它上方的主樓端牆；往外 0.2 才不會被層間腰帶切到
        const hyEastSign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 6.4), hyVertMat);
        hyEastSign.position.set(b.w / 2 + 0.2, 12.5, 1.2);
        hyEastSign.rotation.y = Math.PI / 2;
        group.add(hyEastSign);

        // 朝中庭／新大門方向（+Z 長牆頂部橫書）
        const hyCv = document.createElement('canvas');
        hyCv.width = 512; hyCv.height = 180;
        const hyCtx = hyCv.getContext('2d');
        hyCtx.clearRect(0, 0, 512, 180);
        hyCtx.font = '900 108px "LXGW WenKai TC", "Microsoft JhengHei", serif';
        hyCtx.textAlign = 'center';
        hyCtx.textBaseline = 'middle';
        hyCtx.lineWidth = 8;
        hyCtx.strokeStyle = '#ffffff';
        hyCtx.strokeText('涵 育 樓', 256, 94);
        hyCtx.fillStyle = '#1f4e3d';
        hyCtx.fillText('涵 育 樓', 256, 94);
        const hySignMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(hyCv), transparent: true, alphaTest: 0.15 });
        const hyPlaque = new THREE.Mesh(new THREE.BoxGeometry(6.3, 2.5, 0.3), this.materials.wallWhite); // 遮住中央兩窗的牌面
        hyPlaque.position.set(0, b.h * 0.75 + 2.1, b.d / 2 + 0.3);
        hyPlaque.castShadow = true;
        group.add(hyPlaque);
        const hyFrontSign = new THREE.Mesh(new THREE.PlaneGeometry(6, 2.1), hySignMat);
        hyFrontSign.position.set(0, b.h * 0.75 + 2.1, b.d / 2 + 0.48);
        group.add(hyFrontSign);

        // 前後立面規則窗格
        this.addFacadeWindows(group, b.w, b.h, b.d, 4, { frontBack: true, leftRight: false, startFloor: 1 });

        // 東側 2 層紅磚側棟（2025-07 街景）：退在主樓端牆後側，頂端女兒牆約到主樓 3 樓地板
        const annexH = b.h / 2, annexTop = annexH + 0.8;
        const annex = new THREE.Mesh(new THREE.BoxGeometry(6.8, annexTop, 8.4), this.materials.redBrick);
        annex.position.set(b.w / 2 + 3.4, annexTop / 2, 1.2);
        annex.castShadow = true;
        annex.userData = { ...b };
        group.add(annex);
        this.interactiveObjects.push(annex);

        for (const [y, t] of [[b.h / 4, 0.4], [annexTop + 0.1, 0.25]]) { // 樓板深灰腰帶與女兒牆壓頂
          const slab = new THREE.Mesh(new THREE.BoxGeometry(7.1, t, 8.7), this.materials.stripeDark);
          slab.position.set(b.w / 2 + 3.4, y, 1.2);
          group.add(slab);
        }
        this.addFacadeWindows(group, 6.8, annexH, 8.4, 2, { offsetX: b.w / 2 + 3.4, offsetZ: 1.2, frontBack: true, leftRight: false });

        // 端牆靠清潭路的轉角是方正牆面，每層一扇窄窗（2025-07 街景，沒有圓柱樓梯塔）
        for (let f = 0; f < 4; f++) {
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.12, gf * 0.42, 1.2), this.materials.window);
          win.position.set(b.w / 2 + 0.07, gf * (f + (f ? 0.54 : 0.64)), -4.5);
          group.add(win);
        }

        // 側面 3 層突出紅磚陽台（朝西側端角，對齊 IMG_3729 右側）
        for (let f = 1; f <= 3; f++) {
          const balc = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.35, 2.4), this.materials.redBrick);
          balc.position.set(-b.w / 2 + 2.2, (b.h / 4) * f + 0.65, -b.d / 2 - 1.0);
          balc.castShadow = true;
          group.add(balc);
        }

        // 1F 清潭路側（-Z 正面）長排半透明拱形接送遮雨棚（IMG_3729 實景）
        const canopyLen = b.w * 0.82;
        const archCanopy = new THREE.Mesh( // 拱形透明棚面
          new THREE.CylinderGeometry(2.2, 2.2, canopyLen, 18, 1, true, 0, Math.PI),
          this.materials.canopyGlass
        );
        archCanopy.rotation.z = Math.PI / 2;
        archCanopy.scale.x = 0.42; // 圓柱自身 X 軸轉後朝上，壓成扁拱
        archCanopy.position.set(1.5, 3.6, -b.d / 2 - 2.4);
        group.add(archCanopy);
        const ribs = Math.round(canopyLen / 1.5);
        for (let i = 0; i <= ribs; i++) {
          const rib = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.045, 5, 14, Math.PI), this.materials.canopySteel);
          rib.rotation.y = Math.PI / 2;
          rib.scale.y = 0.42;
          rib.position.set(1.5 - canopyLen / 2 + i * canopyLen / ribs, 3.6, -b.d / 2 - 2.4);
          group.add(rib);
        }
        for (const z of [-2.2, 2.2]) {
          const beam = new THREE.Mesh(new THREE.BoxGeometry(canopyLen, 0.1, 0.1), this.materials.canopySteel);
          beam.position.set(1.5, 3.6, -b.d / 2 - 2.4 + z);
          group.add(beam);
        }
        this.addHanyuFrontDetails(group, b);

        // 雨棚正下方石磚步道
        const canopyFloor = new THREE.Mesh(new THREE.PlaneGeometry(canopyLen, 4.4), this.materials.pave);
        canopyFloor.rotation.x = -Math.PI / 2;
        canopyFloor.position.set(1.5, 0.085, -b.d / 2 - 2.4);
        canopyFloor.receiveShadow = true;
        group.add(canopyFloor);

        // 雨棚正前方同大小之「白兔汽車接送區」獨立群組（userData.id = 'gate_rabbit'，點選即可亮起發光！）
        const rabbitMeta = BUILDINGS.find(item => item.id === 'gate_rabbit') || { id: 'gate_rabbit', name: '白兔汽車接送區' };
        const dropOffGroup = new THREE.Group();
        dropOffGroup.userData = { id: 'gate_rabbit', name: rabbitMeta.name };

        const dropOffLane = new THREE.Mesh(new THREE.BoxGeometry(canopyLen, 0.14, 4.4), this.materials.parkingPave);
        dropOffLane.position.set(1.5, 0.07, -b.d / 2 - 6.8);
        dropOffLane.receiveShadow = true;
        dropOffLane.userData = { ...rabbitMeta };
        dropOffGroup.add(dropOffLane);
        this.interactiveObjects.push(dropOffLane);

        // 汽車接送區前後白色邊線
        for (let oz of [-2.05, 2.05]) {
          const line = new THREE.Mesh(new THREE.PlaneGeometry(canopyLen - 0.4, 0.16), this.materials.lineWhite);
          line.rotation.x = -Math.PI / 2;
          line.position.set(1.5, 0.15, -b.d / 2 - 6.8 + oz);
          dropOffGroup.add(line);
        }
        group.add(dropOffGroup);

        for (let cx = -canopyLen / 2; cx <= canopyLen / 2; cx += 4.5) {
          const cPost = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.7, 8), this.materials.canopySteel);
          cPost.position.set(cx + 1.5, 1.85, -b.d / 2 - 4.2);
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.24, 0.5), this.materials.washStone);
          foot.position.set(cx + 1.5, 0.2, -b.d / 2 - 4.2);
          group.add(foot);
          group.add(cPost);
        }

        // 入口側卵石花台＋「阿束社 船仔頭」大石碑（右行直書阿束社、左行直書船仔頭，朱紅字樣對齊實景照片）
        const planter = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.75, 12), this.materials.washStone);
        planter.position.set(-b.w / 2 + 1.2, 0.38, -b.d / 2 - 3.4);
        group.add(planter);
        const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 1), this.materials.stripeDark);
        stone.scale.set(0.9, 1.3, 0.7);
        stone.position.set(-b.w / 2 + 1.2, 1.35, -b.d / 2 - 3.4);
        stone.castShadow = true;
        group.add(stone);

        // 石碑正面朱紅刻字「阿束社／船仔頭」（透明去背）
        const stCv = document.createElement('canvas');
        stCv.width = 256; stCv.height = 320;
        const stCtx = stCv.getContext('2d');
        stCtx.clearRect(0, 0, 256, 320);
        stCtx.font = '900 66px "LXGW WenKai TC", "Microsoft JhengHei", serif';
        stCtx.textAlign = 'center';
        stCtx.textBaseline = 'middle';
        stCtx.lineWidth = 4;
        stCtx.strokeStyle = '#3b0a0a';
        stCtx.fillStyle = '#dc2626';
        ['阿', '束', '社'].forEach((ch, i) => {
          stCtx.strokeText(ch, 168, 72 + i * 86);
          stCtx.fillText(ch, 168, 72 + i * 86);
        });
        ['船', '仔', '頭'].forEach((ch, i) => {
          stCtx.strokeText(ch, 88, 96 + i * 86);
          stCtx.fillText(ch, 88, 96 + i * 86);
        });
        const stMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(stCv), transparent: true, alphaTest: 0.15 });
        const stLabel = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.75), stMat);
        stLabel.position.set(-b.w / 2 + 1.2, 1.45, -b.d / 2 - 4.22);
        stLabel.rotation.y = Math.PI; // 朝向清潭路 (-Z) 正向可讀
        group.add(stLabel);

        // 整片弧形屋頂：沿長邊隆起、與屋頂同大，太陽能板順著弧面鋪（IMG_3729；老師 2026-12-19 指定）
        const span = b.w + 0.7, depthZ = b.d + 0.7, rise = 2.6;
        const R = (span * span / 4 + rise * rise) / (2 * rise), maxA = Math.asin(span / 2 / R);
        const roofCenterGroup = new THREE.Group();
        roofCenterGroup.position.set(0, b.h + 0.5 + rise - R, 0); // 原點在圓心
        // 弧形板：半徑 r0～r1、角度 a0～a1（0 為正上方）、沿 Z 的範圍 z0～z1；r0 為 null 時填滿到弦
        const arcSlab = (r0, r1, a0, a1, z0, z1, mat) => {
          const arc = (r, from, to) => Array.from({ length: 25 }, (_, k) => {
            const a = from + (to - from) * k / 24;
            return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r);
          });
          const pts = r0 === null ? arc(r1, a0, a1) : [...arc(r1, a0, a1), ...arc(r0, a1, a0)];
          const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: z1 - z0, bevelEnabled: false });
          geo.translate(0, 0, z0);
          const m = new THREE.Mesh(geo, mat);
          m.castShadow = true;
          m.receiveShadow = true;
          roofCenterGroup.add(m);
        };
        arcSlab(null, R, -maxA, maxA, -depthZ / 2, depthZ / 2, this.materials.washStoneLight);
        const cols = 5, use = maxA * 0.88, gapA = 0.012;
        for (let c = 0; c < cols; c++) {
          const a0 = -use + 2 * use * c / cols + gapA / 2, a1 = -use + 2 * use * (c + 1) / cols - gapA / 2;
          for (const side of [-1, 1]) arcSlab(R + 0.06, R + 0.2, a0, a1, side < 0 ? -depthZ / 2 + 0.7 : 0.15, side < 0 ? -0.15 : depthZ / 2 - 0.7, this.materials.solarPanel);
        }
        group.add(roofCenterGroup);
      } else if (b.id === "yingxi" || b.id === "bailing") {
        // 迎曦樓、百齡樓已於上方完成建置（百齡樓屋頂沒有小屋，IMG_3750）
      } else {
        // 警衛室等其他小型建築
        const hut = new THREE.Mesh(new THREE.BoxGeometry(Math.min(7, b.w * 0.4), 1.0, Math.min(6, b.d * 0.4)), this.materials.wallWhite);
        hut.position.set(0, b.h + 0.6, 0);
        hut.castShadow = true;
        group.add(hut);
      }

      this.scene.add(group);
    });

    // 依空照圖與實景建立棟際遮雨走廊連通系統
    this.buildCoveredWalkways();
  }

  // --- 涵育樓清潭路側細節（依實景照）：窗下灰牆、冷氣室外機、石椅、石墩與通風井 ---
  addHanyuFrontDetails(group, b) {
    const M = this.materials, front = -b.d / 2, fh = b.h / 4, pitch = b.w * 0.86 / 6;
    const box = (w, h, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      group.add(m);
      return m;
    };
    for (let f = 1; f <= 3; f++) for (let c = 1; c < 6; c++) { // 最西側一格為紅磚陽台，略過
      const x = (c - 2.5) * pitch;
      box(2.5, 0.58, 0.1, M.washStone, x, fh * f + 0.7, front - 0.04);
      if ((c + f) % 2 === 0 || f === 3 && c !== 3) continue;
      for (const dx of [-0.55, 0.55]) {
        box(0.92, 0.66, 0.4, M.wallWhite, x + dx, fh * f + 0.78, front - 0.36);
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 14), M.washStone);
        fan.rotation.x = Math.PI / 2;
        fan.position.set(x + dx - 0.12, fh * f + 0.78, front - 0.57);
        group.add(fan);
      }
    }
    for (const x of [-4.9, 0, 6.4]) { // 石椅（讓出川堂走道）
      box(1.6, 0.16, 0.55, M.washStoneLight, x, 1.02, front - 1.1);
      for (const s of [-0.6, 0.6]) box(0.24, 0.46, 0.5, M.washStoneLight, x + s, 0.71, front - 1.1);
    }
    for (const x of [-1.6, 8.6]) box(1, 0.75, 0.8, M.washStone, x, 0.85, front - 1.1); // 石墩
    for (const x of [-6.2, 4.4]) { // 地下室通風井：綠色玻璃箱＋斜頂百葉
      box(1.1, 0.4, 1.1, M.washStone, x, 0.68, front - 1.2);
      box(1, 1.5, 1, M.ventGlass, x, 1.6, front - 1.2);
      for (const y of [1.15, 1.6, 2.05]) box(1.05, 0.05, 1.05, M.canopySteel, x, y, front - 1.2);
      box(1.1, 0.08, 1.2, M.canopySteel, x, 2.52, front - 1.2).rotation.z = 0.35;
    }
  }

  // --- 校舍棟際遮雨走廊系統（迎曦↔涵育、迎曦↔百齡、校友館↔體育館） ---
  buildCoveredWalkways() {
    const paveMat = this.materials.pave;

    const corridors = [
      // 1. 涵育樓 ↔ 迎曦樓（兩端實接涵育樓南牆 (-33.5,-63.5) 與迎曦樓北牆 (-46.0,-45.9)，零縫隙連通）
      [
        { x: -34.27, z: -62.42 },
        { x: -46.0, z: -45.9 }
      ],
      // 2. 迎曦樓 ↔ 百齡樓（南北向直通廊，隨迎曦樓位置對齊）
      [
        { x: -54.2, z: -20.2 },
        { x: -52.6, z: 8.5 }
      ],
      // 3. 百齡樓 ↔ 體育館（樹人館）（橫向直線直通遮雨通道）
      [
        { x: -19.6, z: 43.5 },
        { x: -5.5, z: 58 }
      ],
      // 4. 校友館 ↔ 體育館（樹人館）南北向主通廊（筆直純直線通道，去除多餘彎折與轉向）
      [
        { x: 13, z: 10 },
        { x: 13, z: 58 }
      ]
    ];

    // 5. 迎曦樓川堂中庭側，沿東牆外的酒紅鋼柱走廊
    const steel = [{ x: -41.9, z: -20.4 }, { x: -35.7, z: -42.5 }];
    corridors.push(steel);

    corridors.forEach(path => {
      const roofMat = path === steel ? this.materials.roofWaveGreen : this.materials.roofWaveBeige;
      const pillarMat = path === steel ? this.materials.steelBrown : this.materials.metal;
      // 1. 各節段走廊本體
      for (let i = 0; i < path.length - 1; i++) {
        const p1 = path[i];
        const p2 = path[i + 1];
        const dx = p2.x - p1.x;
        const dz = p2.z - p1.z;
        const len = Math.hypot(dx, dz);
        const angle = Math.atan2(dx, dz);
        const mx = (p1.x + p2.x) / 2;
        const mz = (p1.z + p2.z) / 2;
        const w = 2.8;

        // 地坪水泥步道（微抬升 0.08m，防止地面 z-fighting）
        const pathGeo = new THREE.BoxGeometry(w, 0.15, len);
        const pathMesh = new THREE.Mesh(pathGeo, paveMat);
        pathMesh.position.set(mx, 0.08, mz);
        pathMesh.rotation.y = angle;
        pathMesh.receiveShadow = true;
        this.scene.add(pathMesh);

        // 遮雨棚頂（高雅淺暖米色波浪頂棚，微弧拱頂增加立體層次）
        const roofGeo = new THREE.BoxGeometry(w + 0.35, 0.22, len + 0.15);
        const roofMesh = new THREE.Mesh(roofGeo, roofMat);
        roofMesh.position.set(mx, 3.25, mz);
        roofMesh.rotation.y = angle;
        roofMesh.castShadow = true;
        this.scene.add(roofMesh);

        // 棚頂中央高光脊樑
        const ridgeGeo = new THREE.BoxGeometry(0.3, 0.1, len + 0.15);
        const ridge = new THREE.Mesh(ridgeGeo, pillarMat);
        ridge.position.set(mx, 3.38, mz);
        ridge.rotation.y = angle;
        this.scene.add(ridge);

        // 金屬結構支撐縱樑（設置於頂棚下方兩側）
        const edgeGeo = new THREE.BoxGeometry(w + 0.1, 0.08, len + 0.1);
        const edgeMesh = new THREE.Mesh(edgeGeo, pillarMat);
        edgeMesh.position.set(mx, 3.12, mz);
        edgeMesh.rotation.y = angle;
        this.scene.add(edgeMesh);

        // 兩側金屬圓柱（間距約 3.5~4 米一根）
        const pillarCount = Math.max(2, Math.floor(len / 3.8));
        for (let k = 0; k <= pillarCount; k++) {
          const t = k / pillarCount;
          const px = p1.x + dx * t;
          const pz = p1.z + dz * t;
          for (let side of [-w / 2 + 0.2, w / 2 - 0.2]) {
            const pillar = new THREE.Mesh(
              new THREE.CylinderGeometry(0.09, 0.09, 3.15, 12),
              pillarMat
            );
            const sx = px + Math.cos(angle) * side;
            const sz = pz - Math.sin(angle) * side;
            pillar.position.set(sx, 1.58, sz);
            pillar.castShadow = true;
            this.scene.add(pillar);
          }
        }
      }

      // 2. 轉角節點平滑覆蓋（防止折角處留有縫隙）
      for (let i = 1; i < path.length - 1; i++) {
        const pt = path[i];
        const cornerRoof = new THREE.Mesh(
          new THREE.CylinderGeometry(1.65, 1.65, 0.24, 16),
          roofMat
        );
        cornerRoof.position.set(pt.x, 3.26, pt.z);
        cornerRoof.castShadow = true;
        this.scene.add(cornerRoof);

        const cornerFloor = new THREE.Mesh(
          new THREE.CylinderGeometry(1.5, 1.5, 0.16, 16),
          paveMat
        );
        cornerFloor.position.set(pt.x, 0.08, pt.z);
        cornerFloor.receiveShadow = true;
        this.scene.add(cornerFloor);
      }
    });
  }

  // --- 開放式風雨操場（挑高鋼構柱列、無封閉牆面，內設標準多功能球場） ---
  buildWindRainCourt(group, b) {
    // 1. 多功能球場基座（外緣綠色、中央湛藍壓克力地坪）
    const courtOuterGeo = new THREE.PlaneGeometry(b.w, b.d);
    const courtOuter = new THREE.Mesh(courtOuterGeo, this.materials.courtInner);
    courtOuter.rotation.x = -Math.PI / 2;
    courtOuter.position.y = 0.08;
    courtOuter.receiveShadow = true;
    courtOuter.userData = { ...b };
    group.add(courtOuter);
    this.interactiveObjects.push(courtOuter);

    // 內圈湛藍球場面 + 並排 2 座南北向全場籃球場（每座南北兩端皆設磚橘紅色禁區與對齊籃球架，共 4 座籃球架，對齊 IMG_3748 實景）
    const cw = b.w * 0.90;
    const cd = b.d * 0.86;
    const courtInnerGeo = new THREE.PlaneGeometry(cw, cd);
    const courtInner = new THREE.Mesh(courtInnerGeo, this.materials.track);
    courtInner.rotation.x = -Math.PI / 2;
    courtInner.position.y = 0.085;
    courtInner.receiveShadow = true;
    group.add(courtInner);

    // 白色籃網：上寬下窄的圓筒，貼上去背菱形網紋（4 座籃球架共用）
    const netCv = document.createElement('canvas');
    netCv.width = 512; netCv.height = 256;
    const netCtx = netCv.getContext('2d');
    netCtx.strokeStyle = '#ffffff';
    netCtx.lineWidth = 11;
    for (let nx = -256; nx <= 512; nx += 64) {
      netCtx.beginPath();
      netCtx.moveTo(nx, 0); netCtx.lineTo(nx + 256, 256);
      netCtx.moveTo(nx + 256, 0); netCtx.lineTo(nx, 256);
      netCtx.stroke();
    }
    netCtx.fillStyle = '#ffffff';
    netCtx.fillRect(0, 0, 512, 8);
    const netMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(netCv), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
    const netGeo = new THREE.CylinderGeometry(0.27, 0.16, 0.48, 20, 1, true);

    // 2 座並排南北向籃球場（左場 cx = -cw*0.25、右場 cx = +cw*0.25）
    const courtW = cw * 0.44;
    const courtD = cd * 0.92;
    const halfW = courtW / 2;
    const halfD = courtD / 2;

    [-cw * 0.25, cw * 0.25].forEach(cx => {
      // 單座球場外圍白線
      const borderPts = [
        new THREE.Vector3(cx - halfW, 0.095, -halfD),
        new THREE.Vector3(cx + halfW, 0.095, -halfD),
        new THREE.Vector3(cx + halfW, 0.095, halfD),
        new THREE.Vector3(cx - halfW, 0.095, halfD),
        new THREE.Vector3(cx - halfW, 0.095, -halfD)
      ];
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(borderPts), this.materials.lineWhite));

      // 半場中線與跳球圓圈
      group.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(cx - halfW, 0.095, 0),
          new THREE.Vector3(cx + halfW, 0.095, 0)
        ]),
        this.materials.lineWhite
      ));
      const midCircle = [];
      for (let a = 0; a <= Math.PI * 2; a += Math.PI / 16) {
        midCircle.push(new THREE.Vector3(cx + Math.cos(a) * 1.5, 0.095, Math.sin(a) * 1.5));
      }
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(midCircle), this.materials.lineWhite));

      // 南北兩端（sz = -1 北端、+1 南端）：磚橘紅禁區、罰球圈與精準面向場內的立體籃球架
      for (let sz of [-1, 1]) {
        const keyDepth = 4.2;
        const keyWidth = 3.6;

        // 磚橘紅色油漆禁區
        const paintKey = new THREE.Mesh(new THREE.PlaneGeometry(keyWidth, keyDepth), this.materials.courtPaintRed);
        paintKey.rotation.x = -Math.PI / 2;
        paintKey.position.set(cx, 0.09, sz * (halfD - keyDepth / 2));
        paintKey.receiveShadow = true;
        group.add(paintKey);

        // 禁區白框線
        const keyPts = [
          new THREE.Vector3(cx - keyWidth / 2, 0.096, sz * halfD),
          new THREE.Vector3(cx - keyWidth / 2, 0.096, sz * (halfD - keyDepth)),
          new THREE.Vector3(cx + keyWidth / 2, 0.096, sz * (halfD - keyDepth)),
          new THREE.Vector3(cx + keyWidth / 2, 0.096, sz * halfD)
        ];
        group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(keyPts), this.materials.lineWhite));

        // 罰球半圓
        const ftPts = [];
        for (let a = 0; a <= Math.PI; a += Math.PI / 12) {
          ftPts.push(new THREE.Vector3(
            cx + Math.cos(a) * 1.4,
            0.096,
            sz * (halfD - keyDepth) - sz * Math.sin(a) * 1.4
          ));
        }
        group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ftPts), this.materials.lineWhite));

        // 🏀 3D 立體籃球架（緊貼底線外側、筆直立柱＋前伸懸臂＋籃板與橘框精準連貫面向場中央）
        const hoopGroup = new THREE.Group();
        hoopGroup.position.set(cx, 0, sz * (halfD + 0.65));
        hoopGroup.rotation.y = sz === 1 ? Math.PI : 0; // +Z 永遠指向球場中央

        const baseMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.6, 0.9), this.materials.metal);
        baseMesh.position.set(0, 0.3, -0.35);
        hoopGroup.add(baseMesh);

        const vPost = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.25, 0.16), this.materials.metal);
        vPost.position.set(0, 1.65, -0.25);
        hoopGroup.add(vPost);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.95), this.materials.metal);
        arm.position.set(0, 3.1, 0.22);
        hoopGroup.add(arm);

        const board = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.1, 0.08), this.materials.wallWhite);
        board.position.set(0, 3.1, 0.72);
        hoopGroup.add(board);

        const innerBox = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.09), this.materials.roofRed);
        innerBox.position.set(0, 2.98, 0.73);
        hoopGroup.add(innerBox);

        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 16), this.materials.bailing_kindergarten);
        rim.rotation.x = Math.PI / 2;
        rim.position.set(0, 2.78, 1.02);
        hoopGroup.add(rim);
        const net = new THREE.Mesh(netGeo, netMat);
        net.position.copy(rim.position);
        net.position.y -= 0.25;
        hoopGroup.add(net);

        group.add(hoopGroup);
      }
    });

    // 3. 開放式褐紅 H 型鋼構斜柱列（柱底包覆綠／藍防撞軟墊，IMG_3748 實景）
    const pillarH = 7.6;
    const bayCount = 5;
    const bayWidth = b.w / bayCount;
    const ridgeH = 10.8;

    for (let i = 0; i <= bayCount; i++) {
      const px = -b.w / 2 + i * bayWidth;
      for (let side of [-1, 1]) {
        const pz = side * (b.d / 2 - 0.5);
        // 褐紅色微斜 H 型鋼柱
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, pillarH, 0.52), this.materials.steelBrown);
        pillar.position.set(px, pillarH / 2, pz);
        pillar.rotation.x = -side * 0.08;
        pillar.castShadow = true;
        group.add(pillar);

        // 柱底綠／藍色安全防撞軟墊（南側綠、北側藍，對應 IMG_3748）
        const padMat = side < 0 ? this.materials.padGreen : this.materials.padBlue;
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.48, 2.2, 12), padMat);
        pad.position.set(px, 1.1, pz + side * 0.15);
        group.add(pad);
      }

      // 人字形大跨度褐紅鋼構斜樑桁架
      const halfSpan = b.d / 2;
      const rise = ridgeH - pillarH;
      const rafterLen = Math.hypot(halfSpan, rise);
      const rafterAng = Math.atan2(rise, halfSpan);
      for (let side of [-1, 1]) {
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, rafterLen), this.materials.steelBrown);
        rafter.position.set(px, pillarH + rise / 2, side * (halfSpan / 2));
        rafter.rotation.x = side * rafterAng;
        rafter.castShadow = true;
        group.add(rafter);
      }
    }

    // 4. 人字形大跨度深綠浪板雙斜坡屋頂＋頂部太陽能光電板陣列（IMG_3748）
    const roofRise = ridgeH - pillarH;
    const slopeLen = Math.hypot(b.d / 2 + 1.0, roofRise);
    const slopeAng = Math.atan2(roofRise, b.d / 2);

    for (let side of [-1, 1]) {
      const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.4, 0.24, slopeLen), this.materials.roofGreen);
      roofPanel.position.set(0, pillarH + roofRise / 2 + 0.35, side * (b.d / 4 + 0.2));
      roofPanel.rotation.x = side * slopeAng;
      roofPanel.castShadow = true;
      group.add(roofPanel);

      // 屋頂上方鋪設太陽能光電板陣列
      const pvSlab = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.92, 0.12, slopeLen * 0.78), this.materials.solarPanel);
      pvSlab.position.set(0, pillarH + roofRise / 2 + 0.58, side * (b.d / 4 + 0.1));
      pvSlab.rotation.x = side * slopeAng;
      pvSlab.castShadow = true;
      group.add(pvSlab);
    }

    // 6. 點選判定包覆盒
    const courtTotalH = ridgeH + 1.5;
    const hitBoxGeo = new THREE.BoxGeometry(b.w, courtTotalH, b.d);
    const hitBox = new THREE.Mesh(hitBoxGeo, new THREE.MeshBasicMaterial({ visible: false }));
    hitBox.position.y = courtTotalH / 2;
    hitBox.userData = { ...b };
    group.add(hitBox);
    this.interactiveObjects.push(hitBox);
  }

  // --- 周邊道路與路名牌 ---
  // 路名與相接關係依 OpenStreetMap 與學校防災地圖（assets/羅小防災地圖.jpg）核對；
  // 線形配合本模型的圍牆位置外推，不是實測座標。
  buildRoads() {
    const ROADS = [
      { // 清潭路：繞校園西、北兩側，再往東
        name: '清潭路', width: 11, smooth: true,
        pts: [[-84, 96], [-88, 70], [-92, 39], [-96, 7], [-93, -26], [-88, -46], [-81, -60], [-64, -80], [-46, -93],
          [-25, -99], [4, -86], [22, -74], [44, -50], [66, -28], [92, -22], [150, -24]],
        signs: [[-103, 22], [-58, -97], [52, -54]]
      },
      { name: '南昌街', width: 13, pts: [[-160, 96], [160, 96]], signs: [[28, 106]] },     // 南側
      { name: '南昌街', width: 11, pts: [[93, -22], [97, 96]], signs: [[106, 42]] },       // 東側（操場外）
      { name: '民族路', width: 10, pts: [[-89, -44], [-190, -76]], signs: [[-128, -67]] }, // 正對舊大門
      { name: '開羅街', width: 10, pts: [[21, -75], [55, -80], [150, -94]], signs: [[78, -93]] }, // 新大門往東北
      { name: '博愛路', width: 9, pts: [[-33, 96], [-10, 210]], signs: [[-16, 128]] }      // 南昌街往南
    ];

    for (const road of ROADS) {
      let line = road.pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
      const curve = road.smooth
        ? new THREE.CatmullRomCurve3(line, false, 'centripetal')
        : line.slice(1).reduce((path, v, i) => { path.add(new THREE.LineCurve3(line[i], v)); return path; }, new THREE.CurvePath());
      const length = curve.getLength();
      if (road.smooth) line = curve.getSpacedPoints(90);
      this.addRibbon(line, road.width, 0.03, this.materials.road);

      // 中央黃虛線（路口前後留空）
      for (let d = 9; d < length - 9; d += 7) {
        this.addRibbon([curve.getPointAt(d / length), curve.getPointAt((d + 3) / length)], 0.35, 0.055, this.materials.playYellow);
      }
      road.signs.forEach(([x, z]) => this.addRoadSign(road.name, x, z));
    }
  }

  // --- 涵育樓前圓弧接送車道：由清潭路彎進雨棚前停靠，再彎出接回清潭路 ---
  // 座標以涵育樓為準（+X 朝警衛室、-Z 朝清潭路）；靠右行駛，所以由石碑側進、警衛室側出
  buildDropOffLoop() {
    const M = this.materials, b = BUILDINGS.find(q => q.id === 'hanyu');
    const c = Math.cos(b.rotationY), sn = Math.sin(b.rotationY);
    const world = (x, z, y = 0) => new THREE.Vector3(b.x + x * c + z * sn, y, b.z - x * sn + z * c);
    const curve = new THREE.CatmullRomCurve3(
      [[-16.5, -24.2], [-8, -19.3], [2, -17.6], [12, -20], [20.5, -25.4], [26, -30.4]].map(([x, z]) => new THREE.Vector3(x, 0, z)),
      false, 'centripetal');
    const N = 48;
    // 中心線往側邊偏移 k 個半寬（k = 1 為校園側，-1 為馬路側）；兩端開口略為加寬
    const at = (t, k, extra = 0) => {
      const q = curve.getPointAt(t), d = curve.getTangentAt(t);
      const flare = Math.max(0, 1 - Math.min(t, 1 - t) / 0.16);
      const off = k * (2.6 + 1.5 * flare * flare) + extra;
      return [q.x - d.z * off, q.z + d.x * off];
    };
    const edge = (k, extra = 0, a = 0, z = 1) => Array.from({ length: N + 1 }, (_, i) => at(a + (z - a) * i / N, k, extra));
    const area = (pts, mat, y) => {
      const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => { const w = world(x, z); return new THREE.Vector2(w.x, -w.z); }))), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      m.receiveShadow = true;
      this.scene.add(m);
    };
    const strip = (pts, width, y, mat) => this.addRibbon(pts.map(([x, z]) => world(x, z)), width, y, mat);

    // 雨棚前接送格與弧形車道之間鋪滿，不留草縫
    const inner = edge(1, -0.2).filter(([x]) => x >= -7.5 && x <= 10.5);
    area([[-7.5, -14.8], ...inner, [10.5, -14.8]], M.parkingPave, 0.075);
    area([...edge(-1), ...edge(1).reverse()], M.road, 0.085);

    // 白邊線（開口處不畫）與馬路側路緣石
    strip(edge(-1, 0.3, 0.17, 0.83), 0.16, 0.1, M.lineWhite);
    const innerLine = edge(1, -0.3, 0.17, 0.83); // 接送格前留空，車子才靠得進去
    for (const part of [innerLine.filter(([x]) => x <= -7.5), innerLine.filter(([x]) => x >= 10.5)]) {
      if (part.length > 1) strip(part, 0.16, 0.1, M.lineWhite);
    }
    const curb = edge(-1, -0.15, 0.17, 0.83);
    for (let i = 0; i < N; i++) {
      const [p, q] = [world(...curb[i]), world(...curb[i + 1])];
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, p.distanceTo(q) + 0.04), M.washStone);
      m.position.set((p.x + q.x) / 2, 0.13, (p.z + q.z) / 2);
      m.rotation.y = Math.atan2(q.x - p.x, q.z - p.z);
      m.receiveShadow = true;
      this.scene.add(m);
    }

    // 行車方向箭頭
    for (const t of [0.2, 0.52, 0.84]) {
      const q = curve.getPointAt(t), d = curve.getTangentAt(t);
      const pt = (f, r) => [q.x + d.x * f - d.z * r, q.z + d.z * f + d.x * r];
      area([pt(-1.5, 0.18), pt(0.3, 0.18), pt(0.3, 0.65), pt(1.6, 0), pt(0.3, -0.65), pt(0.3, -0.18), pt(-1.5, -0.18)], M.lineWhite, 0.105);
    }

    // 兩台接送車：一台停在雨棚前，一台正要離開
    for (const [t, side, paint] of [[0.4, 0.45, M.playBlue], [0.7, 0, M.wallWhite]]) {
      const [x, z] = at(t, side), d = curve.getTangentAt(t), w = world(x, z);
      const f = world(x + d.x, z + d.z).sub(w);
      this.addCar(w.x, w.z, Math.atan2(f.x, f.z), paint);
    }
  }

  // 沿折線鋪一條固定寬度的平面
  addRibbon(points, width, y, material) {
    const pos = [], nor = [], uv = [], index = [], n = points.length;
    for (let i = 0; i < n; i++) {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)];
      const len = Math.hypot(b.x - a.x, b.z - a.z), nx = (b.z - a.z) / len * width / 2, nz = -(b.x - a.x) / len * width / 2;
      pos.push(points[i].x + nx, y, points[i].z + nz, points[i].x - nx, y, points[i].z - nz);
      nor.push(0, 1, 0, 0, 1, 0);
      uv.push(0, 0, 0, 0);
      if (i) { const k = i * 2; index.push(k - 2, k - 1, k, k, k - 1, k + 1); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(index);
    const mesh = new THREE.Mesh(geo, material);
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }

  // 綠底白字路名牌：牌面永遠朝向鏡頭，從哪個方向看都是正的
  addRoadSign(name, x, z) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 6, 8), this.materials.silverArt);
    pole.position.set(x, 3, z);
    pole.castShadow = true;
    this.scene.add(pole);

    this.roadSignMaterials = this.roadSignMaterials || {};
    if (!this.roadSignMaterials[name]) {
      const cv = document.createElement('canvas');
      cv.width = 512; cv.height = 176;
      const g = cv.getContext('2d');
      const plate = (inset, radius, color) => {
        const [l, t, r, b] = [inset, inset, 512 - inset, 176 - inset];
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(l + radius, t); g.arcTo(r, t, r, b, radius); g.arcTo(r, b, l, b, radius);
        g.arcTo(l, b, l, t, radius); g.arcTo(l, t, r, t, radius); g.fill();
      };
      plate(4, 30, '#ffffff');
      plate(14, 22, '#1d7a4c');
      g.font = '900 112px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = '#ffffff';
      g.fillText(name, 256, 94);
      this.roadSignMaterials[name] = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthWrite: false, ...NO_OUTLINE });
    }
    const sign = new THREE.Sprite(this.roadSignMaterials[name]);
    sign.scale.set(13, 4.5, 1);
    sign.position.set(x, 7.6, z);
    sign.layers.set(1);
    this.scene.add(sign);
  }

  // --- 校園真實多邊形立體圍籬（依實景灰洗石子矮牆＋深鐵灰欄杆，並依 GPS 校正留設校門開口） ---
  buildPerimeterFences() {
    const fenceRailMat = this.materials.fenceDark;
    const wallBaseMat = this.materials.washStone;

    // 精確多邊形圍籬段（依 1151218 GPS 校正校門開口）
    const fenceSegments = [
      // 北界清潭路斜向段：孔雀門東端 (-42,-81.8) 緊貼石碑後方直連涵育樓西側最前角 (-36.6,-78.4)；警衛室連至涵育樓主樓前方牆角 (-18,-66.7)
      { x1: -42, z1: -81.8, x2: -36.6, z2: -78.4 },
      // [警衛室 (-3.2,-70.2) 連接至涵育樓白色主樓與紅磚側棟交界的前方牆角 (-18,-66.7)（老師 2026-12-19 畫線指定）與清潭路新大門西柱 (1,-74) 的圍牆]
      { x1: -3.2, z1: -70.2, x2: -18, z2: -66.7 },
      { x1: 1, z1: -74, x2: -3.2, z2: -70.2 },
      // [留設清潭路新大門開口: 1,-74 至 15,-66]
      { x1: 15, z1: -66, x2: 61, z2: -20 },
      { x1: 61, z1: -20, x2: 81, z2: -14 },

      // 東界南昌街段（操場東圍籬）
      { x1: 81, z1: -14, x2: 83, z2: 15 },
      // [留設操場側門（海豚門）開口: 83,15 至 83,25；平面圖把跑道畫成橫向，圖的上方是實際的東側]
      { x1: 83, z1: 25, x2: 84, z2: 63 },
      { x1: 84, z1: 63, x2: 86, z2: 79 },
      { x1: 86, z1: 79, x2: 82, z2: 86 },

      // 南界南昌街段（體育館南緣）
      { x1: 82, z1: 86, x2: -9.8, z2: 86 },
      // [留設兩扇側門開口: 恐龍門 -9.8 至 -15、科學館側門 -15 至 -19.4（緊貼科學館東側，老師 2026-12-19 以街景指定）]
      { x1: -19.4, z1: 86, x2: -54, z2: 86 },
      { x1: -54, z1: 86, x2: -65, z2: 79 },

      // 西南界開元市場段與西界民族路段
      { x1: -65, z1: 79, x2: -65.1, z2: 59.8 },
      // [留設汽車出入口: -65.1,59.8 至 -72.7,52（正對百齡樓川堂）]
      { x1: -72.6, z1: 51.3, x2: -78.2, z2: 38.3 },
      // [留設機車停車場出入口: -78.2,38.3 至 -82.4,27.2]
      { x1: -82.4, z1: 27.2, x2: -85.4, z2: 9.8 },
      // 往內繞，把尊親精神堡壘小廣場留在圍牆外；南側圍牆往東延伸至百齡樓西北牆角（老師 2026-12-19 畫線指定）
      { x1: -85.4, z1: 9.8, x2: -78, z2: 9.8 },
      { x1: -78, z1: 9.8, x2: -62, z2: 8.5 },
      { x1: -78, z1: 9.8, x2: -78, z2: -5 },
      { x1: -78, z1: -5, x2: -84.5, z2: -5 },
      { x1: -84.5, z1: -5, x2: -82, z2: -25 },
      { x1: -82, z1: -25, x2: -80.4, z2: -34.2 },
      // [留設民族路歷史舊校門開口: -80.4,-34.2 至 -76.6,-47.8，位於涵育樓與迎曦樓正中間]
      { x1: -76.6, z1: -47.8, x2: -74, z2: -54 },
      { x1: -74, z1: -54, x2: -57, z2: -72 },
      { x1: -57, z1: -72, x2: -50, z2: -76.5 },
      // [留設孔雀門機車接送區開口: -50,-76.5 至 -42,-81.8，孔雀門東端已直接往內連至涵育樓]
    ];

    // 建立高效率透明格柵鐵網 Canvas 貼圖（與海豚／恐龍／企鵝小側門視覺一致，通透不卡頓）
    const meshCv = document.createElement('canvas');
    meshCv.width = 64; meshCv.height = 64;
    const mCtx = meshCv.getContext('2d');
    mCtx.clearRect(0, 0, 64, 64);
    mCtx.strokeStyle = '#3b2c26';
    mCtx.lineWidth = 4;
    for (let g = 0; g <= 64; g += 16) {
      mCtx.beginPath(); mCtx.moveTo(g, 0); mCtx.lineTo(g, 64); mCtx.stroke();
      mCtx.beginPath(); mCtx.moveTo(0, g); mCtx.lineTo(64, g); mCtx.stroke();
    }
    const baseMeshTex = new THREE.CanvasTexture(meshCv);
    baseMeshTex.wrapS = THREE.RepeatWrapping;
    baseMeshTex.wrapT = THREE.RepeatWrapping;

    const postMat = this.materials.steelBrown;

    fenceSegments.forEach(seg => {
      const len = Math.hypot(seg.x2 - seg.x1, seg.z2 - seg.z1);
      if (len < 0.5) return;
      const angle = Math.atan2(seg.x2 - seg.x1, seg.z2 - seg.z1);
      const mx = (seg.x1 + seg.x2) / 2;
      const mz = (seg.z1 + seg.z2) / 2;
      const fenceH = 2.05;

      // 低矮路緣石基座（僅 0.22m 高，輕盈貼地）
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, len), this.materials.washStone);
      curb.position.set(mx, 0.11, mz);
      curb.rotation.y = angle;
      curb.receiveShadow = true;
      this.scene.add(curb);

      // 通透格柵鐵網面（依長度自動等比重複網格，雙面可見）
      const segTex = baseMeshTex.clone();
      segTex.needsUpdate = true;
      segTex.repeat.set(Math.max(1, Math.round(len * 1.4)), 3);
      const wireMat = new THREE.MeshBasicMaterial({
        map: segTex,
        transparent: true,
        alphaTest: 0.25,
        side: THREE.DoubleSide
      });
      const wirePlane = new THREE.Mesh(new THREE.PlaneGeometry(len, fenceH - 0.22), wireMat);
      wirePlane.position.set(mx, 0.22 + (fenceH - 0.22) / 2, mz);
      wirePlane.rotation.y = angle + Math.PI / 2;
      this.scene.add(wirePlane);

      // 頂部與中段細鋼管橫條
      for (let ry of [fenceH, fenceH * 0.55]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len), postMat);
        rail.position.set(mx, ry, mz);
        rail.rotation.y = angle;
        this.scene.add(rail);
      }

      // 細長深棕鋼管立柱（每 3.0m 一根）
      const postCount = Math.max(2, Math.floor(len / 3.0));
      for (let i = 0; i <= postCount; i++) {
        const t = i / postCount;
        const px = seg.x1 + (seg.x2 - seg.x1) * t;
        const pz = seg.z1 + (seg.z2 - seg.z1) * t;

        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, fenceH + 0.12, 6), postMat);
        post.position.set(px, (fenceH + 0.12) / 2, pz);
        post.castShadow = true;
        this.scene.add(post);
      }
    });
  }

  // --- 校門門楣高解析 Canvas 文字貼圖產生器 ---
  createGateSignTexture(mode = 'minzu') {
    const W = 1024, H = 180;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d');

    if (mode === 'minzu') {
      // 民族路舊校門：透明去背＋金色「羅 東 國 民 小 學」與右側英文（字距不重疊）
      ctx.clearRect(0, 0, W, H);

      // 金色立體字樣（微調偏左與字距，與右側英文留出充裕間距）
      ctx.font = 'bold 68px "LXGW WenKai TC", "Microsoft JhengHei", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const titleChars = ['羅', '東', '國', '民', '小', '學'];
      titleChars.forEach((ch, idx) => {
        const cx = W * (0.14 + idx * 0.108);
        ctx.fillStyle = '#5c4208';
        ctx.fillText(ch, cx + 3, H * 0.52 + 3);
        ctx.fillStyle = '#f2c230';
        ctx.fillText(ch, cx, H * 0.52);
      });

      // 右側英文校名
      ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = '#5c4208';
      ctx.fillText('Lo-Tung', W * 0.87 + 2, H * 0.37 + 2);
      ctx.fillText('Elementary School', W * 0.87 + 2, H * 0.67 + 2);
      ctx.fillStyle = '#f2c230';
      ctx.fillText('Lo-Tung', W * 0.87, H * 0.37);
      ctx.fillText('Elementary School', W * 0.87, H * 0.67);
    } else if (mode === 'new_beam') {
      // 清潭路新大門橫樑：完全透明去背＋繽紛童趣「羅東囝仔的學習樂園」＋英文校名
      ctx.clearRect(0, 0, W, H);

      const chars = ['羅', '東', '囝', '仔', '的', '學', '習', '樂', '園'];
      const colors = ['#78b7e6', '#f28b9c', '#f5c74c', '#7bc47f', '#c993d6', '#f29cb8', '#f5b358', '#8cc96b', '#73c2a8'];
      ctx.font = '900 78px "LXGW WenKai TC", "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';

      const startX = W * 0.14;
      const stepX = (W * 0.72) / (chars.length - 1);
      chars.forEach((ch, idx) => {
        const cx = startX + idx * stepX;
        const cy = H * 0.40;
        ctx.lineWidth = 10;
        ctx.strokeStyle = '#5a3a28';
        ctx.strokeText(ch, cx, cy);
        ctx.fillStyle = colors[idx % colors.length];
        ctx.fillText(ch, cx, cy);
      });

      // 第二行暖橘棕英文校名
      ctx.font = 'bold 30px "Segoe UI", Arial, sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#5a3a28';
      ctx.strokeText('Yilan County Luodong Elementary School', W * 0.5, H * 0.80);
      ctx.fillStyle = '#f2a452';
      ctx.fillText('Yilan County Luodong Elementary School', W * 0.5, H * 0.80);
    } else if (mode === 'new_plaque') {
      // 左柱直書深木棕校牌「羅東國民小學」
      cv.width = 160;
      cv.height = 512;
      ctx.fillStyle = '#9c6848';
      ctx.fillRect(0, 0, 160, 512);
      ctx.strokeStyle = '#5a3a28';
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, 146, 498);
      ctx.strokeStyle = '#e8c49a';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 18, 124, 476);

      const vChars = ['羅', '東', '國', '民', '小', '學'];
      ctx.font = 'bold 58px "LXGW WenKai TC", "Microsoft JhengHei", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      vChars.forEach((ch, i) => {
        const cy = 62 + i * 76;
        ctx.fillStyle = '#4a2c1a';
        ctx.fillText(ch, 82, cy + 2);
        ctx.fillStyle = '#fdf3d0';
        ctx.fillText(ch, 80, cy);
      });
    } else if (mode === 'rabbit_sign' || mode === 'peacock_sign') {
      // 白兔門「汽車接送區」／孔雀門「機車接送區」實景標誌牌（IMG_3728 / 圖 2）
      cv.width = 256;
      cv.height = 320;
      const isRabbit = (mode === 'rabbit_sign');
      ctx.fillStyle = isRabbit ? '#8ad6f5' : '#f7e459';
      ctx.fillRect(0, 0, 256, 320);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, 246, 310);

      // 標題字
      ctx.fillStyle = isRabbit ? '#15803d' : '#dc2626';
      ctx.font = '900 44px "LXGW WenKai TC", "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isRabbit ? '汽車' : '機車', 128, 54);
      ctx.fillText('接送區', 128, 108);

      // 動物簡易可愛圖示
      if (isRabbit) {
        // 小白兔頭像
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(106, 175, 13, 34, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(150, 175, 13, 34, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(128, 232, 42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.arc(114, 228, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(142, 228, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.fillRect(92, 272, 72, 22);
      } else {
        // 開屏孔雀圖示
        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.arc(128, 228, 62, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#06b6d4';
        for (let a = -1.1; a <= 1.1; a += 0.44) {
          ctx.beginPath(); ctx.arc(128 + Math.sin(a) * 44, 226 - Math.cos(a) * 44, 9, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#2563eb';
        ctx.beginPath(); ctx.ellipse(128, 242, 18, 26, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(128, 210, 13, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      ctx.fillStyle = '#f4f7fa';
      ctx.fillRect(0, 0, W, H);
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.needsUpdate = true;
    return tex;
  }

  // --- 校門建造：民族路舊校門與清潭路新大門依實景專屬打造並打上校名文字 ---
  buildFencesAndGates() {
    const gates = BUILDINGS.filter(b => b.category === "gate");
    gates.forEach(g => {
      const gateGroup = new THREE.Group();
      gateGroup.userData = { id: g.id, name: g.name };
      gateGroup.position.set(g.x, 0, g.z);
      if (g.rotationY !== undefined) {
        gateGroup.rotation.y = g.rotationY;
      }

      if (g.id === 'gate_minzu') {
        // 🏛️ 民族路歷史舊校門（實景 IMG_3735 精修版：深灰洗石子圓柱貼齊門楣底、不穿出擋字＋兩側鏤空半圓小拱門＋通透不鏽鋼直柵鐵門）
        for (let s of [-4.2, 4.2]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.86, 4.35, 18), this.materials.washStone);
          col.position.set(s, 2.18, 0);
          col.castShadow = true;
          gateGroup.add(col);
        }
        // 淺灰微弧形寬門楣（完整覆蓋在圓柱上方，平滑不穿模）
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.9, 1.55), this.materials.washStoneLight);
        lintel.position.set(0, 5.28, 0);
        lintel.castShadow = true;
        gateGroup.add(lintel);

        // 正反兩面貼上「羅東國民小學 Lo-Tung Elementary School」透明去背文字招牌（略往上提、字距清晰不重疊）
        const minzuSignMat = new THREE.MeshBasicMaterial({ map: this.createGateSignTexture('minzu'), transparent: true, alphaTest: 0.15 });
        const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 1.7), minzuSignMat);
        frontPlate.position.set(0, 5.45, 0.8);
        gateGroup.add(frontPlate);

        const backPlate = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 1.7), minzuSignMat);
        backPlate.position.set(0, 5.45, -0.8);
        backPlate.rotation.y = Math.PI;
        gateGroup.add(backPlate);

        // 兩側鏤空半圓小拱門洗石子牆（ExtrudeGeometry 挖出真實半圓拱洞！）
        const sideArchShape = new THREE.Shape();
        sideArchShape.moveTo(-1.45, 0);
        sideArchShape.lineTo(-1.45, 3.1);
        sideArchShape.lineTo(1.45, 3.1);
        sideArchShape.lineTo(1.45, 0);
        sideArchShape.lineTo(0.95, 0);
        sideArchShape.lineTo(0.95, 1.75);
        sideArchShape.absarc(0, 1.75, 0.95, 0, Math.PI, false);
        sideArchShape.lineTo(-0.95, 0);
        sideArchShape.closePath();
        const sideArchGeo = new THREE.ExtrudeGeometry(sideArchShape, { depth: 0.72, bevelEnabled: false });
        sideArchGeo.translate(0, 0, -0.36);

        for (let s of [-6.35, 6.35]) {
          const sideArch = new THREE.Mesh(sideArchGeo, this.materials.washStone);
          sideArch.position.set(s, 0, 0);
          sideArch.castShadow = true;
          gateGroup.add(sideArch);

          // 小拱門內的通透直柵小鐵門
          for (let hy of [0.22, 1.65]) {
            const sb = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.06, 0.06), this.materials.silverArt);
            sb.position.set(s, hy, 0);
            gateGroup.add(sb);
          }
          for (let vx = -0.72; vx <= 0.72; vx += 0.28) {
            const vp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.48, 6), this.materials.silverArt);
            vp.position.set(s + vx, 0.94, 0);
            gateGroup.add(vp);
          }
        }

        // 中央通透不鏽鋼直柵伸縮鐵門（含上下橫桿、細密直桿與中央校徽飾方框）
        for (let hy of [0.22, 1.55, 1.82]) {
          const rail = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.07, 0.07), this.materials.silverArt);
          rail.position.set(0, hy, 0);
          gateGroup.add(rail);
        }
        for (let vx = -3.2; vx <= 3.2; vx += 0.32) {
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.62, 6), this.materials.silverArt);
          bar.position.set(vx, 1.02, 0);
          gateGroup.add(bar);
        }
        // 中央真實羅東國小百年鑄銅浮雕校徽方框（使用實景高清圖 assets/crest_minzu.png）
        const crestTex = new THREE.TextureLoader().load('assets/crest_minzu.png');
        const crestFaceMat = new THREE.MeshBasicMaterial({ map: crestTex });
        const crestSideMat = this.materials.silverArt;
        const centerCrest = new THREE.Mesh(
          new THREE.BoxGeometry(1.05, 1.05, 0.14),
          [crestSideMat, crestSideMat, crestSideMat, crestSideMat, crestFaceMat, crestFaceMat]
        );
        centerCrest.position.set(0, 1.0, 0);
        gateGroup.add(centerCrest);

        // 門旁小企鵝：這裡就是開元市場門（企鵝門）
        const stand = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 1.4), this.materials.washStoneLight);
        stand.position.set(-9, 0.25, 1.4);
        gateGroup.add(stand);
        const penguin = this.createAnimalSculpture('gate_penguin');
        penguin.scale.setScalar(0.42);
        penguin.position.set(-9, 0.5, 1.4);
        gateGroup.add(penguin);
      } else if (g.id === 'gate_new') {
        // 🏛️ 清潭路新大門（依實景插畫 100% 還原：左高右低斜頂清水模大門＋「羅東囝仔的學習樂園」彩色大字＋左柱八角校徽與直書木牌＋雙電動紅白柵欄與三角錐）
        const warmGateMat = new THREE.MeshToonMaterial({ color: '#dfd8d0' });
        const warmTrimMat = new THREE.MeshToonMaterial({ color: '#c9bfb5' });

        // 1. 不對稱左高右低大拱門一體造型（ExtrudeGeometry 精準還原斜頂與斜邊左柱）
        const gateShape = new THREE.Shape();
        gateShape.moveTo(-9.2, 0);      // 左柱底外緣
        gateShape.lineTo(-9.8, 7.6);    // 左上高頂角（微外張斜邊）
        gateShape.lineTo(8.8, 5.9);     // 右上斜降頂角（往警衛室方向斜低）
        gateShape.lineTo(8.8, 0);       // 右柱底外緣
        gateShape.lineTo(5.8, 0);       // 右柱底內緣
        gateShape.lineTo(5.8, 4.4);     // 門洞右上
        gateShape.lineTo(-5.2, 4.4);    // 門洞左上
        gateShape.lineTo(-5.2, 0);      // 左柱底內緣
        gateShape.closePath();

        const gateArchGeo = new THREE.ExtrudeGeometry(gateShape, { depth: 2.0, bevelEnabled: false });
        gateArchGeo.translate(0, 0, -1.0);
        const gateArch = new THREE.Mesh(gateArchGeo, warmGateMat);
        gateArch.castShadow = true;
        gateArch.receiveShadow = true;
        gateGroup.add(gateArch);

        // 門洞頂緣細壓條
        const topLip = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.25, 2.2), warmTrimMat);
        topLip.position.set(0.3, 4.45, 0);
        gateGroup.add(topLip);

        // 2. 橫樑透明去背彩色字「羅東囝仔的學習樂園 / Yilan County Luodong Elementary School」（正反兩面皆正向可讀）
        const beamTex = this.createGateSignTexture('new_beam');
        const beamMat = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, alphaTest: 0.15 });
        const beamSlope = -0.092; // 順著左高右低斜頂角度

        const beamFront = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 1.75), beamMat);
        beamFront.position.set(0.8, 5.62, 1.04);
        beamFront.rotation.z = beamSlope;
        gateGroup.add(beamFront);

        const beamBack = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 1.75), beamMat);
        beamBack.position.set(0.8, 5.62, -1.04);
        beamBack.rotation.y = Math.PI;
        beamBack.rotation.z = -beamSlope;
        gateGroup.add(beamBack);

        // 3. 左側寬柱（-X）：八角星芒羅東國小校徽 ＋ 直書木質校牌「羅東國民小學」＋ 藍黃裝飾磚
        const plaqueTex = this.createGateSignTexture('new_plaque');
        const plaqueMat = new THREE.MeshBasicMaterial({ map: plaqueTex });

        for (let zDir of [1, -1]) {
          // 羅東國小實景彩色立體八角星芒校徽（黃綠外角＋白菱底＋藍紋圓心，對齊實景特寫圖 3）
          const badgeGroup = new THREE.Group();
          badgeGroup.position.set(-7.3, 6.2, zDir * 1.05);
          const sqYellow = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.06, 0.10), this.materials.playYellow);
          sqYellow.rotation.z = Math.PI / 4;
          const sqWhite = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.02, 0.14), this.materials.wallWhite);
          const blueRing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.18, 16), this.materials.playBlue);
          blueRing.rotation.x = Math.PI / 2;
          const whiteCore = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.21, 16), this.materials.wallWhite);
          whiteCore.rotation.x = Math.PI / 2;
          badgeGroup.add(sqYellow, sqWhite, blueRing, whiteCore);
          gateGroup.add(badgeGroup);

          // 直書木質校牌「羅東國民小學」
          const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 3.65), plaqueMat);
          plaque.position.set(-7.3, 3.4, zDir * 1.05);
          if (zDir < 0) plaque.rotation.y = Math.PI;
          gateGroup.add(plaque);

          // 下方兩塊彩色小裝飾磚（水藍＋暖黃）
          const tileL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.1), this.materials.plazaBlue);
          tileL.position.set(-7.8, 1.05, zDir * 1.04);
          const tileR = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.1), this.materials.playYellow);
          tileR.position.set(-6.8, 1.05, zDir * 1.04);
          gateGroup.add(tileL, tileR);
        }

        // 4. 門洞內雙側紅白相間電動柵欄桿 ＋ 黃色柵欄機箱 ＋ 橘色交通三角錐
        const boxHost = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.35, 0.55), this.materials.playYellow);
        boxHost.position.set(5.3, 0.68, 0);
        gateGroup.add(boxHost);

        for (let bSide of [-1, 1]) {
          const barLen = 4.6;
          const segCount = 6;
          const segLen = barLen / segCount;
          for (let k = 0; k < segCount; k++) {
            const segMat = (k % 2 === 0) ? this.materials.playRed : this.materials.wallWhite;
            const seg = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.16, 0.12), segMat);
            const sx = bSide < 0 ? (-5.0 + (k + 0.5) * segLen) : (5.0 - (k + 0.5) * segLen);
            seg.position.set(sx, 1.05, 0);
            gateGroup.add(seg);
          }
        }

        // 門洞中央三顆可愛橘色三角錐
        for (let cx of [-0.5, 0.15, 0.8]) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.72, 8), this.materials.bailing_kindergarten);
          cone.position.set(cx, 0.36, 0.45);
          gateGroup.add(cone);
        }
      } else if (g.id === 'gate_market') {
        // 🅿️ 汽車停車場出入口（南昌街側，科學館西邊；實景：開闊雙車道柏油路無縫銜接停車場＋左右雙電動起落柵欄「右進左出」＋P 標誌）
        const driveway = new THREE.Mesh(new THREE.PlaneGeometry(g.w + 1.5, 32), this.materials.parkingPave);
        driveway.rotation.x = -Math.PI / 2;
        driveway.position.set(0, 0.085, 5); // 外接清潭路、內接羅東國小停車場
        driveway.receiveShadow = true;
        gateGroup.add(driveway);

        // 中央白色雙向車道分隔線
        const laneLine = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 13.5), this.materials.lineWhite);
        laneLine.rotation.x = -Math.PI / 2;
        laneLine.position.set(0, 0.095, -2.5);
        gateGroup.add(laneLine);

        // 右進左出路面白色方向箭頭（右邊 +X 往校內 -Z「進」、左邊 -X 往校外 +Z「出」）
        const drawArrow = (ax, az, dirZ) => {
          const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 2.2), this.materials.lineWhite);
          shaft.rotation.x = -Math.PI / 2;
          shaft.position.set(ax, 0.096, az);
          gateGroup.add(shaft);

          const head = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.1, 3), this.materials.lineWhite);
          head.rotation.x = dirZ < 0 ? -Math.PI / 2 : Math.PI / 2;
          head.position.set(ax, 0.096, az + dirZ * 1.45);
          gateGroup.add(head);
        };
        drawArrow(2.3, 1.8, -1);  // 右側：進（朝校內）
        drawArrow(-2.3, 1.8, 1);  // 左側：出（朝校外）

        // 兩側低矮洗石子圍牆端柱（與圍牆等高，無上方橫樑）
        for (let s of [-g.w / 2 - 0.6, g.w / 2 + 0.6]) {
          const endPost = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 1.1), this.materials.washStone);
          endPost.position.set(s, 1.1, 0);
          endPost.castShadow = true;
          gateGroup.add(endPost);

          const cap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.25, 1.3), this.materials.washStoneLight);
          cap.position.set(s, 2.25, 0);
          gateGroup.add(cap);
        }

        this.buildTollStation(gateGroup, '汽車', -9.4, 2.4); // 看板在入口左側、靠機車區（2025-07 街景）

        // 左側端柱旁藍色「P」停車場立牌
        const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 8), this.materials.metal);
        signPole.position.set(-g.w / 2 - 0.6, 1.3, 1.0);
        gateGroup.add(signPole);

        const pCv = document.createElement('canvas');
        pCv.width = 128; pCv.height = 128;
        const pCtx = pCv.getContext('2d');
        pCtx.fillStyle = '#1d5ea8';
        pCtx.fillRect(0, 0, 128, 128);
        pCtx.strokeStyle = '#ffffff';
        pCtx.lineWidth = 8;
        pCtx.strokeRect(8, 8, 112, 112);
        pCtx.fillStyle = '#ffffff';
        pCtx.font = 'bold 82px Arial, sans-serif';
        pCtx.textAlign = 'center';
        pCtx.textBaseline = 'middle';
        pCtx.fillText('P', 64, 68);
        const pTex = new THREE.CanvasTexture(pCv);
        const pSign = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.12), new THREE.MeshBasicMaterial({ map: pTex }));
        pSign.position.set(-g.w / 2 - 0.6, 2.6, 1.0);
        gateGroup.add(pSign);
      } else if (g.id === 'gate_moto') {
        this.buildMotoGate(gateGroup, g);
      } else if (g.id === 'gate_rabbit') {
        // 已依指示移除此處多餘車道、網狀線與地坪物件，維持涵育樓前乾淨草地與原校園輪廓
        return;
      } else if (g.id === 'gate_peacock') {
        // 🦚 孔雀門（實景圖 1：3 連拱藍頂＋紅黃鋼構架＋左右 2 座銀白雙開矮鐵門＋中央佈告欄＋前方綠底斑馬線與三角錐）
        const ironMat = this.materials.silverArt;

        // 1. 左右 2 座銀白色雙開矮鐵柵門（緊密銜接中央公佈欄與兩側圍牆，不留門縫）
        [-2.85, 2.85].forEach(dcx => {
          for (let leaf of [-0.78, 0.78]) {
            const lx = dcx + leaf;
            for (let hy of [0.22, 1.42]) {
              const bar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.08), ironMat);
              bar.position.set(lx, hy, 0);
              gateGroup.add(bar);
            }
            for (let vx = -0.64; vx <= 0.64; vx += 0.256) {
              const picket = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.24, 6), ironMat);
              picket.position.set(lx + vx, 0.82, 0);
              gateGroup.add(picket);
            }
          }
          for (let ps of [-1.58, 1.58]) {
            const p = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.6, 8), ironMat);
            p.position.set(dcx + ps, 0.8, 0);
            gateGroup.add(p);
          }
        });

        // 兩側端頭延伸小段矮牆與鐵欄，緊密接齊外部圍牆（消除門縫）
        for (let s of [-1, 1]) {
          const fillerCurb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 0.28), this.materials.washStone);
          fillerCurb.position.set(s * 4.95, 0.11, 0);
          gateGroup.add(fillerCurb);
          for (let ry of [0.85, 1.55]) {
            const fRail = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.06), this.materials.steelBrown);
            fRail.position.set(s * 4.95, ry, 0);
            gateGroup.add(fRail);
          }
        }

        // 2. 中央學校公佈欄（加寬緊貼左右門柱，零縫隙）
        const boardBase = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.95, 0.45), this.materials.washStone);
        boardBase.position.set(0, 0.48, 0);
        gateGroup.add(boardBase);
        const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.35, 0.16), this.materials.wallWhite);
        boardFrame.position.set(0, 1.65, 0);
        gateGroup.add(boardFrame);
        const boardTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 0.2), this.materials.playYellow);
        boardTop.position.set(0, 2.35, 0);
        gateGroup.add(boardTop);

        // 3. 3 連拱波浪藍頂雨棚 ＋ 紅黃交錯鋼架立柱（對齊實景圖 1）
        const bayW = 3.1;
        const bayDepth = 3.4;
        const eaveY = 3.25;
        const canopyZ = 0.65;

        for (let bIdx = -1; bIdx <= 1; bIdx++) {
          const bx = bIdx * bayW;
          // 每座連拱用兩片微傾藍坡組合成波浪拱頂
          for (let side of [-1, 1]) {
            const halfW = bayW * 0.52;
            const pMesh = new THREE.Mesh(new THREE.BoxGeometry(halfW, 0.15, bayDepth), this.materials.playBlue);
            pMesh.position.set(bx + side * (halfW * 0.46), eaveY + 0.35, canopyZ);
            pMesh.rotation.z = side * -0.26;
            pMesh.castShadow = true;
            gateGroup.add(pMesh);
          }
        }

        // 4 組紅黃交錯立柱框架
        [-4.65, -1.55, 1.55, 4.65].forEach((px, idx) => {
          const colMat = (idx % 2 === 0) ? this.materials.playYellow : this.materials.playRed;
          for (let pz of [canopyZ - 1.35, canopyZ + 1.35]) {
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, eaveY + 0.1, 8), colMat);
            col.position.set(px, (eaveY + 0.1) / 2, pz);
            col.castShadow = true;
            gateGroup.add(col);
          }
          const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, bayDepth * 0.9), colMat);
          beam.position.set(px, eaveY, canopyZ);
          gateGroup.add(beam);
        });

        // 4. 門前綠底白色斑馬線＋3 顆橘色交通錐（實景圖 1 前景）
        const crossGreen = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.2), this.materials.roofWaveGreen);
        crossGreen.rotation.x = -Math.PI / 2;
        crossGreen.position.set(0, 0.088, 3.6);
        gateGroup.add(crossGreen);
        for (let sz = 2.4; sz <= 4.8; sz += 0.75) {
          const stripe = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.32), this.materials.lineWhite);
          stripe.rotation.x = -Math.PI / 2;
          stripe.position.set(0, 0.095, sz);
          gateGroup.add(stripe);
        }
        for (let cx of [-1.4, 1.4, 3.2]) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 8), this.materials.bailing_kindergarten);
          cone.position.set(cx, 0.31, 2.2);
          gateGroup.add(cone);
        }

        // 5. 「機車接送區（開屏孔雀）」黃底立牌＋屋頂精巧小孔雀
        const signTex = this.createGateSignTexture('peacock_sign');
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.1), new THREE.MeshBasicMaterial({ map: signTex }));
        signBoard.position.set(1.55, 2.25, canopyZ + 1.38);
        gateGroup.add(signBoard);

        const miniAnimal = this.createAnimalSculpture(g.id);
        if (miniAnimal) {
          miniAnimal.scale.set(0.36, 0.36, 0.36);
          miniAnimal.position.set(0, eaveY + 0.68, canopyZ);
          gateGroup.add(miniAnimal);
        }
      } else {
        // 🚪 海豚門／恐龍門／科學館側門（精緻 3.2m 小側門＋兩側同款通透格柵鐵網與路緣石無縫連接至左右圍牆！）
        const meshFrameMat = this.materials.steelBrown;
        const gateH = 2.05;
        const doorW = g.id === 'gate_science' ? 1.6 : 3.2; // 科學館側門是單扇小門
        const totalSpan = { gate_science: 4.4, gate_dinosaur: 5.2 }[g.id] || 10.4; // 完整覆蓋圍牆開口，左右無縫連接圍籬

        // 建立同款通透鐵網貼圖
        const smCv = document.createElement('canvas');
        smCv.width = 64; smCv.height = 64;
        const smCtx = smCv.getContext('2d');
        smCtx.clearRect(0, 0, 64, 64);
        smCtx.strokeStyle = '#3b2c26';
        smCtx.lineWidth = 4;
        for (let gv = 0; gv <= 64; gv += 16) {
          smCtx.beginPath(); smCtx.moveTo(gv, 0); smCtx.lineTo(gv, 64); smCtx.stroke();
          smCtx.beginPath(); smCtx.moveTo(0, gv); smCtx.lineTo(64, gv); smCtx.stroke();
        }
        const smBaseTex = new THREE.CanvasTexture(smCv);
        smBaseTex.wrapS = THREE.RepeatWrapping;
        smBaseTex.wrapT = THREE.RepeatWrapping;

        // 1. 中央精緻小門（左右門柱＋對開兩片小鐵網門扇）
        for (let s of [-doorW / 2, doorW / 2]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, gateH + 0.16, 8), meshFrameMat);
          post.position.set(s, (gateH + 0.16) / 2, 0);
          post.castShadow = true;
          gateGroup.add(post);
        }

        const doorTex = smBaseTex.clone();
        doorTex.needsUpdate = true;
        doorTex.repeat.set(5, 3);
        const doorWireMat = new THREE.MeshBasicMaterial({ map: doorTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
        const doorWire = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.12, gateH - 0.2), doorWireMat);
        doorWire.position.set(0, 0.18 + (gateH - 0.2) / 2, 0);
        gateGroup.add(doorWire);

        // 小門對開門框線（上、中、下橫框＋中央對開縫雙直桿）
        for (let hy of [0.18, gateH * 0.55, gateH - 0.04]) {
          const hBar = new THREE.Mesh(new THREE.BoxGeometry(doorW, 0.06, 0.06), meshFrameMat);
          hBar.position.set(0, hy, 0);
          gateGroup.add(hBar);
        }
        for (let cx of g.id === 'gate_science' ? [] : [-0.06, 0.06]) {
          const midStile = new THREE.Mesh(new THREE.BoxGeometry(0.05, gateH - 0.18, 0.05), meshFrameMat);
          midStile.position.set(cx, 0.18 + (gateH - 0.18) / 2, 0);
          gateGroup.add(midStile);
        }

        // 2. 兩側延續同款路緣石＋格柵鐵網，無縫連接至左右圍牆端點
        const sideLen = (totalSpan - doorW) / 2;
        for (let s of [-1, 1]) {
          const sx = s * (doorW / 2 + sideLen / 2);
          const curb = new THREE.Mesh(new THREE.BoxGeometry(sideLen, 0.22, 0.28), this.materials.washStone);
          curb.position.set(sx, 0.11, 0);
          gateGroup.add(curb);

          const sideTex = smBaseTex.clone();
          sideTex.needsUpdate = true;
          sideTex.repeat.set(Math.max(2, Math.round(sideLen * 1.4)), 3);
          const sideWireMat = new THREE.MeshBasicMaterial({ map: sideTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
          const sideWire = new THREE.Mesh(new THREE.PlaneGeometry(sideLen, gateH - 0.22), sideWireMat);
          sideWire.position.set(sx, 0.22 + (gateH - 0.22) / 2, 0);
          gateGroup.add(sideWire);

          for (let ry of [gateH, gateH * 0.55]) {
            const sRail = new THREE.Mesh(new THREE.BoxGeometry(sideLen, 0.06, 0.06), meshFrameMat);
            sRail.position.set(sx, ry, 0);
            gateGroup.add(sRail);
          }
        }

        if (g.id === 'gate_dolphin') addDolphinGateSurroundings(this, gateGroup);
        if (g.id === 'gate_science') addScienceGateSurroundings(this, gateGroup);

        // 3. 門柱頂端精巧小比例 3D 動物標誌（海豚、恐龍）
        const miniSculpture = this.createAnimalSculpture(g.id);
        if (miniSculpture) {
          miniSculpture.scale.set(0.30, 0.30, 0.30);
          miniSculpture.position.set(doorW / 2, gateH + 0.16, 0);
          gateGroup.add(miniSculpture);
        }
      }

      // 地標判定盒
      const hitGeo = new THREE.BoxGeometry(g.w + 2, g.h + 8, 5);
      const hitMesh = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
      hitMesh.position.y = g.h / 2 + 2;
      hitMesh.userData = { ...g };
      gateGroup.add(hitMesh);
      this.interactiveObjects.push(hitMesh);

      this.scene.add(gateGroup);
    });
  }

  // --- 機車停車場入口（依街景照） ---
  buildMotoGate(group, g) {
    const M = this.materials;
    const driveway = new THREE.Mesh(new THREE.PlaneGeometry(g.w + 1.5, 14), M.parkingPave);
    driveway.rotation.x = -Math.PI / 2;
    driveway.position.set(0, 0.085, 1.5); // 外接清潭路、內接停車場
    group.add(driveway);

    // 兩側洗石子端柱
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(1, 1.9, 1), M.washStone);
      post.position.set(s * 5.1, 0.95, 0);
      post.castShadow = true;
      group.add(post);
    }
    this.buildTollStation(group, '機車', -7.8, 0.62);
  }

  // --- 收費站：中央安全島的柵欄收費機、左右柵欄桿與藍色看板（汽車、機車共用） ---
  buildTollStation(group, vehicle, signX, signZ) {
    const M = this.materials;
    const box = (w, h, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      group.add(m);
      return m;
    };
    const moto = vehicle === '機車', notice = new THREE.Group(); // notice：汽車入口的紅色停車公告
    if (moto) {
      // 中央安全島：橘色機架與遮棚、黃綠色柵欄機、紅字車位顯示器
      box(1.5, 0.22, 4.2, M.gateOrange, 0, 0.11, 0);
      for (const z of [-1.5, 1.5]) box(0.28, 3.2, 0.28, M.gateOrange, 0, 1.6, z);
      box(1.9, 0.2, 4.4, M.gateOrange, 0, 3.25, 0);
      box(0.8, 1.9, 1.7, M.gateLime, 0, 1.17, -0.2);
      box(0.85, 0.5, 0.2, M.stripeDark, 0, 2.75, 1.62);
      for (const s of [-1, 1]) box(2.5, 0.14, 1, M.gateOrange, s * 1.9, 3.36, 0.9).rotation.z = s * 0.1; // 左右翼板
    } else {
      // 汽車收費站（2025-07 街景）：低矮橘色長島與兩座方柱，沒有遮棚
      box(0.9, 0.24, 5, M.gateOrange, 0, 0.12, 0);
      for (const z of [-1.7, 0.8]) {
        box(0.75, 1.25, 0.75, M.gateOrange, 0, 0.86, z);
        box(0.85, 0.1, 0.85, M.washStoneLight, 0, 1.53, z);
      }
      box(0.12, 2.4, 0.12, M.metal, 0, 1.2, 1.35);          // 車位顯示器立柱
      box(0.85, 0.5, 0.2, M.stripeDark, 0, 2.2, 1.39);
      const note = document.createElement('canvas');         // 紅色停車公告
      note.width = 256; note.height = 192;
      const nc = note.getContext('2d');
      nc.fillStyle = '#c62f2c'; nc.fillRect(0, 0, 256, 192);
      nc.strokeStyle = nc.fillStyle = '#ffffff'; nc.lineWidth = 5; nc.strokeRect(8, 8, 240, 176);
      nc.font = '900 50px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
      nc.textAlign = 'center'; nc.textBaseline = 'middle'; nc.fillText('停車公告', 128, 58);
      for (const y of [104, 130, 156]) nc.fillRect(34, y, 188, 5);
      const board = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.12), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(note) }));
      board.position.set(0, 1.6, 0);
      notice.add(board);
      notice.add(box(1.6, 1.22, 0.1, M.metal, 0, 1.6, -0.08));
      notice.add(box(0.1, 1.1, 0.1, M.metal, 0, 0.55, -0.1));
    }

    // 車位顯示器紅色數字
    const led = document.createElement('canvas');
    led.width = 64; led.height = 32;
    const lc = led.getContext('2d');
    lc.fillStyle = '#1b1f22'; lc.fillRect(0, 0, 64, 32);
    lc.fillStyle = '#ff4a3d'; lc.font = '900 28px "Courier New", monospace';
    lc.textAlign = 'center'; lc.textBaseline = 'middle'; lc.fillText('0', 32, 17);
    const digits = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.38), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(led) }));
    digits.position.set(0, moto ? 2.75 : 2.2, moto ? 1.73 : 1.5);
    group.add(digits);

    // 左右各一支紅白柵欄桿（汽車側左桿升起，依街景照）
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) {
      const paint = k % 2 ? M.wallWhite : M.playRed, up = !moto && s < 0;
      if (up) box(0.13, 0.5, 0.1, paint, -0.5, 1.2 + k * 0.5, 0.8);
      else box(0.5, 0.13, 0.1, paint, s * (0.65 + k * 0.5), 1.05, 0.8);
    }

    // 「羅東國小停車場」藍色看板（左側車種圖示，右側場名與收費）
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 256;
    const c = cv.getContext('2d');
    const font = (px) => { c.font = `900 ${px}px "Microsoft JhengHei", "Noto Sans TC", sans-serif`; };
    c.fillStyle = '#1f3f7d'; c.fillRect(0, 0, 512, 256);
    c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.strokeRect(8, 8, 496, 240);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#3f9fd8'; c.fillRect(22, 22, 130, 130);
    c.fillStyle = '#ffffff';
    font(62); c.fillText('P', 60, 64);
    font(40); c.fillText(vehicle, 88, 122);
    font(68); c.fillText('羅東國小', 332, 56); c.fillText('停 車 場', 332, 130);
    font(58); c.fillText('24H', 87, 204);
    c.fillText(moto ? '10 元 / 次' : '40 元 / 時', 332, 206); // 2025-07 街景
    const face = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), face);
    const stand = new THREE.Group();
    stand.position.set(signX, 0, signZ);
    stand.rotation.y = (moto ? -1.443 : -1.163) - group.rotation.y; // 機車看板正對清潭路；汽車看板與後方圍牆平行（老師 2026-12-19 指定）
    notice.position.x = 2.95; // 停車公告並排在藍色看板右邊
    stand.add(notice);
    group.add(stand);
    sign.position.set(0, 2.55, 0);
    stand.add(sign);
    stand.add(box(3.6, 1.9, 0.14, M.metal, 0, 2.55, -0.1));
    for (const s of [-1.3, 1.3]) stand.add(box(0.14, 2.2, 0.14, M.metal, s, 1.1, -0.12));
  }

  // --- 機車停車格、人行道與入口周邊 ---
  buildMotoParking() {
    const M = this.materials;
    const bodies = [M.playRed, M.playBlue, M.wallWhite, M.scooterBlack, M.silverArt, M.scooterPink, M.scooterBlack];
    const flat = (w, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      this.scene.add(m);
    };

    // 機車區地坪：幼兒園遊戲場南邊到汽車車道欄杆，再沿西側圍牆往北
    const area = (pts, mat, y) => {
      const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
      const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      this.scene.add(m);
    };
    area([[-77.4, 39.5], [-81.6, 28.5], [-84.9, 10], [-77.9, 10], [-77.9, 24.2], [-62.3, 24.2], [-62.3, 36.5], [-66, 49.5], [-72.4, 50.1]], M.parkingPave, 0.075);

    const cell = 1.15;
    let n = 0;
    // alongX：車格沿 X 軸並排；否則沿 Z 軸並排。front = 車頭朝向（+1 / -1）
    const row = (alongX, fixed, start, count, front) => {
      const put = (w, d, p, q) => alongX ? flat(w, d, M.lineWhite, p, 0.1, q) : flat(d, w, M.lineWhite, q, 0.1, p);
      for (let i = 0; i <= count; i++) put(0.09, 2.3, start + i * cell, fixed);
      put(count * cell, 0.1, start + count * cell / 2, fixed - front * 1.15);
      for (let i = 0; i < count; i++, n++) {
        if (n % 9 === 4) continue; // 留幾個空格
        const p = start + (i + 0.5) * cell;
        const heading = (alongX ? (front > 0 ? 0 : Math.PI) : front * Math.PI / 2) + Math.sin(n * 2.3) * 0.07;
        this.addScooter(alongX ? p : fixed, alongX ? fixed : p, heading,
          bodies[Math.floor((Math.abs(Math.sin(n * 12.9898 + 1) * 43758.5453) % 1) * bodies.length)]);
      }
    };
    row(true, 31.7, -73.4, 8, -1);
    row(true, 25.6, -73.4, 6, -1); // 幼兒園遊戲場旁
    row(true, 37.1, -72.6, 5, 1);
    row(true, 41.7, -75, 3, -1);
    row(false, -81.4, 10.6, 10, 1);

    // 圍牆外人行道（汽車入口以南的轉角）與草皮
    area([[-64.9, 60.1], [-77.3, 71.9], [-78.6, 82], [-76.6, 88.8], [-44, 88.8], [-44, 86.4], [-54.2, 86.4], [-65.4, 79.4]], M.slate, 0.06);
    area([[-69, 81.2], [-72.5, 86], [-58, 86.6]], M.grass, 0.075);
    for (let i = 0; i < 6; i++) { // 路緣黃色警示桿
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1, 8), M.gateOrange);
      post.position.set(-74.5 + i * 3.6, 0.5, 88.3);
      this.scene.add(post);
    }
    for (const x of [-70.2, -67.4]) this.addTireRack(x, 67.9, Math.PI / 2); // 汽車入口旁人行道，並排兩個（老師 2026-12-19 指定）
  }

  // --- 機車區與汽車車道之間的咖啡色欄杆（依街景照），含方向牌與藍框專用機車格 ---
  // lot：以汽車入口為原點、-Z 指向百齡樓川堂的群組
  buildParkingDivider(lot) {
    const M = this.materials, X = -10, Z1 = -18.6, Z2 = -2.4;
    const box = (w, h, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      lot.add(m);
    };
    const spans = Math.round((Z2 - Z1) / 2.4), step = (Z2 - Z1) / spans;
    for (let i = 0; i <= spans; i++) box(0.13, 1.3, 0.13, M.steelBrown, X, 0.65, Z1 + i * step);
    for (const y of [0.45, 0.8, 1.15]) box(0.08, 0.08, Z2 - Z1, M.steelBrown, X, y, (Z1 + Z2) / 2);

    // 藍底方向牌（面向機車區）
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, 128);
    c.fillStyle = '#1f4fa0'; c.fillRect(6, 6, 500, 116);
    c.fillStyle = '#ffd21f';
    c.beginPath();
    [[24, 64], [84, 20], [84, 48], [150, 48], [150, 80], [84, 80], [84, 108]].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.fill();
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 88px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
    c.fillText('繳費機', 328, 68); // 2025-07 街景
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }));
    sign.position.set(X - 0.14, 0.95, -10);
    sign.rotation.y = -Math.PI / 2;
    lot.add(sign);
    box(0.05, 0.74, 2.84, M.metal, X - 0.1, 0.95, -10);

    // 兩格藍框專用機車格（機車區靠百齡樓側）
    const flat = (w, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, y, z);
      this.scene.add(m);
    };
    for (const z of [26.1, 29.1]) {
      flat(2, 2.8, M.playBlue, -64.3, 0.095, z);
      flat(1.8, 2.6, M.disabledBay, -64.3, 0.1, z);
      flat(0.9, 0.9, M.playBlue, -64.3, 0.105, z);
    }
  }

  // --- 汽車入口右側花圃（依街景照）：大石頭、灌木與星球主題雕塑 ---
  buildParkingGarden() {
    const M = this.materials;
    const add = (geo, mat, x, y, z, sy = 1) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.y = sy;
      m.castShadow = true;
      this.scene.add(m);
      return m;
    };
    const pts = [[-64.4, 70.6], [-62.4, 69.6], [-60.6, 71.2], [-60.2, 73.6], [-60.2, 81.2], [-64.4, 78.6]];
    const bed = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)))), M.grass);
    bed.rotation.x = -Math.PI / 2;
    bed.position.y = 0.1;
    this.scene.add(bed);
    pts.forEach(([x, z], i) => { // 石緣
      const [x2, z2] = pts[(i + 1) % pts.length], len = Math.hypot(x2 - x, z2 - z);
      add(new THREE.BoxGeometry(0.22, 0.26, len), M.washStone, (x + x2) / 2, 0.13, (z + z2) / 2).rotation.y = Math.atan2(x2 - x, z2 - z);
    });
    add(new THREE.DodecahedronGeometry(1.1, 1), M.washStone, -62.4, 0.65, 72.4, 0.75);
    for (const [x, z, r] of [[-63.6, 73.6, 0.5], [-61, 73.8, 0.5], [-62.6, 74.4, 0.45], [-61.2, 79.2, 0.55], [-63.4, 78, 0.5]]) {
      add(new THREE.DodecahedronGeometry(r, 1), M.bamboo, x, r * 0.75, z);
    }
    // 彩繪石柱頂著大小星球
    add(new THREE.CylinderGeometry(0.42, 0.62, 2.8, 10), M.concrete, -62.2, 1.45, 76);
    for (const [dx, dy, dz, r, mat] of [[0, 3.35, 0, 0.62, M.scooterPink], [-1.15, 3.55, -0.3, 0.46, M.playBlue], [1.05, 3.6, 0.25, 0.4, M.gateOrange],
      [-1.8, 3.2, 0.1, 0.28, M.playRed], [1.75, 3.35, -0.1, 0.32, M.disabledBay], [0.35, 4.15, 0.1, 0.24, M.playYellow]]) {
      add(new THREE.SphereGeometry(r, 18, 12), mat, -62.2 + dx, dy, 76 + dz);
    }
    const arm = add(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 6), M.metal, -62.2, 3.4, 76);
    arm.rotation.z = Math.PI / 2;
  }

  addTireRack(x, z, turn = 0, scale = 1) {
    const M = this.materials, rack = new THREE.Group();
    rack.position.set(x, 0, z);
    rack.rotation.y = turn;
    if (scale !== 1) rack.scale.setScalar(scale);
    this.scene.add(rack);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.12), M.steelBrown);
      leg.position.set(s * 1.1, 0.75, 0);
      rack.add(leg);
    }
    [M.gateOrange, M.concrete, M.roofWaveGreen, M.playBlue, M.scooterPink].forEach((mat, i) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 8, 16), mat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(-0.7 + i * 0.36, 1.25, 0);
      rack.add(ring);
    });
  }

  // --- 汽車停車場：依街景規畫——車道正對百齡樓川堂，左側沿欄杆一整排，右側為科學館前一排與百齡樓牆邊 ---
  buildCarParking() {
    const M = this.materials, gate = BUILDINGS.find(b => b.id === 'gate_market');
    const paints = [M.wallWhite, M.silverArt, M.scooterBlack, M.wallWhite, M.playBlue, M.scooterBlack, M.playRed, M.silverArt];
    const lot = new THREE.Group();
    lot.position.set(gate.x, 0, gate.z);
    lot.rotation.y = gate.rotationY;
    this.scene.add(lot);
    lot.updateMatrixWorld(true);
    this.buildParkingDivider(lot);
    this.buildParkingGarden();

    const line = (parent, w, d, x, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M.lineWhite);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.1, z);
      parent.add(m);
    };
    let n = 0;
    // parent 為 lot 時座標以車道為準；alongX：車格沿 X 軸並排（車頭朝 ±Z），否則沿 Z 軸並排（車頭朝 ±X）
    const row = (parent, alongX, fixed, start, count, pitch, heading, empty = []) => {
      for (let i = 0; i <= count; i++) {
        const p = start + i * pitch;
        if (alongX) line(parent, 0.16, 5, p, fixed); else line(parent, 5, 0.16, fixed, p);
      }
      for (let i = 0; i < count; i++, n++) {
        if (empty.includes(i)) continue;
        const p = start + (i + 0.5) * pitch, tilt = Math.sin(n * 1.9) * 0.03;
        let x = alongX ? p : fixed, z = alongX ? fixed : p, turn = heading + tilt;
        if (parent !== this.scene) { // 車格畫在旋轉過的群組裡，車子換算回世界座標
          const r = parent.rotation.y, c = Math.cos(r), s = Math.sin(r);
          [x, z] = [parent.position.x + x * c + z * s, parent.position.z - x * s + z * c];
          turn += r;
        }
        this.addCar(x, z, turn, paints[(n * 3) % paints.length]);
      }
    };
    row(lot, false, -7.1, -18.6, 6, 2.5, Math.PI / 2);            // 車道左側沿欄杆一整排，車頭朝車道
    n += 2;
    row(this.scene, false, -52.3, 63.3, 7, 2.9, -Math.PI / 2); // 科學館前（北邊留給通往恐龍門的道路，老師 2026-12-19 指定）
    row(this.scene, true, 49.7, -42.4, 7, 2.8, 0);        // 百齡樓南翼牆邊


    // 體育館西側牆邊一排（與牆面平行，南端留空給兩扇側門；老師 2026-12-19 指定）
    const gym = BUILDINGS.find(b => b.id === 'gymnasium'), side = new THREE.Group();
    side.position.set(gym.x, 0, gym.z);
    side.rotation.y = gym.rotationY;
    this.scene.add(side);
    row(side, false, -gym.w / 2 - 2.9, -5.6, 7, 2.65, -Math.PI / 2); // 沿牆排滿

    // 出口車道一台車，停在柵欄前準備出場（老師 2026-12-19 指定）
    const out = lot.localToWorld(new THREE.Vector3(-2.4, 0, -4.6));
    this.addCar(out.x, out.z, gate.rotationY, M.playRed);

    // 車道箭頭（朝百齡樓川堂）
    line(lot, 0.4, 3, 2.2, -13);
    const head = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([
      new THREE.Vector2(-0.95, 0), new THREE.Vector2(0.95, 0), new THREE.Vector2(0, 1.7)
    ])), M.lineWhite);
    head.rotation.x = -Math.PI / 2;
    head.position.set(2.2, 0.1, -14.5);
    lot.add(head);
  }

  // 一台簡化休旅車（車頭朝自身 +Z）
  addCar(x, z, heading, paint) {
    const M = this.materials, car = new THREE.Group();
    car.position.set(x, 0.08, z);
    car.rotation.y = heading;
    const add = (geo, mat, px = 0, py = 0, pz = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(px, py, pz);
      m.castShadow = true;
      car.add(m);
      return m;
    };
    // 側面輪廓（長度方向, 高度）往寬度方向拉伸
    const profile = (pts, width) => {
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b))), { depth: width, bevelEnabled: false });
      g.rotateY(-Math.PI / 2);
      g.translate(width / 2, 0, 0);
      return g;
    };
    add(profile([[-2.15, 0.36], [2.1, 0.36], [2.16, 0.78], [1.98, 0.96], [0.95, 1.08], [-2.0, 1.1], [-2.18, 0.9]], 1.76), paint);
    add(profile([[-1.92, 1.08], [1.0, 1.08], [0.34, 1.58], [-1.55, 1.6]], 1.54), M.carGlass);
    add(new THREE.BoxGeometry(1.5, 0.08, 1.86), paint, 0, 1.62, -0.6);
    for (const wx of [-0.8, 0.8]) for (const wz of [-1.32, 1.32]) {
      add(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 14), M.scooterBlack, wx, 0.35, wz).rotation.z = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.19, 0.19, 0.27, 10), M.silverArt, wx, 0.35, wz).rotation.z = Math.PI / 2;
    }
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(0.42, 0.16, 0.08), M.wallWhite, s * 0.6, 0.8, 2.12);   // 頭燈
      add(new THREE.BoxGeometry(0.34, 0.18, 0.08), M.playRed, s * 0.66, 0.88, -2.16);  // 尾燈
      add(new THREE.BoxGeometry(0.16, 0.14, 0.2), paint, s * 0.96, 1.12, 0.62);        // 後視鏡
    }
    add(new THREE.BoxGeometry(0.9, 0.18, 0.06), M.scooterBlack, 0, 0.6, 2.14);         // 水箱罩
    this.scene.add(car);
  }

  // 一台簡化機車（車頭朝自身 +Z）
  addScooter(x, z, heading, bodyMat) {
    const bike = new THREE.Group();
    bike.position.set(x, 0.1, z);
    bike.rotation.y = heading;
    const add = (geo, mat, px, py, pz, rx = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(px, py, pz);
      m.rotation.x = rx;
      m.castShadow = true;
      bike.add(m);
      return m;
    };
    const dark = this.materials.scooterBlack;
    for (const wz of [-0.68, 0.72]) add(new THREE.CylinderGeometry(0.27, 0.27, 0.15, 12), dark, 0, 0.27, wz).rotation.z = Math.PI / 2;
    add(new THREE.BoxGeometry(0.34, 0.12, 0.7), bodyMat, 0, 0.36, 0.12);           // 踏板
    add(new THREE.BoxGeometry(0.4, 0.4, 0.85), bodyMat, 0, 0.62, -0.5);            // 車身
    add(new THREE.BoxGeometry(0.36, 0.12, 0.82), dark, 0, 0.88, -0.42);            // 坐墊
    add(new THREE.BoxGeometry(0.46, 0.72, 0.13), bodyMat, 0, 0.72, 0.52, -0.22);   // 前擋板
    add(new THREE.BoxGeometry(0.3, 0.2, 0.24), bodyMat, 0, 1.1, 0.46);             // 車頭
    add(new THREE.BoxGeometry(0.72, 0.06, 0.06), dark, 0, 1.17, 0.36);             // 把手
    this.scene.add(bike);
  }

  // --- 超醒目、大體積 3D 動物雕塑產生器 ---
  createAnimalSculpture(gateId) {
    const group = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.3 });
    const blueMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.2, metalness: 0.3 });
    const greenMat = new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.3 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.25 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.25 });
    const grayMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.35 });
    const pinkMat = new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.25 });

    if (gateId === 'gate_rabbit') {
      // 🐰 白兔門：巨大萌萌立體大白兔
      const body = new THREE.Mesh(new THREE.SphereGeometry(2.0, 20, 20), whiteMat);
      body.position.y = 1.8;
      body.castShadow = true;
      group.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 20), whiteMat);
      head.position.set(0, 3.8, 0);
      head.castShadow = true;
      group.add(head);

      for (let ox of [-0.65, 0.65]) {
        const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 2.6, 16), whiteMat);
        ear.position.set(ox, 5.6, 0);
        ear.rotation.z = ox > 0 ? -0.18 : 0.18;
        ear.castShadow = true;
        group.add(ear);

        const innerEar = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.0, 0.1), pinkMat);
        innerEar.position.set(ox, 5.5, 0.32);
        innerEar.rotation.z = ox > 0 ? -0.18 : 0.18;
        group.add(innerEar);
      }

      for (let ox of [-0.45, 0.45]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), pinkMat);
        eye.position.set(ox, 4.0, 1.4);
        group.add(eye);
      }

      const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.8, 12), orangeMat);
      carrot.rotation.z = 0.6;
      carrot.position.set(0.6, 2.2, 1.4);
      group.add(carrot);

      return group;
    }

    if (gateId === 'gate_peacock') {
      // 🦚 孔雀門：華麗翠綠開屏孔雀
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 3.2, 16), blueMat);
      body.position.y = 1.8;
      body.castShadow = true;
      group.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 16), blueMat);
      head.position.set(0, 3.8, 0.5);
      head.castShadow = true;
      group.add(head);

      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 8), yellowMat);
      crown.position.set(0, 4.7, 0.5);
      group.add(crown);

      for (let a = -Math.PI * 0.45; a <= Math.PI * 0.45; a += Math.PI * 0.11) {
        const feather = new THREE.Mesh(new THREE.ConeGeometry(0.55, 4.2, 8), greenMat);
        feather.position.set(Math.sin(a) * 2.2, 3.2 + Math.cos(a) * 1.8, -0.6);
        feather.rotation.z = -a;
        feather.castShadow = true;
        group.add(feather);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), yellowMat);
        eye.position.set(Math.sin(a) * 3.4, 3.8 + Math.cos(a) * 2.6, -0.4);
        group.add(eye);
      }
      return group;
    }

    if (gateId === 'gate_koala') {
      // 🐨 無尾熊門：巨大呆萌無尾熊
      const body = new THREE.Mesh(new THREE.SphereGeometry(2.0, 20, 20), grayMat);
      body.position.y = 1.8;
      body.castShadow = true;
      group.add(body);

      const head = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 20), grayMat);
      head.position.set(0, 3.8, 0);
      head.castShadow = true;
      group.add(head);

      for (let ox of [-1.4, 1.4]) {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 16), grayMat);
        ear.position.set(ox, 4.6, 0);
        ear.castShadow = true;
        group.add(ear);

        const innerEar = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 12), whiteMat);
        innerEar.position.set(ox * 0.9, 4.6, 0.35);
        group.add(innerEar);
      }

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), darkMat);
      nose.scale.set(0.9, 1.3, 0.8);
      nose.position.set(0, 3.6, 1.45);
      group.add(nose);

      return group;
    }

    if (gateId === 'gate_dolphin') {
      // 🐬 海豚門：巨大蔚藍躍水海豚
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.5, 4.8, 20), blueMat);
      body.rotation.z = Math.PI * 0.38;
      body.position.set(0, 2.6, 0);
      body.castShadow = true;
      group.add(body);

      const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.1, 4.2, 16), whiteMat);
      belly.rotation.z = Math.PI * 0.38;
      belly.position.set(0.2, 2.2, 0);
      group.add(belly);

      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.8, 6), blueMat);
      fin.position.set(-0.4, 3.8, 0);
      fin.rotation.z = -0.4;
      group.add(fin);

      const tailFin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 0.8), blueMat);
      tailFin.position.set(-1.8, 1.1, 0);
      tailFin.rotation.z = 0.4;
      group.add(tailFin);

      return group;
    }

    if (gateId === 'gate_dinosaur') {
      // 🦖 恐龍門：霸氣亮綠暴龍
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.8, 3.6), greenMat);
      body.position.y = 2.0;
      body.castShadow = true;
      group.add(body);

      const head = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 2.4), greenMat);
      head.position.set(0, 4.0, 1.5);
      head.castShadow = true;
      group.add(head);

      for (let z of [-1.2, -0.4, 0.4, 1.2]) {
        const spine = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 4), yellowMat);
        spine.position.set(0, 3.9, z);
        spine.castShadow = true;
        group.add(spine);
      }

      for (let ox of [-0.95, 0.95]) {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 12), yellowMat);
        eye.position.set(ox, 4.2, 1.8);
        group.add(eye);
      }

      return group;
    }

    if (gateId === 'gate_penguin') {
      // 🐧 企鵝門：圓滾滾大企鵝
      const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.5, 3.6, 20), darkMat);
      body.position.y = 1.8;
      body.castShadow = true;
      group.add(body);

      const belly = new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 16), whiteMat);
      belly.position.set(0, 1.7, 0.6);
      group.add(belly);

      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.0, 8), orangeMat);
      beak.rotation.x = Math.PI / 2;
      beak.position.set(0, 3.0, 1.35);
      group.add(beak);

      for (let ox of [-1.4, 1.4]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 0.8), darkMat);
        wing.position.set(ox, 2.2, 0);
        wing.rotation.z = ox > 0 ? -0.2 : 0.2;
        group.add(wing);
      }

      return group;
    }

    // 清潭路正大門與民族路大門（巨幅純金校徽）
    if (gateId === 'gate_new' || gateId === 'gate_minzu') {
      const emblem = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.4, 32), yellowMat);
      emblem.rotation.x = Math.PI / 2;
      emblem.position.y = 2.0;
      emblem.castShadow = true;
      group.add(emblem);
      return group;
    }

    return null;
  }

  // --- 實景特色校園地標：附設幼兒園遊戲場、孔雀門溜滑梯、中庭原民竹木屋、百齡樓前庭銀色公共藝術 ---
  buildRealCampusLandmarks() {
    // 1. 附設幼兒園遊戲場（百齡樓西側，對應實景照：1F 弧形室外延伸走廊＋純紅圓角跑道＋草皮小土丘＋L 形彩色鉛筆圍欄）
    const kgGroup = new THREE.Group();
    kgGroup.position.set(-71.2, 0.09, 16.8);

    // 依實景照：純紅色大圓角跑道 ＋ 內圈人工草皮迷你球場白線 ＋ 靠北側自然草皮小土丘
    const roundedRectMesh = (w, d, r, mat, y) => {
      const hw = w / 2, hd = d / 2, rr = Math.min(r, hw, hd);
      const sh = new THREE.Shape();
      sh.moveTo(-hw + rr, -hd);
      sh.lineTo(hw - rr, -hd);
      sh.quadraticCurveTo(hw, -hd, hw, -hd + rr);
      sh.lineTo(hw, hd - rr);
      sh.quadraticCurveTo(hw, hd, hw - rr, hd);
      sh.lineTo(-hw + rr, hd);
      sh.quadraticCurveTo(-hw, hd, -hw, hd - rr);
      sh.lineTo(-hw, -hd + rr);
      sh.quadraticCurveTo(-hw, -hd, -hw + rr, -hd);
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      m.receiveShadow = true;
      kgGroup.add(m);
      return m;
    };
    roundedRectMesh(11.6, 14.0, 4.2, this.materials.kindergartenRed, 0);
    roundedRectMesh(8.6, 11.0, 2.8, this.materials.artificialTurfLight, 0.02);

    // 內圈人工草皮上的白色迷你球場標線（南半部：外框、中線、中圈、兩端半圓）
    const courtLine = (pts) => kgGroup.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts.map(([x, z]) => new THREE.Vector3(x, 0.035, z))),
      this.materials.lineWhite
    ));
    const cw = 3.1, cz1 = -0.5, cz2 = 4.4, cmz = (cz1 + cz2) / 2;
    courtLine([[-cw, cz1], [cw, cz1], [cw, cz2], [-cw, cz2], [-cw, cz1]]); // 外框
    courtLine([[-cw, cmz], [cw, cmz]]); // 中線
    const arcPts = (cx, cz, r, a0, a1, n = 24) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const a = a0 + (a1 - a0) * (i / n);
        return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
      });
    courtLine(arcPts(0, cmz, 0.85, 0, Math.PI * 2, 28)); // 中圈
    courtLine(arcPts(0, cz1, 1.25, 0, Math.PI, 20));      // 北端半圓
    courtLine(arcPts(0, cz2, 1.25, Math.PI, Math.PI * 2, 20)); // 南端半圓

    // 幼兒園特色草皮小土丘（靠北側自然緩坡，對應實景照）
    const mound = new THREE.Mesh(new THREE.SphereGeometry(2.0, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), this.materials.artificialTurf);
    mound.scale.set(1.1, 0.52, 1.0);
    mound.position.set(0.2, 0.02, -3.0);
    mound.castShadow = true;
    mound.receiveShadow = true;
    kgGroup.add(mound);

    // 百齡樓 1F 教室室外延伸半戶外弧形走廊（緊貼百齡樓西牆 x = -62 → local x = 9.2）
    const ext = new THREE.Group();
    ext.position.set(9.2, 0, 0);
    kgGroup.add(ext);
    const extBox = (w, h, d, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      ext.add(m);
      return m;
    };
    // 走廊地坪
    extBox(2.9, 0.14, 13.4, this.materials.concrete, -1.45, 0.07, 0);
    // 弧形洗石子 1F 延伸屋簷與女兒牆（靠遊戲場側帶弧度）
    const roofSh = new THREE.Shape();
    roofSh.moveTo(0, -6.7);
    roofSh.lineTo(-2.4, -6.7);
    roofSh.quadraticCurveTo(-3.35, 0, -2.4, 6.7);
    roofSh.lineTo(0, 6.7);
    roofSh.closePath();
    const roofSlab = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roofSh, { depth: 0.72, bevelEnabled: false }),
      this.materials.washStone
    );
    roofSlab.rotation.x = Math.PI / 2;
    roofSlab.position.y = 3.55;
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    ext.add(roofSlab);
    // 屋簷下白色水泥腰帶＋頂部不鏽鋼安全欄杆
    const band = new THREE.Mesh(
      new THREE.ExtrudeGeometry(roofSh, { depth: 0.28, bevelEnabled: false }),
      this.materials.washStoneLight
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 3.12;
    ext.add(band);
    const railPts = Array.from({ length: 19 }, (_, i) => {
      const t = i / 18, z = -6.5 + t * 13.0;
      const x = -2.35 - 0.55 * Math.sin(t * Math.PI);
      return new THREE.Vector3(x, 3.85, z);
    });
    ext.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 24, 0.035, 6), this.materials.silverArt));
    // 4 根走廊柱子（下半紅磚＋上半洗石子）與綠色小雨遮
    for (const [cz, cx] of [[-5.6, -2.45], [-1.9, -2.75], [1.9, -2.75], [5.6, -2.45]]) {
      extBox(0.42, 1.3, 0.42, this.materials.redBrick, cx, 0.65, cz);
      extBox(0.42, 1.85, 0.42, this.materials.washStone, cx, 2.22, cz);
    }
    extBox(0.9, 0.45, 1.35, this.materials.roofWaveGreen, -2.95, 2.55, 5.2); // 轉角綠色小雨遮

    // L 形彩色鉛筆圍欄（西側＋南側一整圈，緊鄰機車停車場）
    const pencilMats = [this.materials.playRed, this.materials.playYellow, this.materials.playBlue, this.materials.roofWaveGreen, this.materials.wallWhite];
    const addPencilRow = (x1, z1, x2, z2) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      const count = Math.max(2, Math.round(len / 0.65));
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.35, 8), pencilMats[i % pencilMats.length]);
        post.position.set(x1 + (x2 - x1) * t, 0.675, z1 + (z2 - z1) * t);
        post.castShadow = true;
        kgGroup.add(post);
      }
      const ang = Math.atan2(x2 - x1, z2 - z1);
      for (const y of [0.35, 1.05]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, len), this.materials.silverArt);
        bar.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
        bar.rotation.y = ang;
        kgGroup.add(bar);
      }
    };
    addPencilRow(-6.2, -6.9, -6.2, 7.3); // 西側整排
    addPencilRow(-6.2, 7.3, 9.2, 7.3);   // 南側整排接到百齡樓西牆
    this.scene.add(kgGroup);

    // 2. 孔雀門內側大型彩色溜滑梯遊戲場（對應 IMG_3734，涵育樓與迎曦樓之間西側草地）
    const westPlay = new THREE.Group();
    westPlay.position.set(-54, 0.08, -60);

    const wpBase = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), this.materials.pave);
    wpBase.rotation.x = -Math.PI / 2;
    wpBase.receiveShadow = true;
    westPlay.add(wpBase);

    const wpMain = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.6, 2.2), this.materials.playYellow);
    wpMain.position.set(0, 1.4, 0);
    wpMain.castShadow = true;
    westPlay.add(wpMain);

    const wpDome = new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.materials.playBlue);
    wpDome.position.set(-1.2, 2.7, 0);
    westPlay.add(wpDome);

    for (let sx of [-2.8, 2.8]) {
      const sl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 1.0), this.materials.playRed);
      sl.position.set(sx, 1.0, 0.6);
      sl.rotation.z = sx > 0 ? -0.62 : 0.62;
      westPlay.add(sl);
    }
    this.scene.add(westPlay);

    // 3. 泰雅族傳統「家屋」（依學校實景照重製：橫放堆疊積木式原木厚牆＋圓木立柱人字樑＋平緩竹條雙斜屋頂＋屋前儲放竹竿與翠綠竹叢）
    const houseMeta = BUILDINGS.find(item => item.id === 'atayal_house') || { id: 'atayal_house', name: '家屋' };
    const cabin = new THREE.Group();
    cabin.userData = { id: 'atayal_house', name: houseMeta.name };
    cabin.position.set(-22, 0, -35);

    const logDarkMat = new THREE.MeshToonMaterial({ color: '#5c3c24' });
    const logMidMat = new THREE.MeshToonMaterial({ color: '#7a5233' });
    const bambooDryMat = new THREE.MeshToonMaterial({ color: '#9c7a4c' });

    const hw = 7.0, hd = 5.0, hh = 2.4;

    // 內核暗影量體（確保縫隙不透光＋點選互動主體）
    const coreWall = new THREE.Mesh(new THREE.BoxGeometry(hw - 0.3, hh, hd - 0.3), logDarkMat);
    coreWall.position.y = hh / 2;
    coreWall.castShadow = true;
    coreWall.receiveShadow = true;
    coreWall.userData = { ...houseMeta };
    cabin.add(coreWall);
    this.interactiveObjects.push(coreWall);

    // 四面橫放堆疊「積木式圓木厚牆」（6 層圓木條）
    for (let ly = 0.25; ly <= hh - 0.15; ly += 0.42) {
      for (let side of [-1, 1]) {
        const fLog = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, hw + 0.1, 8), logMidMat);
        fLog.rotation.z = Math.PI / 2;
        fLog.position.set(0, ly, side * (hd / 2 - 0.1));
        cabin.add(fLog);

        const sLog = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, hd + 0.1, 8), logDarkMat);
        sLog.rotation.x = Math.PI / 2;
        sLog.position.set(side * (hw / 2 - 0.1), ly, 0);
        cabin.add(sLog);
      }
    }

    // 6 根粗壯直立原木角柱與中柱
    for (let px of [-hw / 2, 0, hw / 2]) {
      for (let pz of [-hd / 2, hd / 2]) {
        const colH = (px === 0) ? hh + 0.95 : hh + 0.2;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, colH, 8), logDarkMat);
        post.position.set(px, colH / 2, pz);
        post.castShadow = true;
        cabin.add(post);
      }
    }

    // 前後山牆斜向人字原木大樑（實景照最醒目的屋架特徵）
    const ridgeY = hh + 1.05;
    const roofHalfW = hw / 2 + 0.55;
    const slopeLen = Math.hypot(roofHalfW, ridgeY - hh);
    const slopeAng = Math.atan2(ridgeY - hh, roofHalfW);

    for (let side of [-1, 1]) {
      // 平緩雙斜坡深褐木竹屋頂（沿 X 左右雙坡，對應實景正面看到的人字山牆！）
      const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.16, hd + 1.1), logDarkMat);
      roofSlab.position.set(side * (roofHalfW / 2), hh + (ridgeY - hh) / 2 + 0.12, 0);
      roofSlab.rotation.z = -side * slopeAng;
      roofSlab.castShadow = true;
      cabin.add(roofSlab);

      // 屋頂上整齊等距排列的圓竹壓條（每 0.75m 一條）
      for (let rz = -hd / 2 - 0.4; rz <= hd / 2 + 0.4; rz += 0.75) {
        const bambooRib = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, slopeLen + 0.25, 6), bambooDryMat);
        bambooRib.rotation.z = Math.PI / 2 - side * slopeAng;
        bambooRib.position.set(side * (roofHalfW / 2), hh + (ridgeY - hh) / 2 + 0.24, rz);
        cabin.add(bambooRib);
      }

      // 前後簷人字斜向粗原木樑
      for (let pz of [-hd / 2 - 0.05, hd / 2 + 0.05]) {
        const rBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, slopeLen, 6), logMidMat);
        rBeam.rotation.z = Math.PI / 2 - side * slopeAng;
        rBeam.position.set(side * (roofHalfW / 2), hh + (ridgeY - hh) / 2 - 0.02, pz);
        cabin.add(rBeam);
      }
    }

    // 屋脊交叉原木壓樑
    const ridgeLog = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, hd + 1.3, 8), logDarkMat);
    ridgeLog.rotation.x = Math.PI / 2;
    ridgeLog.position.set(0, ridgeY + 0.16, 0);
    cabin.add(ridgeLog);

    // 屋前下方橫放堆疊的長竹竿儲料堆（實景照前景特徵）
    for (let bi = 0; bi < 3; bi++) {
      const stackLog = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, hw + 0.6, 8), bambooDryMat);
      stackLog.rotation.z = Math.PI / 2;
      stackLog.position.set(0, 0.18 + bi * 0.22, hd / 2 + 0.55 - bi * 0.12);
      cabin.add(stackLog);
    }

    // 屋前翠綠細竹叢植栽（實景照前景竹叢）
    for (let bx = -2.4; bx <= 2.4; bx += 0.6) {
      const stalkH = 1.65 + (Math.abs(bx) % 0.7) * 0.5;
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, stalkH, 5), this.materials.bamboo);
      stalk.position.set(bx, stalkH / 2, hd / 2 + 0.95);
      cabin.add(stalk);

      const leafCluster = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), this.materials.treeLight);
      leafCluster.position.set(bx, stalkH * 0.85, hd / 2 + 0.95);
      cabin.add(leafCluster);
    }

    this.scene.add(cabin);
  }

  // --- 高聳大王椰子樹生成器（羅東國小中庭與百齡樓／校友館前最具代表性植栽） ---
  buildPalmTree(x, z, height = 11.5) {
    const palm = new THREE.Group();
    palm.position.set(x, 0, z);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.42, height, 10),
      this.materials.palmTrunk
    );
    trunk.position.y = height / 2;
    trunk.castShadow = true;
    palm.add(trunk);

    const crownShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.28, 1.6, 10),
      this.materials.palmLeaf
    );
    crownShaft.position.y = height + 0.6;
    palm.add(crownShaft);

    const frondGeo = createPalmFrond(4.8);
    for (let i = 0; i < 11; i++) {
      const ang = (i * Math.PI * 2) / 11;
      const frond = new THREE.Mesh(frondGeo, this.materials.palmLeaf);
      frond.position.set(0, height + 1.3, 0);
      frond.rotation.y = ang;
      frond.scale.setScalar(i % 2 ? 1 : 0.86);
      frond.castShadow = true;
      palm.add(frond);
    }

    this.scene.add(palm);
  }

  // --- 依空照與實景植被分佈佈設層次綠樹與大王椰子樹 ---
  buildTrees() {
    // 羅東國小招牌高聳大王椰子樹（百齡樓中庭 IMG_3750、校友館前 IMG_3749、涵育樓旁 IMG_3729）
    const palmPositions = [
      { x: -20.5, z: 11, h: 12.5 },
      { x: -12, z: 26, h: 11.8 },
      { x: -30, z: 12, h: 10.5 },
      { x: -16, z: 18, h: 12.0 },
      { x: 2.5, z: -15, h: 10.2 }, // 校友館正面左前方大王椰子（IMG_3749）
      { x: 2.5, z: 5, h: 11.0 },
      { x: -9, z: -56, h: 13.0 },  // 涵育樓側大王椰子（IMG_3729）
      { x: -30, z: -46, h: 11.5 } // 移開走廊路徑旁的大王椰子樹
    ];
    palmPositions.forEach(p => this.buildPalmTree(p.x, p.z, p.h));

    const treePositions = [];

    // 1. 操場西側與中庭綠帶樹群（避開司令台 X:22~30, Z:24~44 與圓形涼亭）
    for (let z of [-2, 9, 20, 52]) {
      treePositions.push({ x: 26, z, scale: 1.25 + (z % 2) * 0.1 });
    }

    // 2. 操場東緣南昌街圍籬林蔭
    for (let z = 0; z <= 70; z += 14) {
      treePositions.push({ x: 80, z, scale: 1.15 });
    }

    // 3. 操場北側綠草坪樹群（置於草坪內側，避開北側圍牆與轉角，絕不穿透圍欄）
    for (let x of [38, 48]) {
      treePositions.push({ x, z: -12, scale: 1.15 });
    }

    // 4. 西界清潭路西段與迎曦樓西側林蔭道（停在幼兒園運動場北側，不進跑道）
    for (let z = -50; z <= 0; z += 12) {
      treePositions.push({ x: -75, z, scale: 1.2 + (z % 3) * 0.08 });
    }

    // 5. 百齡樓與迎曦樓迎風中庭花園造景樹（移除原穿透走廊之 Z:-35 樹木）
    // 風雨操場範圍內不種樹，兩棵移到球場西側草地
    treePositions.push({ x: -45, z: -10, scale: 1.3 });
    treePositions.push({ x: -45, z: 1, scale: 1.3 });
    treePositions.push({ x: -8, z: 37, scale: 1.2 });

    // 5b. 清潭路新大門迎賓林蔭大道兩側茂密行道樹群（實景圖 2/4/6）
    for (let pt of [
      { x: -1.5, z: -56, scale: 1.35 },
      { x: -4.0, z: -44, scale: 1.4 },
      { x: -7.5, z: -34, scale: 1.3 },
      { x: 9.5, z: -53, scale: 1.35 },
      { x: 7.5, z: -41, scale: 1.4 },
      { x: 5.5, z: -30, scale: 1.3 }
    ]) {
      treePositions.push(pt);
    }

    // 6b. 機車停車場外人行道的行道樹（依街景照）
    treePositions.push({ x: -68.6, z: 84.4, scale: 0.85 }, { x: -62, z: 85.4, scale: 0.8 }, { x: -70, z: 76.5, scale: 0.9 });

    // 6c. 尊親精神堡壘小廣場
    treePositions.push({ x: -80.4, z: -3, scale: 0.8 }, { x: -80.6, z: 7.6, scale: 0.75 });

    // 校門、遮雨走廊與圍牆淨空防護（嚴格禁止長樹與穿透結構）
    const gates = BUILDINGS.filter(b => b.category === "gate");
    const walkwaySegments = [
      [{ x: -29.4, z: -49.1 }, { x: -35.3, z: -39.7 }],
      [{ x: -53.9, z: -15 }, { x: -52.6, z: 8.5 }],
      [{ x: -41.9, z: -20.4 }, { x: -35.7, z: -42.5 }],
      [{ x: -19.6, z: 43.5 }, { x: -5.5, z: 58 }],
      [{ x: 13, z: 10 }, { x: 13, z: 58 }]
    ];

    const fenceAvoidance = [
      { x1: 15, z1: -66, x2: 61, z2: -20 },
      { x1: 61, z1: -20, x2: 81, z2: -14 },
      { x1: 81, z1: -14, x2: 86, z2: 79 },
      { x1: -74, z1: -54, x2: -39, z2: -84 },
      { x1: -39, z1: -84, x2: 15, z2: -66 }
    ];

    function distToSegment(px, pz, ax, az, bx, bz) {
      const l2 = (bx - ax) * (bx - ax) + (bz - az) * (bz - az);
      if (l2 === 0) return Math.hypot(px - ax, pz - az);
      let t = ((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / l2;
      t = Math.max(0, Math.min(1, t));
      return Math.hypot(px - (ax + t * (bx - ax)), pz - (az + t * (bz - az)));
    }

    // 球場、幼兒園運動場與各棟建築：樹冠不得伸入
    const solidIds = ["wind_rain_court", "hanyu", "yingxi", "xiaoyou", "bailing", "gymnasium", "science"];
    const solids = [
      ...BUILDINGS.filter(b => solidIds.includes(b.id)),
      { x: -70, z: 14.5, w: 14, d: 18, rotationY: 0 } // 幼兒園運動場（老師 2026-12-19 指定不種樹）
    ];
    const distToFootprint = (px, pz, b) => {
      const c = Math.cos(b.rotationY || 0), s = Math.sin(b.rotationY || 0);
      const dx = px - b.x, dz = pz - b.z;
      return Math.hypot(
        Math.max(0, Math.abs(dx * c - dz * s) - b.w / 2),
        Math.max(0, Math.abs(dx * s + dz * c) - b.d / 2)
      );
    };

    const safeTrees = treePositions.filter(pos => {
      // 0. 樹冠不伸入球場與建築
      if (solids.some(b => distToFootprint(pos.x, pos.z, b) < 2.4 * pos.scale)) {
        console.warn("樹木位置與球場或建築重疊，已略過：", pos);
        return false;
      }
      // 1. 避開所有校門口
      for (let g of gates) {
        const threshold = (g.w / 2) + 3.0;
        if (Math.hypot(pos.x - g.x, pos.z - g.z) < threshold) return false;
      }
      // 2. 避開所有棟際走廊路段（寬度 2.4 米，保留 2.8 米淨空距離）
      for (let seg of walkwaySegments) {
        if (distToSegment(pos.x, pos.z, seg[0].x, seg[0].z, seg[1].x, seg[1].z) < 2.8) {
          return false;
        }
      }
      // 3. 避開外圍圍牆（圍牆 3.2 米內嚴格禁止長樹，杜絕穿透圍欄）
      for (let f of fenceAvoidance) {
        if (distToSegment(pos.x, pos.z, f.x1, f.z1, f.x2, f.z2) < 3.2) {
          return false;
        }
      }
      return true;
    });

    safeTrees.forEach((pos, idx) => {
      const tree = new THREE.Group();
      tree.position.set(pos.x, 0, pos.z);

      const trunkGeo = new THREE.CylinderGeometry(0.38 * pos.scale, 0.52 * pos.scale, 3.2 * pos.scale, 8);
      const trunk = new THREE.Mesh(trunkGeo, this.materials.trunk);
      trunk.position.y = 1.6 * pos.scale;
      trunk.castShadow = true;
      tree.add(trunk);

      const mat = (idx % 2 === 0) ? this.materials.treeFoliage : this.materials.treeLight;
      const foliageGeo1 = new THREE.DodecahedronGeometry(2.4 * pos.scale, 1);
      const foliage1 = new THREE.Mesh(foliageGeo1, mat);
      foliage1.position.y = 4.2 * pos.scale;
      foliage1.castShadow = true;
      tree.add(foliage1);

      const foliageGeo2 = new THREE.DodecahedronGeometry(1.7 * pos.scale, 1);
      const foliage2 = new THREE.Mesh(foliageGeo2, this.materials.treeAccent);
      foliage2.position.set(0.35 * pos.scale, 5.1 * pos.scale, 0.2 * pos.scale);
      foliage2.castShadow = true;
      tree.add(foliage2);

      this.scene.add(tree);
    });
  }
}
