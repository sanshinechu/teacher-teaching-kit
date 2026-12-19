// 學校基本設定檔（外校製作時，優先修改這個檔案！）
export const SCHOOL_CONFIG = {
  name: '陽光示範國小',
  shortLogo: '陽',
  subtitle: 'SUNSHINE Campus Planet · 3D 卡通校園範本',
  websiteUrl: 'https://www.lotes.ilc.edu.tw/',
  mapImageUrl: '', // 若有校園平面圖／防災地圖，放入 assets/ 後填路徑，例如 'assets/campus-map.jpg'
  loadingText: '正在展開校園 3D 卡通地圖…',

  // 主角吉祥物（對應 3D 模型 luodong=男童、rose=女童；頭像可換成貴校吉祥物圖片）
  mascots: {
    luodong: {
      name: '小陽光',
      avatar: 'assets/mascot/mascot_boy.jpg',
      color: '#2d6a4f',
      bg: '#eef6f2',
      ttsVoice: 'zh-TW-YunJheNeural',
      ttsPitch: '+24Hz',
      ttsRate: '+6%'
    },
    rose: {
      name: '小花朵',
      avatar: 'assets/mascot/mascot_girl.jpg',
      color: '#c2546e',
      bg: '#fdf0f3',
      ttsVoice: 'zh-TW-HsiaoChenNeural',
      ttsPitch: '+22Hz',
      ttsRate: '+5%'
    }
  },

  // 周邊道路（x1, z1 到 x2, z2，width 為路寬，label 為綠底路牌文字）
  roads: [
    { x1: -95, z1: -52, x2: 95, z2: -52, width: 11, label: '校前大道', labelPos: [0, -52] },
    { x1: 72, z1: -58, x2: 72, z2: 68, width: 9, label: '東側學府路', labelPos: [72, 10] },
    { x1: -95, z1: 62, x2: 95, z2: 62, width: 9, label: '南側公園街', labelPos: [0, 62] }
  ],

  // 校園外圍圍牆線段（在校門位置刻意留出開口）
  fences: [
    { x1: -62, z1: -44, x2: -8, z2: -44 },  // 北牆左段
    { x1: 8, z1: -44, x2: 62, z2: -44 },    // 北牆右段（中間 -8~8 留給正大門）
    { x1: 62, z1: -44, x2: 62, z2: 54 },    // 東牆
    { x1: 62, z1: 54, x2: -62, z2: 54 },    // 南牆
    { x1: -62, z1: 54, x2: -62, z2: -44 }   // 西牆
  ],

  // 操場設定（若學校沒有標準跑道，可設為 null）
  trackField: {
    x: 28,
    z: 16,
    rotationY: 0,
    straightLen: 26,
    radius: 13
  },

  // 校園樹木（系統會自動避開建築物、操場與校門）
  trees: [
    { x: -48, z: -34, scale: 1.2 },
    { x: -34, z: -34, scale: 1.15 },
    { x: 24, z: -34, scale: 1.25 },
    { x: 42, z: -34, scale: 1.2 },
    { x: -52, z: 0, scale: 1.3 },
    { x: -52, z: 22, scale: 1.2 },
    { x: -52, z: 42, scale: 1.15 },
    { x: -16, z: 42, scale: 1.2 },
    { x: 54, z: -26, scale: 1.15 },
    { x: 54, z: 44, scale: 1.2 }
  ],

  // 椰子樹（選配，可留空陣列 []）
  palms: [
    { x: -12, z: -36, h: 11 },
    { x: 12, z: -36, h: 11.5 }
  ]
};
