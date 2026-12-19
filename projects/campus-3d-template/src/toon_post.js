// 羅東國小卡通渲染後製器：柔和描邊（深度＋法線）→ 高光壓縮 → FXAA 抗鋸齒
import * as THREE from '../vendor/three.module.js';

const VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// 看板類 Sprite 用：顏色照常混合，alpha 清為 0，讓描邊略過看板範圍
export const NO_OUTLINE = {
  blending: THREE.CustomBlending,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneMinusSrcAlphaFactor
};

// 樹葉讓位：清掉鏡頭到主角之間、靠近視線中央的樹葉（顏色與法線兩道共用）
export const LEAF_CUT_GLSL = `
          if (vViewPosition.z < uLeafCut) {
            float rim = length(vViewPosition.xy) + (vViewPosition.z < 4.0 ? -3.0 : 0.0);
            float dither = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453);
            if (rim < 3.6 + dither * 1.2) discard;
          }
`;

const LEAF_NORMAL = {
  vertexShader: `varying vec3 vN, vViewPosition;
    void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vViewPosition = -mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform float uLeafCut; varying vec3 vN, vViewPosition;
    void main() { ${LEAF_CUT_GLSL} gl_FragColor = vec4(normalize(vN) * 0.5 + 0.5, 1.0); }`
};

const OUTLINE_FRAG = `
  uniform sampler2D tColor, tDepth, tNormal;
  uniform vec2 uTexel;
  uniform float uNear, uThickness;
  varying vec2 vUv;

  // 1 - 深度值 ≒ near / 距離；平面上它對螢幕座標呈線性，
  // 所以取二階差分就能讓「斜看的大片地面」得到 0，不會整片被誤判成邊線。
  float inv(vec2 o) { return 1.0 - texture2D(tDepth, vUv + o).x; }

  vec3 softClip(vec3 c) { // 超過 0.8 的亮部慢慢收斂，白牆保留層次
    vec3 over = max(c - 0.8, 0.0);
    return min(c, 0.8) + 0.2 * (1.0 - exp(-over / 0.2));
  }

  void main() {
    vec4 src = texture2D(tColor, vUv);   // alpha = 0 的範圍（名牌、路名牌）不描邊
    vec3 color = softClip(src.rgb);
    float l = dot(color, vec3(0.299, 0.587, 0.114));
    color = mix(vec3(l), color, 1.04);

    vec2 t = uTexel * uThickness;
    float c = inv(vec2(0.0));
    vec3 n0 = texture2D(tNormal, vUv - vec2(t.x, 0.0)).xyz, n1 = texture2D(tNormal, vUv + vec2(t.x, 0.0)).xyz;
    vec3 n2 = texture2D(tNormal, vUv - vec2(0.0, t.y)).xyz, n3 = texture2D(tNormal, vUv + vec2(0.0, t.y)).xyz;
    float nEdge = smoothstep(0.45, 1.1, length(n1 - n0) + length(n3 - n2));

    float edge = 0.0;
    if (c > 1e-4) {
      float lap = abs(inv(vec2(t.x, 0.0)) + inv(vec2(-t.x, 0.0)) - 2.0 * c)
                + abs(inv(vec2(0.0, t.y)) + inv(vec2(0.0, -t.y)) - 2.0 * c);
      float dEdge = smoothstep(0.02, 0.07, lap / c);
      edge = max(dEdge, nEdge * 0.75) * mix(0.72, 0.3, smoothstep(50.0, 300.0, uNear / c));
    }
    edge *= src.a;
    // 描邊用物體自身顏色加深，不用純黑
    vec3 ink = color * 0.3 + vec3(0.02, 0.035, 0.06);
    gl_FragColor = vec4(mix(color, ink, edge), 1.0);
  }
`;

const FXAA_FRAG = `
  uniform sampler2D tColor;
  uniform vec2 uTexel;
  varying vec2 vUv;
  vec3 at(vec2 o) { return texture2D(tColor, vUv + o).rgb; }
  float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
  void main() {
    vec3 m = at(vec2(0.0));
    float lM = lum(m);
    float lNW = lum(at(vec2(-1.0, -1.0) * uTexel)), lNE = lum(at(vec2(1.0, -1.0) * uTexel));
    float lSW = lum(at(vec2(-1.0, 1.0) * uTexel)), lSE = lum(at(vec2(1.0, 1.0) * uTexel));
    float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));
    float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
    if (lMax - lMin < max(0.04, lMax * 0.1)) { gl_FragColor = vec4(m, 1.0); return; }
    vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
    float red = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
    dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), -8.0, 8.0) * uTexel;
    vec3 a = 0.5 * (at(-dir / 6.0) + at(dir / 6.0));
    vec3 b = a * 0.5 + 0.25 * (at(-dir * 0.5) + at(dir * 0.5));
    float lB = lum(b);
    gl_FragColor = vec4((lB < lMin || lB > lMax) ? a : b, 1.0);
  }
`;

export class ToonPost {
  constructor(renderer, scene, camera, leafCut) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;

    // 半精度浮點可保留過亮處的層次；不支援的裝置退回 8 位元
    const canHalf = renderer.capabilities.isWebGL2 && renderer.extensions.has('EXT_color_buffer_float');
    this.colorRT = new THREE.WebGLRenderTarget(4, 4, {
      type: canHalf ? THREE.HalfFloatType : THREE.UnsignedByteType,
      depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType)
    });
    this.normalRT = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.inkRT = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.normalMaterial = new THREE.MeshNormalMaterial();
    this.leafNormalMaterial = new THREE.ShaderMaterial({ ...LEAF_NORMAL, side: THREE.DoubleSide, uniforms: { uLeafCut: leafCut } });

    this.texel = { value: new THREE.Vector2() };
    const make = (fragmentShader, uniforms) => new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader, uniforms: { uTexel: this.texel, ...uniforms }, depthTest: false, depthWrite: false
    });
    this.outline = make(OUTLINE_FRAG, {
      tColor: { value: this.colorRT.texture },
      tDepth: { value: this.colorRT.depthTexture },
      tNormal: { value: this.normalRT.texture },
      uNear: { value: camera.near },
      uThickness: { value: 1 }
    });
    this.fxaa = make(FXAA_FRAG, { tColor: { value: this.inkRT.texture } });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.outline);
    this.quad.frustumCulled = false;
    this.postScene = new THREE.Scene();
    this.postScene.add(this.quad);
    this.postCamera = new THREE.Camera();

    const size = renderer.getSize(new THREE.Vector2());
    this.setSize(size.x, size.y);
  }

  setSize(width, height) {
    const pr = this.renderer.getPixelRatio();
    const w = Math.max(1, Math.round(width * pr)), h = Math.max(1, Math.round(height * pr));
    [this.colorRT, this.normalRT, this.inkRT].forEach(rt => rt.setSize(w, h));
    this.texel.value.set(1 / w, 1 / h);
    this.outline.uniforms.uThickness.value = Math.max(1, pr * 0.85);
  }

  pass(material, target) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.postScene, this.postCamera);
  }

  render() {
    const { renderer, scene, camera } = this;
    // 1. 顏色與深度（layer 1 = 天空、文字、鐵網，只畫顏色、不描邊；layer 2 = 樹葉）
    camera.layers.enable(1);
    camera.layers.enable(2);
    renderer.setRenderTarget(this.colorRT);
    renderer.render(scene, camera);

    // 2. 法線：先畫一般物件，再補樹葉
    camera.layers.set(0);
    const bg = scene.background;
    scene.background = null;
    scene.overrideMaterial = this.normalMaterial;
    renderer.setRenderTarget(this.normalRT);
    renderer.render(scene, camera);
    camera.layers.set(2);
    renderer.autoClear = false;
    scene.overrideMaterial = this.leafNormalMaterial;
    renderer.render(scene, camera);
    renderer.autoClear = true;
    scene.overrideMaterial = null;
    scene.background = bg;
    camera.layers.set(0);

    // 3. 描邊調色 → 4. 抗鋸齒輸出
    this.pass(this.outline, this.inkRT);
    this.pass(this.fxaa, null);
  }
}
