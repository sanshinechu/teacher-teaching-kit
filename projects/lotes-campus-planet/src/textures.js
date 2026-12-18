// 程式產生的材質紋理：全部以「接近白色」的灰階或淡色繪製，再乘上材質本身的顏色，
// 所以調整色票時不必重畫紋理。tile = 一張貼圖在世界座標中涵蓋幾公尺。
import * as THREE from '../vendor/three.module.js';

// 固定種子亂數：每次載入紋理都相同
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const gray = (v) => `rgb(${v | 0},${v | 0},${v | 0})`;

function canvas(size, base = 255) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d');
  g.fillStyle = gray(base);
  g.fillRect(0, 0, size, size);
  return { cv, g };
}

function toTexture(cv, anisotropy, repeat = true) {
  const tex = new THREE.CanvasTexture(cv);
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

// 可無縫接續的斑點：超出邊界的部分在對側補畫
function dot(g, S, x, y, r, style, sy = 1) {
  g.fillStyle = style;
  const oxs = x < r ? [0, S] : x > S - r ? [0, -S] : [0];
  const oys = y < r ? [0, S] : y > S - r ? [0, -S] : [0];
  for (const ox of oxs) for (const oy of oys) {
    g.beginPath();
    g.ellipse(x + ox, y + oy, r, r * sy, 0, 0, Math.PI * 2);
    g.fill();
  }
}

function mottle(g, S, rand, n, rMin, rMax, light, dark, alpha) {
  for (let i = 0; i < n; i++) {
    const v = rand() < 0.5 ? light : dark;
    dot(g, S, rand() * S, rand() * S, rMin + rand() * (rMax - rMin), `rgba(${v},${v},${v},${alpha})`);
  }
}

// 交丁鋪排的磚塊（紅磚牆、步道磚共用）
function bond(g, S, rows, cols, gap, color) {
  const h = S / rows, w = S / cols;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const off = (y % 2) * w / 2;
    g.fillStyle = color();
    g.fillRect(x * w + off + gap, y * h + gap, w - gap * 2, h - gap * 2);
    if (x === cols - 1 && off) g.fillRect(-w + off + gap, y * h + gap, w - gap * 2, h - gap * 2);
  }
}

const painters = {
  // 白色小方磚＋灰縫（涵育樓、樹人館）
  smallTile(rand) {
    const S = 256, n = 8, c = S / n;
    const { cv, g } = canvas(S, 206);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      g.fillStyle = gray(244 + rand() * 11);
      g.fillRect(x * c + 1.5, y * c + 1.5, c - 3, c - 3);
    }
    return cv;
  },
  // 洗石子：深淺碎石顆粒
  washStone(rand) {
    const S = 256;
    const { cv, g } = canvas(S, 228);
    mottle(g, S, rand, 40, 18, 46, 255, 190, 0.10);
    for (let i = 0; i < 2600; i++) dot(g, S, rand() * S, rand() * S, 0.8 + rand() * 1.5, gray(150 + rand() * 105), 0.8);
    return cv;
  },
  // 磚紅磁磚：深淺橘色交錯的長方形小磚
  brick(rand) {
    const { cv, g } = canvas(256, 188);
    bond(g, 256, 16, 8, 1, () => {
      const v = 212 + rand() * 43;
      return `rgb(${v | 0},${(v * (0.93 + rand() * 0.07)) | 0},${(v * (0.88 + rand() * 0.08)) | 0})`;
    });
    return cv;
  },
  // 步道磚
  paver(rand) {
    const { cv, g } = canvas(256, 186);
    bond(g, 256, 8, 4, 1.5, () => gray(226 + rand() * 29));
    return cv;
  },
  // 草皮：色塊起伏＋短草筆觸
  grass(rand) {
    const S = 512;
    const { cv, g } = canvas(S, 236);
    mottle(g, S, rand, 70, 24, 80, 255, 196, 0.12);
    g.lineCap = 'round';
    for (let i = 0; i < 2600; i++) {
      const x = 6 + rand() * (S - 12), y = 10 + rand() * (S - 14), v = rand() < 0.5 ? 255 : 188;
      g.strokeStyle = `rgba(${v},${v},${(v * 0.82) | 0},0.42)`;
      g.lineWidth = 1 + rand() * 1.2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rand() - 0.5) * 6, y - 4 - rand() * 5); g.stroke();
    }
    return cv;
  },
  // 人工草皮：深淺割草條紋
  turf(rand) {
    const S = 256;
    const { cv, g } = canvas(S, 252);
    g.fillStyle = gray(228); g.fillRect(0, 0, S / 2, S);
    for (let i = 0; i < 2600; i++) dot(g, S, rand() * S, rand() * S, 0.9, `rgba(${rand() < 0.5 ? '255,255,255' : '170,180,160'},0.35)`);
    return cv;
  },
  // PU 跑道與壓克力球場：細顆粒
  rubber(rand) {
    const S = 256;
    const { cv, g } = canvas(S, 240);
    mottle(g, S, rand, 24, 20, 60, 255, 205, 0.09);
    for (let i = 0; i < 2200; i++) dot(g, S, rand() * S, rand() * S, 0.8 + rand() * 0.6, gray(205 + rand() * 50));
    return cv;
  },
  asphalt(rand) {
    const S = 256;
    const { cv, g } = canvas(S, 226);
    mottle(g, S, rand, 30, 20, 64, 255, 180, 0.12);
    for (let i = 0; i < 2400; i++) dot(g, S, rand() * S, rand() * S, 0.7 + rand() * 1.1, gray(175 + rand() * 80));
    return cv;
  },
  // 太陽能板：電池格＋鋁框
  solar() {
    const S = 256, n = 6, c = S / n;
    const { cv, g } = canvas(S);
    const lg = g.createLinearGradient(0, 0, S, S);
    lg.addColorStop(0, '#d6e6ff'); lg.addColorStop(0.5, '#93a9c9'); lg.addColorStop(1, '#c4d8f5');
    g.fillStyle = lg; g.fillRect(0, 0, S, S);
    g.strokeStyle = 'rgba(40,52,74,0.9)'; g.lineWidth = 2;
    for (let i = 1; i < n; i++) {
      g.beginPath(); g.moveTo(i * c, 0); g.lineTo(i * c, S); g.stroke();
      g.beginPath(); g.moveTo(0, i * c); g.lineTo(S, i * c); g.stroke();
    }
    g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(0, 0, S, S);
    return cv;
  },
  // 金屬浪板：一道亮一道暗
  corrugated() {
    const S = 128, n = 4, w = S / n;
    const { cv, g } = canvas(S);
    for (let i = 0; i < n; i++) {
      const lg = g.createLinearGradient(i * w, 0, (i + 1) * w, 0);
      lg.addColorStop(0, gray(188)); lg.addColorStop(0.35, gray(255));
      lg.addColorStop(0.7, gray(240)); lg.addColorStop(1, gray(188));
      g.fillStyle = lg; g.fillRect(i * w, 0, w, S);
    }
    return cv;
  },
  // 木紋：沿長向的深淺線
  wood(rand) {
    const S = 128;
    const { cv, g } = canvas(S, 236);
    for (let i = 0; i < 46; i++) {
      const x = rand() * S, v = rand() < 0.6 ? 180 : 255;
      g.strokeStyle = `rgba(${v},${v},${v},0.4)`; g.lineWidth = 0.8 + rand() * 2;
      g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, S * 0.3, x - 4, S * 0.7, x, S); g.stroke();
    }
    return cv;
  },
  // 玻璃：上亮下暗，再加兩道斜向反光（每片窗各貼一張，不重複）
  glass() {
    const S = 128;
    const { cv, g } = canvas(S);
    const lg = g.createLinearGradient(0, 0, 0, S);
    lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.55, '#b9cede'); lg.addColorStop(1, '#7f97aa');
    g.fillStyle = lg; g.fillRect(0, 0, S, S);
    g.fillStyle = 'rgba(255,255,255,0.5)';
    for (const [x, w] of [[18, 22], [50, 9]]) {
      g.beginPath(); g.moveTo(x + 34, 0); g.lineTo(x + 34 + w, 0); g.lineTo(x + w - 14, S); g.lineTo(x - 14, S); g.fill();
    }
    return cv;
  }
};

// 材質名稱 → [紋理, 每張涵蓋公尺數]
const ASSIGN = {
  hanyu: ['smallTile', 3], gymnasium: ['smallTile', 3], tileWhite: ['smallTile', 3],
  xiaoyou: ['smallTile', 3], science: ['smallTile', 3],
  washStone: ['washStone', 3], washStoneLight: ['washStone', 3], bailing_main: ['washStone', 3],
  yingxi: ['washStone', 3], stripeDark: ['washStone', 3],
  redBrick: ['brick', 3.2], yingxiBrick: ['brick', 3.2], wallBrick: ['brick', 3.2],
  grass: ['grass', 14], outerGrass: ['grass', 22], artificialTurf: ['turf', 6], artificialTurfLight: ['turf', 4],
  track: ['rubber', 4], courtInner: ['rubber', 4], courtPaintRed: ['rubber', 4], kindergartenRed: ['rubber', 4], fieldClay: ['rubber', 5],
  road: ['asphalt', 6], parkingPave: ['asphalt', 6],
  pave: ['paver', 3], hallFloor: ['paver', 2], slate: ['paver', 3], plazaPink: ['paver', 3], plazaCream: ['paver', 3],
  solarPanel: ['solar', 3],
  roofGreen: ['corrugated', 2], roofRed: ['corrugated', 2], roofWaveGreen: ['corrugated', 2], roofWaveBeige: ['corrugated', 2],
  trunk: ['wood', 1], palmTrunk: ['wood', 1], woodLog: ['wood', 1]
};

export function applyTextures(materials, renderer) {
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const cache = {};
  let seed = 7;
  const get = (name) => cache[name] || (cache[name] = toTexture(painters[name](rng(seed++)), aniso, name !== 'glass'));
  for (const [key, [name, tile]] of Object.entries(ASSIGN)) {
    if (!materials[key]) continue;
    materials[key].map = get(name);
    materials[key].userData.tile = tile;
  }
  materials.window.map = get('glass');
}

// 卡通明暗階層：深影、半影、中間調、受光
export function createToonRamp(steps = [0.56, 0.74, 0.9, 1.0]) {
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => data.set([v * 255, v * 255, v * 255, 255], i * 4));
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

// 天空球：漸層＋團狀雲＋遠山（西側高、東側低，對應蘭陽平原地勢）
export function createSkyTexture(isNight) {
  const W = 2048, H = 1024, rand = rng(isNight ? 91 : 42), TAU = Math.PI * 2;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const stops = isNight
    ? [[0, '#070d1c'], [0.32, '#111f3d'], [0.5, '#2b3d63'], [1, '#2b3d63']]
    : [[0, '#3f8fd2'], [0.28, '#7fbfe9'], [0.5, '#dcf0f6'], [1, '#dcf0f6']];
  const lg = g.createLinearGradient(0, 0, 0, H);
  stops.forEach(([p, c]) => lg.addColorStop(p, c));
  g.fillStyle = lg; g.fillRect(0, 0, W, H);

  if (isNight) {
    for (let i = 0; i < 520; i++) {
      g.fillStyle = `rgba(255,250,225,${0.35 + rand() * 0.6})`;
      g.beginPath(); g.arc(rand() * W, rand() * H * 0.44, 0.6 + rand() * 1.3, 0, TAU); g.fill();
    }
  }
  // 雲
  for (let c = 0; c < 26; c++) {
    const cx = rand() * W, cy = H * (0.27 + rand() * 0.17), s = 18 + rand() * 34;
    const puffs = Array.from({ length: 9 }, () => [(rand() - 0.5) * s * 5, -rand() * s * 0.7, s * (0.45 + rand() * 0.55)]);
    for (const top of [0, 1]) {
      g.fillStyle = isNight
        ? (top ? 'rgba(70,88,126,0.55)' : 'rgba(38,52,86,0.5)')
        : (top ? 'rgba(255,255,255,0.92)' : 'rgba(188,214,232,0.85)');
      for (const [px, py, r] of puffs) for (const wrap of [-W, 0, W]) {
        g.beginPath(); g.ellipse(cx + px + wrap, cy + py + (top ? -r * 0.14 : r * 0.12), r * 1.25, r * 0.72, 0, 0, TAU); g.fill();
      }
    }
  }
  // 遠山兩層
  const ranges = isNight ? [[58, '#24365a', 0], [34, '#1b2b48', 2]] : [[58, '#a9cbd8', 0], [34, '#83b0b4', 2]];
  for (const [amp, col, ph] of ranges) {
    g.fillStyle = col;
    g.beginPath(); g.moveTo(0, H * 0.53);
    for (let x = 0; x <= W; x += 8) {
      const a = x / W * TAU;
      const west = 0.3 + 0.7 * (0.5 + 0.5 * Math.cos(a));
      const ridge = 0.55 + 0.2 * Math.sin(a * 5 + ph) + 0.15 * Math.sin(a * 11 + ph * 2) + 0.1 * Math.sin(a * 23);
      g.lineTo(x, H * 0.502 - amp * west * ridge);
    }
    g.lineTo(W, H * 0.53); g.fill();
  }
  return toTexture(cv, 1, false);
}
