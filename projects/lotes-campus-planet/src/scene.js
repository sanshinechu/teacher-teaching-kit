// 羅東國小 3D 場景管理器：翠綠草地基座、清晰日照陰影與卡通 Toon 質感
import * as THREE from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { ToonPost, LEAF_CUT_GLSL } from './toon_post.js?v=20261221p82';
import { applyTextures, createToonRamp, createSkyTexture } from './textures.js?v=20261221p82';

export class CampusScene {
  constructor(containerElement) {
    this.container = containerElement;
    this.width = containerElement.clientWidth || window.innerWidth;
    this.height = containerElement.clientHeight || window.innerHeight;
    this.isNight = false;

    this.initRenderer();
    this.initScene();
    this.initCamera();
    this.initLights();
    this.initMaterials();
    this.initControls();
    this.initPostProcessing();

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: false, // 抗鋸齒由後製 FXAA 處理
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false; // 場景靜態，需要時才重算（見 requestShadowUpdate）
    this.renderer.shadowMap.needsUpdate = true;
    this.container.appendChild(this.renderer.domElement);
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#dcf0f6');
    this.scene.fog = new THREE.Fog('#dcf0f6', 330, 900); // 遠方地面融進地平線

    this.skyTextures = {};
    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(950, 48, 24),
      new THREE.MeshBasicMaterial({ map: this.getSky(false), side: THREE.BackSide, fog: false, depthWrite: false })
    );
    this.sky.layers.set(1);
    this.sky.renderOrder = -10;
    this.sky.frustumCulled = false;
    this.scene.add(this.sky);
  }

  getSky(isNight) {
    return this.skyTextures[isNight] || (this.skyTextures[isNight] = createSkyTexture(isNight));
  }

  // 主角移動時呼叫，讓陰影重算一次
  requestShadowUpdate() {
    this.renderer.shadowMap.needsUpdate = true;
  }

  initCamera() {
    this.camera = new THREE.PerspectiveCamera(40, this.width / this.height, 1, 1600);
    this.camera.position.copy(this.getStartView().position);
  }

  // 起始視角：從清潭路往南看，新大門正面在前景、全校在後方（老師 2026-12-20 指定）
  getStartView() {
    const target = new THREE.Vector3(-1, 3, -34);
    const offset = new THREE.Vector3(40, 37, -93);
    // 直式螢幕（手機、平板）左右看到的範圍窄，鏡頭要往後退才容得下大門與校舍
    const pullBack = Math.min(1.7, Math.max(1, 1.45 / this.camera.aspect));
    return { target, position: target.clone().addScaledVector(offset, pullBack) };
  }

  initLights() {
    // 1. 環境光
    this.hemiLight = new THREE.HemisphereLight('#e3effa', '#cfccba', 0.6);
    this.scene.add(this.hemiLight);

    // 2. 主陽光（卡通斜射暖陽）
    this.sunLight = new THREE.DirectionalLight('#fff0d2', 0.54);
    this.sunLight.position.set(-140, 160, 85);
    this.sunLight.target.position.set(0, 0, 0);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 600;
    // 範圍收到剛好涵蓋校園，同樣解析度下陰影更清楚
    this.sunLight.shadow.camera.left = -125;
    this.sunLight.shadow.camera.right = 125;
    this.sunLight.shadow.camera.top = 115;
    this.sunLight.shadow.camera.bottom = -115;
    this.sunLight.shadow.camera.updateProjectionMatrix();
    this.sunLight.shadow.bias = -0.0012;
    this.sunLight.shadow.normalBias = 0.3;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // 3. 補光
    this.fillLight = new THREE.DirectionalLight('#bcd6ee', 0.16);
    this.fillLight.position.set(130, 70, -110);
    this.scene.add(this.fillLight);
  }

  initMaterials() {
    // 全面採用 MeshToonMaterial 打造卡通賽璐珞動畫風格
    const gradientMap = createToonRamp();
    const createToon = (color, opt = {}) => new THREE.MeshToonMaterial({ color, gradientMap, ...opt });

    this.materials = {
      // 大地草皮
      grass: createToon('#78ad62'),
      outerGrass: createToon('#93b87c'),
      paintWhite: createToon('#fbfbf6'),   // 地面白漆線
      field: createToon('#2d7334'),
      track: createToon('#2a63b0'),        // 湛藍 PU 跑道
      artificialTurf: createToon('#309448'),
      artificialTurfLight: createToon('#3cb558'),
      court: createToon('#e6a860'),
      courtInner: createToon('#3a8a47'),
      solarPanel: createToon('#33518a'),   // 太陽能光電板
      road: createToon('#5d656d'),         // 瀝青路面
      roadLine: new THREE.LineBasicMaterial({ color: '#f5c518', linewidth: 3 }),
      pave: createToon('#c9af83'),         // 中庭石磚
      parkingPave: createToon('#6b747c'),
      lineWhite: new THREE.LineBasicMaterial({ color: '#ffffff', linewidth: 2 }),

      // 校舍立面（依 1151218 校園實景 24 張照片精準還原色票）
      hanyu: createToon('#f0f2f5'),           // 涵育樓白色小磁磚主牆
      xiaoyou: createToon('#eef1f4'),         // 校友館白色小磁磚主牆
      yingxi: createToon('#9ba1a6'),          // 迎曦樓灰色洗石子外牆
      yingxiBrick: createToon('#d9854c'),     // 迎曦樓 1F 橘色小磚
      hallFloor: createToon('#d2644a'),       // 川堂紅色地磚
      slate: createToon('#a8a29a'),           // 涵育樓川堂石板
      gateOrange: createToon('#f0a02c'),      // 機車停車場柵欄機橘色機架
      gateLime: createToon('#b5c639'),
      scooterBlack: createToon('#333a40'),
      scooterPink: createToon('#dba79c'),
      canopySteel: createToon('#8d877b'),     // 雨棚鋼架
      ventGlass: createToon('#86aaa0'),       // 涵育樓通風井綠玻璃
      disabledBay: createToon('#5f8f86'),     // 專用機車格藍綠底色
      carGlass: createToon('#3f5668'),
      concrete: createToon('#cbccca'),        // 淺色清水模欄板與壓條
      yingxi_north: createToon('#9da4aa'),
      yingxi_south: createToon('#9da4aa'),
      bailing_wave: createToon('#9aa1a8'),    // 百齡樓灰白洗石子
      bailing_main: createToon('#9aa1a8'),
      bailing_kindergarten: createToon('#f2a833'), // 幼兒園活力橙
      gymnasium: createToon('#f2f4f7'),       // 樹人館白色方格磁磚
      science: createToon('#eceff2'),         // 科學館灰白牆面

      // 實景專屬建築細節材質
      tileWhite: createToon('#f2f4f7'),       // 白色小磁磚
      washStone: createToon('#889098'),       // 深灰洗石子（舊校門圓柱／矮牆）
      washStoneLight: createToon('#c7cdd4'),  // 淺灰洗石子（舊校門門楣／欄杆）
      stripeDark: createToon('#4a5159'),      // 涵育樓與樹人館深黑灰水平寬帶
      redBrick: createToon('#cf6a4c'),        // 紅磚磁磚（涵育陽台／迎曦基座／校友館／科學館拱窗）
      steelBrown: createToon('#6e3d32'),      // 風雨操場褐紅 H 型鋼構
      padGreen: createToon('#1d7a46'),        // 風雨操場柱底綠色防撞軟墊
      padBlue: createToon('#1b5ea8'),         // 風雨操場柱底藍色防撞軟墊
      courtPaintRed: createToon('#b85d43'),   // 風雨球場磚橘紅色禁區
      fieldClay: createToon('#c9a774'),       // 200M 操場中央大地色球場
      kindergartenRed: createToon('#d63d36'), // 附設幼兒園紅色迷你跑道
      woodLog: createToon('#6e4c30'),         // 原民風竹木屋原木
      bamboo: createToon('#8ea858'),          // 竹牆植栽
      goldText: createToon('#f0c43c'),        // 金色校名／樓名牌意象
      canopyGlass: createToon('#d8e8f2', { transparent: true, opacity: 0.45, side: THREE.DoubleSide }),
      silverArt: createToon('#dfe6ee'),       // 亮銀不鏽鋼（避免無 envMap 時高 metalness 發黑）
      palmTrunk: createToon('#8a7b69'),       // 大王椰子樹幹
      palmLeaf: createToon('#4d9a48', { side: THREE.DoubleSide }),        // 大王椰子葉
      fenceDark: createToon('#2a3036'),       // 深鐵灰鑄鐵欄杆
      playYellow: createToon('#f5b82e'),      // 遊具亮黃
      playRed: createToon('#e0483e'),         // 遊具亮紅
      playBlue: createToon('#2c82d6'),        // 遊具亮藍
      plazaPink: createToon('#e29b8f'),       // 迎賓大道＆彩繪廣場粉橘紅鋪面
      plazaBlue: createToon('#9ec8d4'),       // 彩繪廣場粉藍弧形鋪面
      plazaCream: createToon('#ece5d8'),      // 彩繪廣場米白鋪面
      carportPost: createToon('#d68f38'),     // 光電停車棚暖黃色立柱
      awningYellow: createToon('#e6a825'),    // 校友館側黃色遮雨棚

      wallGray: createToon('#9aa4b0'),
      wallCream: createToon('#d4cab8'),
      wallWhite: createToon('#f2f4f7'),
      wallBrick: createToon('#a63524'),       // 磚紅大門柱
      roofRed: createToon('#8f2317'),         // 深紅瓦
      roofGreen: createToon('#1f5e39'),       // 風雨操場深綠浪板
      roofWaveGreen: createToon('#2f7d4b'),   // 翠綠棚頂
      roofWaveBeige: createToon('#ebe1cb'),   // 米黃飾條
      roofDark: createToon('#4b545c'),

      // 窗格
      window: createToon('#6f9fbd'),
      windowFrame: createToon('#f7f8f6'),
      frameRed: createToon('#a2463b'),        // 涵育樓、迎曦樓紅褐窗框
      metal: createToon('#2b333a'),
      trunk: createToon('#7a5638'),

      // 校園樹木
      treeFoliage: createToon('#164a27'),
      treeLight: createToon('#236335'),
      treeAccent: createToon('#328246'),
      // 樹冠專用（含頂點明暗）
      leafDark: createToon('#3f8f48', { vertexColors: true }),
      leafMid: createToon('#5a9c50', { vertexColors: true }),
      leafLight: createToon('#74ad56', { vertexColors: true })
    };
    applyTextures(this.materials, this.renderer);

    // 地面漫遊時，擋在鏡頭與主角之間的樹木自動讓開（leafCut = 主角距離，0 為關閉）
    this.leafCut = { value: 0 };
    for (const key of ['leafDark', 'leafMid', 'leafLight', 'trunk', 'palmTrunk', 'palmLeaf']) {
      this.materials[key].userData.yields = true;
      this.materials[key].onBeforeCompile = (shader) => {
        shader.uniforms.uLeafCut = this.leafCut;
        shader.fragmentShader = 'uniform float uLeafCut;\n' + shader.fragmentShader.replace('#include <clipping_planes_fragment>', `
          #include <clipping_planes_fragment>
          ${LEAF_CUT_GLSL}`);
      };
    }
  }

  initControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 15;
    this.controls.maxDistance = 350;
    this.controls.maxPolarAngle = Math.PI * 0.48;
    this.controls.target.copy(this.getStartView().target);
  }

  initPostProcessing() {
    this.post = new ToonPost(this.renderer, this.scene, this.camera, this.leafCut);
  }

  // 地面漫遊時開啟樹葉讓位（distance = 鏡頭到主角的距離，0 為關閉）
  setLeafCut(distance) {
    this.leafCut.value = distance;
  }

  toggleDayNight() {
    this.isNight = !this.isNight;
    if (this.isNight) {
      this.scene.background.set('#2b3d63');
      this.scene.fog.color.set('#2b3d63');
      this.hemiLight.intensity = 0.3;
      this.hemiLight.color.set('#8fa9e0');
      this.sunLight.intensity = 0.2;
      this.sunLight.color.set('#9db8ee');
      this.materials.window.emissive = new THREE.Color('#ffc14d');
      this.materials.window.emissiveIntensity = 0.85;
    } else {
      this.scene.background.set('#dcf0f6');
      this.scene.fog.color.set('#dcf0f6');
      this.hemiLight.intensity = 0.6;
      this.hemiLight.color.set('#e3effa');
      this.sunLight.intensity = 0.54;
      this.sunLight.color.set('#fff0d2');
      this.materials.window.emissive = new THREE.Color('#000000');
      this.materials.window.emissiveIntensity = 0;
    }
    this.sky.material.map = this.getSky(this.isNight);
    return this.isNight;
  }

  resetView() {
    const { target, position } = this.getStartView();
    this.controls.target.copy(target);
    this.camera.position.copy(position);
  }

  setTopView() {
    this.controls.target.set(0, 0, 4);
    this.camera.position.set(0, 260, 12);
  }

  onWindowResize() {
    this.width = this.container.clientWidth || window.innerWidth;
    this.height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
    if (this.post) {
      this.post.setSize(this.width, this.height);
    }
  }

  render() {
    // 漫遊與飛行時由 ViewController 控制視線；此時更新 OrbitControls 會把鏡頭拉回舊目標
    if (this.controls.enabled) this.controls.update();
    this.sky.position.copy(this.camera.position);
    if (this.post) {
      this.post.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
