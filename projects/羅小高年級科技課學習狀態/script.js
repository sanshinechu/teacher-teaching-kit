/**
 * 羅東國小｜羅小高年級科技課學習狀態
 * 4 排 × 8 格（共 29 台主機：第 1~3 排從右至左 1~24，第 4 排 空、空、28、27、26、25、29、空）
 */

// 分享版使用獨立資料與同步設定；原版沿用既有鍵名，保留使用紀錄。
const IS_BLANK_SHARE = window.CLASS_STATUS_BLANK_SHARE === true;
const STORAGE_KEY = IS_BLANK_SHARE ? "class_status_blank_data_v1" : "lotes_computer_class_teammate_v1";
const GAS_URL_KEY = IS_BLANK_SHARE ? "class_status_blank_gas_url_v1" : "lotes_computer_class_gas_url_v1";

// 教室 4 排座位配置（電腦老師站講台前視圖：由上而下為第 4 排 → 第 1 排）
const CLASSROOM_ROWS_TEACHER_VIEW = [
  {
    rowNumber: 4,
    label: "第 4 排",
    subLabel: "25~29號",
    slots: [null, null, 28, 27, 26, 25, 29, null]
  },
  {
    rowNumber: 3,
    label: "第 3 排",
    subLabel: "17~24號",
    slots: [24, 23, 22, 21, 20, 19, 18, 17]
  },
  {
    rowNumber: 2,
    label: "第 2 排",
    subLabel: "9~16號",
    slots: [16, 15, 14, 13, 12, 11, 10, 9]
  },
  {
    rowNumber: 1,
    label: "第 1 排",
    subLabel: "1~8號",
    slots: [8, 7, 6, 5, 4, 3, 2, 1]
  }
];

const ALL_PC_NUMBERS = Array.from({ length: 29 }, (_, idx) => idx + 1);

// 底部核心科技能力清單（項數以這份清單為準，畫面上的「/ N 項」跟著它算）
// 2026-11-10 老師調整：拿掉雷射雕刻／3D繪圖／3D列印，Scratch 拆成動畫、遊戲，2D繪圖改名向量繪圖（id 不變），
// 新增 Google文件、創意造型木偶。舊資料由 migrateCompetencies() 轉換。
// 2026-11-11 老師調整：拿掉影片剪輯、心智圖、AI應用、試算表（舊資料載入時自動移除），新增 AI生圖、AI影像辨識，
// 並依三至六年級的學習順序排列、名稱前加註年級（老師確認），共 18 項。
const TECH_COMPETENCIES = [
  // 三年級
  { id: "typing", icon: "⌨️", name: "三年級_中英輸入" },
  { id: "login", icon: "🔑", name: "三年級_帳號登入" },
  { id: "files", icon: "📁", name: "三年級_檔案管理" },
  { id: "doc", icon: "📄", name: "三年級_文書排版" },
  { id: "email", icon: "✉️", name: "三年級_電子郵件" },
  { id: "puppet", icon: "🧸", name: "三年級_創意造型木偶" },
  // 四年級
  { id: "submit", icon: "📤", name: "四年級_交作業" },
  { id: "gdocs", icon: "📝", name: "四年級_Google文件" },
  { id: "cloud", icon: "☁️", name: "四年級_雲端共作" },
  { id: "search", icon: "🔍", name: "四年級_搜尋整理" },
  { id: "slides", icon: "🖥️", name: "四年級_簡報製作" },
  // 五年級
  { id: "scratch_anim", icon: "🐱", name: "五年級_Scratch動畫" },
  { id: "draw2d", icon: "🎨", name: "五年級_向量繪圖" },
  { id: "ai_image", icon: "🖼️", name: "五年級_AI生圖" },
  // 六年級
  { id: "scratch_game", icon: "🎮", name: "六年級_Scratch遊戲" },
  { id: "hardware", icon: "🤖", name: "六年級_開放硬體" },
  { id: "ai_vision", icon: "👁️", name: "六年級_AI影像辨識" },
  { id: "ai_lit", icon: "🧠", name: "六年級_AI素養" }
];
const TECH_COMPETENCY_IDS = new Set(TECH_COMPETENCIES.map((c) => c.id));

// 115 學年各班人數（最大座號）：沒匯學生姓名時，超過這個座號的機台視為空席
const DEFAULT_CLASS_SIZE_MAP = IS_BLANK_SHARE ? {} : {
  "405": 25,
  "501": 23,
  "502": 23,
  "503": 24,
  "504": 24,
  "505": 25,
  "506": 24,
  "601": 25,
  "602": 26,
  "603": 26,
  "604": 25,
  "605": 27
};

function getClassMaxSeat(cls) {
  if (!cls) return 29;
  const custom = Number(cls.classSize);
  if (custom >= 1 && custom <= 29) return Math.floor(custom);
  const byCode = DEFAULT_CLASS_SIZE_MAP[String(cls.code)];
  if (byCode) return byCode;
  return 29;
}

// 舊版能力 id 轉新版：Scratch 依年級拆（五年級只學過動畫；六年級五年級學過動畫、六上學遊戲），
// 已移除的項目（雷射雕刻、3D繪圖、3D列印）直接拿掉。回傳是否有改動。
function migrateCompetencies(state) {
  let changed = false;
  (state?.classes || []).forEach((cls) => {
    // 三位數班級代號（如 405、502、601）以百位數為準校正年級，避免舊資料寫錯成別年級
    const gradeMatch = String(cls.code || "").trim().match(/^([1-6])\d{2}$/);
    if (gradeMatch) {
      const inferredGrade = Number(gradeMatch[1]);
      if (Number(cls.grade) !== inferredGrade) {
        cls.grade = inferredGrade;
        changed = true;
      }
    }
    const list = cls.competencies || [];
    const next = [];
    list.forEach((id) => {
      if (id === "scratch") {
        next.push("scratch_anim");
        if (Number(cls.grade) >= 6) next.push("scratch_game");
      } else if (TECH_COMPETENCY_IDS.has(id)) {
        next.push(id);
      }
    });
    const deduped = [...new Set(next)];
    if (deduped.length !== list.length || deduped.some((id, i) => id !== list[i])) {
      cls.competencies = deduped;
      changed = true;
    }
    if (!cls.classSize && DEFAULT_CLASS_SIZE_MAP[String(cls.code)]) {
      cls.classSize = DEFAULT_CLASS_SIZE_MAP[String(cls.code)];
      changed = true;
    }
    if (Array.isArray(cls.assignments)) {
      cls.assignments.forEach((a) => {
        if (!a || !a.title) return;
        const formatted = formatAssignmentTitleForClass(a.title, cls);
        if (formatted !== a.title) {
          a.title = formatted;
          changed = true;
        }
      });
    }
  });
  return changed;
}

const PERIOD_TIME_MAP = {
  1: { label: "第1節", time: "08:40~09:20", startMin: 8 * 60 + 40, endMin: 9 * 60 + 25 },
  2: { label: "第2節", time: "09:30~10:10", startMin: 9 * 60 + 26, endMin: 10 * 60 + 15 },
  3: { label: "第3節", time: "10:30~11:10", startMin: 10 * 60 + 20, endMin: 11 * 60 + 15 },
  4: { label: "第4節", time: "11:20~12:00", startMin: 11 * 60 + 16, endMin: 12 * 60 + 5 },
  // 第 5～7 節照 115 學年課表（13:30／14:20／15:20 開始），2026-11-10 改
  5: { label: "第5節", time: "13:30~14:10", startMin: 13 * 60 + 20, endMin: 14 * 60 + 15 },
  6: { label: "第6節", time: "14:20~15:00", startMin: 14 * 60 + 16, endMin: 15 * 60 + 10 },
  7: { label: "第7節", time: "15:20~16:00", startMin: 15 * 60 + 11, endMin: 16 * 60 + 5 }
};

const WEEKDAY_NAMES = ["日", "一", "二", "三", "四", "五", "六"];
const AVATAR_POOL = ["👦", "👧", "🧒", "🧑‍💻", "👩‍💻", "👨‍🎨", "👩‍🚀", "🦊", "🐼", "🐯"];

// 產生預設學生名單（方便開箱測試，老師可隨時用「班級名單」一鍵覆蓋）
const SURNAMES = ["林", "陳", "黃", "張", "李", "王", "吳", "劉", "蔡", "楊", "許", "鄭", "謝", "郭", "洪", "邱", "曾", "廖", "賴", "徐", "周", "葉", "蘇", "莊", "呂", "江", "何", "蕭"];
const GIVEN_NAMES = ["宥廷", "品妍", "宇軒", "子晴", "柏翰", "詠晴", "宥希", "子軒", "語彤", "承恩", "采潔", "品睿", "羽彤", "少祺", "心瑜", "定謙", "芸希", "群翔", "晴安", "哲瑋", "思妤", "彥廷", "詩涵", "冠宇", "芷瑜", "家豪", "雅婷", "冠廷"];

function buildSampleSeats(classSeed, studentCount = 26) {
  const seats = {};
  for (let pc = 1; pc <= 29; pc++) {
    if (pc <= studentCount) {
      const sIdx = (pc + classSeed * 3) % SURNAMES.length;
      const gIdx = (pc * 2 + classSeed) % GIVEN_NAMES.length;
      const seatNo = String(pc).padStart(2, "0");
      seats[pc] = {
        seatNo,
        name: `${SURNAMES[sIdx]}${GIVEN_NAMES[gIdx]}`,
        avatar: AVATAR_POOL[(pc + classSeed) % AVATAR_POOL.length],
        done: false,
        stars: 0,
        help: false,
        absent: false
      };
    } else {
      seats[pc] = null; // 空席
    }
  }
  return seats;
}

function createBlankState() {
  return {
    activeClassId: "blank_class", sortBy: "grade", projectionMode: false, pcRepairs: {},
    classes: [{
      id: "blank_class", code: "新班級", grade: 5, day: 1, period: 1, classSize: 29,
      todayProgress: "", nextProgress: "", memo: "", competencies: [], history: [],
      seats: Object.fromEntries(ALL_PC_NUMBERS.map(pc => [pc, null]))
    }]
  };
}

function createDefaultState() {
  if (IS_BLANK_SHARE) return createBlankState();
  const s = createDefaultStateRaw();
  migrateCompetencies(s); // 範例資料還是舊的能力 id，統一轉新版
  return s;
}

function createDefaultStateRaw() {
  return {
    activeClassId: "502",
    sortBy: "grade", // 'grade' | 'schedule'
    projectionMode: false,
    pcRepairs: {}, // { "12": { tags: ["耳機"], reason: "耳機左耳無聲", updatedAt: "2026-11-09 14:20" } }
    classes: [
      {
        id: "501",
        code: "501",
        grade: 5,
        day: 1,
        period: 5,
        todayProgress: "Scratch 多幕故事切換與廣播訊息互動",
        nextProgress: "Scratch 動畫配音錄製與角色對嘴",
        memo: "提醒第 3 排同學下課前確認作品已儲存至雲端。",
        competencies: ["typing", "login", "submit", "cloud", "scratch", "ai_lit"],
        history: [
          { date: "2026-11-09", text: "Scratch 多幕故事切換與廣播訊息互動" },
          { date: "2026-11-02", text: "Scratch 角色移動、造型切換與對話氣泡" },
          { date: "2026-10-26", text: "放假（校慶補假）" },
          { date: "2026-10-19", text: "Scratch 舞台座標系統與角色定位" },
          { date: "2026-10-12", text: "Google Classroom 登入與交作業演練" }
        ],
        seats: buildSampleSeats(1, 26)
      },
      {
        id: "502",
        code: "502",
        grade: 5,
        day: 1,
        period: 7,
        todayProgress: "Scratch 廣播訊息互動與南門河繪本賞析",
        nextProgress: "Scratch 動畫專題分鏡腳本設計與配音",
        memo: "提醒學生整合架構與輸出格式，準備交作業。",
        competencies: ["typing", "doc", "login", "submit", "cloud", "scratch", "ai_app", "mindmap"],
        history: [
          { date: "2026-11-09", text: "Scratch 廣播訊息互動與南門河繪本賞析" },
          { date: "2026-11-02", text: "Scratch 多幕背景切換與事件觸發" },
          { date: "2026-10-26", text: "放假" },
          { date: "2026-10-19", text: "角色移動與座標定位練習" },
          { date: "2026-10-12", text: "Scratch 3 介面三大區塊認識" },
          { date: "2026-10-05", text: "數位素養：轉發分享行不行" },
          { date: "2026-09-28", text: "數位素養：創用 CC 創意無限" }
        ],
        seats: buildSampleSeats(2, 25)
      },
      {
        id: "503",
        code: "503",
        grade: 5,
        day: 2,
        period: 3,
        todayProgress: "Scratch 多幕故事切換與廣播訊息互動",
        nextProgress: "Scratch 動畫配音錄製與角色對嘴",
        memo: "本班實作速度快，可補充進階音效剪輯。",
        competencies: ["typing", "login", "submit", "cloud", "scratch", "mindmap"],
        history: [
          { date: "2026-11-03", text: "Scratch 多幕故事切換與廣播訊息互動" },
          { date: "2026-10-27", text: "Scratch 角色移動與對話氣泡" }
        ],
        seats: buildSampleSeats(3, 27)
      },
      {
        id: "504",
        code: "504",
        grade: 5,
        day: 3,
        period: 2,
        todayProgress: "Scratch 角色移動、造型切換與對話氣泡",
        nextProgress: "Scratch 多幕故事切換與廣播訊息互動",
        memo: "上次週三公假少一節，需留意進度追趕。",
        competencies: ["typing", "login", "submit", "scratch"],
        history: [
          { date: "2026-11-04", text: "Scratch 角色移動、造型切換與對話氣泡" },
          { date: "2026-10-28", text: "Scratch 舞台座標與方向控制" }
        ],
        seats: buildSampleSeats(4, 26)
      },
      {
        id: "601",
        code: "601",
        grade: 6,
        day: 2,
        period: 2,
        todayProgress: "Scratch 遊戲專題：變數計分器與分身碰撞偵測",
        nextProgress: "Scratch 遊戲專題：倒數計時器與過關畫面",
        memo: "提醒未交期中遊戲草稿的 3 位同學補交至 Classroom。",
        competencies: ["typing", "doc", "files", "login", "submit", "cloud", "scratch", "slides", "ai_app", "ai_lit", "mindmap"],
        history: [
          { date: "2026-11-03", text: "Scratch 遊戲專題：變數計分器與分身碰撞偵測" },
          { date: "2026-10-27", text: "Scratch 鍵盤方向鍵流暢控制角色技巧" },
          { date: "2026-10-20", text: "遊戲企劃與心智圖發散思考" }
        ],
        seats: buildSampleSeats(6, 27)
      },
      {
        id: "602",
        code: "602",
        grade: 6,
        day: 5,
        period: 3,
        todayProgress: "Scratch 遊戲專題：變數計分器與分身碰撞偵測",
        nextProgress: "Scratch 遊戲專題：BOSS 關卡血量條設計",
        memo: "小組互評表已開放在 Google Classroom。",
        competencies: ["typing", "doc", "files", "login", "submit", "cloud", "scratch", "slides", "ai_app", "ai_lit"],
        history: [
          { date: "2026-11-06", text: "Scratch 遊戲專題：變數計分器與分身碰撞偵測" },
          { date: "2026-10-30", text: "Scratch 碰撞偵測與反彈角度" }
        ],
        seats: buildSampleSeats(7, 26)
      },
      {
        id: "603",
        code: "603",
        grade: 6,
        day: 4,
        period: 6,
        todayProgress: "Scratch 遊戲專題：分身射擊與敵機生成邏輯",
        nextProgress: "Scratch 遊戲專題：音效回饋與過關條件",
        memo: "準備挑選期末資訊科技競賽代表作品。",
        competencies: ["typing", "doc", "files", "login", "submit", "cloud", "scratch", "ai_app", "ai_lit"],
        history: [
          { date: "2026-11-05", text: "Scratch 遊戲專題：分身射擊與敵機生成邏輯" }
        ],
        seats: buildSampleSeats(8, 28)
      },
      {
        id: "club_ai",
        code: "AI應用社",
        grade: 7,
        day: 2,
        period: 5,
        todayProgress: "Scratch 結合 AI 影像辨識與體感姿勢控制實作",
        nextProgress: "AI 語音辨識互動小遊戲整合展示",
        memo: "社團課需使用視訊鏡頭與耳機麥克風。",
        competencies: ["login", "submit", "cloud", "scratch", "video", "ai_app", "ai_lit", "mindmap"],
        history: [
          { date: "2026-11-03", text: "Scratch 結合 AI 影像辨識與體感姿勢控制實作" },
          { date: "2026-10-27", text: "Teachable Machine 機器學習模型訓練概念" }
        ],
        seats: buildSampleSeats(9, 24)
      }
    ]
  };
}

let appState = loadAppState();
let clickSwapMode = false;
let firstSelectedPcForSwap = null;
let dragSourcePc = null;
let currentLotteryPc = null;
let selectedFaultTags = new Set();

// 計時器狀態
let timerRemainingSec = 0;
let timerIntervalId = null;

// ==================== 資料存取與雲端同步 ====================
function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.classes) || parsed.classes.length === 0) {
      return createDefaultState();
    }
    migrateCompetencies(parsed); // 舊版能力 id（scratch、雷射雕刻…）轉新版
    return parsed;
  } catch (err) {
    console.warn("讀取本機快取失敗，使用預設資料：", err);
    return createDefaultState();
  }
}

// ==================== 跨機同步（版本號＋通關密碼） ====================
// 同步中繼資料：{ key, version, dirty }
//   version：這台最後一次跟雲端對齊時的雲端版本號
//   dirty：這台有還沒上傳成功的修改
// 規則：雲端比較新、這台沒改 → 直接用雲端；這台改了、雲端沒變 → 上傳；
//       兩邊都改了 → 問老師要留哪一份（後端也會用版本號擋，不會互蓋）
const SYNC_META_KEY = IS_BLANK_SHARE ? "class_status_blank_sync_meta_v1" : "lotes_computer_class_sync_meta_v1";
const SYNC_PUSH_DELAY_MS = 1500;
const SYNC_FOCUS_THROTTLE_MS = 30000;

let cloudSyncDebounceTimer = null;
let syncPushing = false;
let syncPushAgain = false;
let syncForceNext = false;
let syncAdoptEpoch = 0;
let localChangeSeq = 0;
let lastFocusSyncAt = 0;
let syncConflictOpen = false;

function loadSyncMeta() {
  try {
    const m = JSON.parse(localStorage.getItem(SYNC_META_KEY) || "{}");
    return { key: m.key || "", version: Number(m.version) || 0, dirty: !!m.dirty };
  } catch (err) {
    return { key: "", version: 0, dirty: false };
  }
}

function saveSyncMeta(meta) {
  localStorage.setItem(SYNC_META_KEY, JSON.stringify(meta));
}

function getGasUrl() {
  try {
    return (localStorage.getItem(GAS_URL_KEY) || "").trim();
  } catch (err) {
    return ""; // 瀏覽器停用儲存空間（無痕模式等）時當作沒啟用同步
  }
}

function cloudSyncEnabled() {
  return !!(getGasUrl() && loadSyncMeta().key);
}

function setSyncStatus(text) {
  const el = document.getElementById("syncStatusText");
  if (el) el.textContent = `${text} (${formatTimeHMS(new Date())})`;
}

function saveAppState(triggerCloud = true) {
  appState.classes.forEach(captureAttendance);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    if (triggerCloud && cloudSyncEnabled()) {
      localChangeSeq += 1;
      const meta = loadSyncMeta();
      meta.dirty = true;
      saveSyncMeta(meta);
      setSyncStatus("已存本機，等待上傳試算表…");
      clearTimeout(cloudSyncDebounceTimer);
      cloudSyncDebounceTimer = setTimeout(pushStateToGas, SYNC_PUSH_DELAY_MS);
    } else if (!cloudSyncEnabled()) {
      setSyncStatus("已自動寫入本機（未啟用試算表同步）");
    }
  } catch (err) {
    console.error("儲存失敗：", err);
    setSyncStatus("⚠️ 本機儲存失敗");
  }
}

// 用 POST 送通關密碼（不放在網址上，避免留在瀏覽紀錄與伺服器記錄裡）
// Content-Type 用 text/plain 才不會觸發 CORS 預檢，Apps Script 的回應可以正常讀取
// 每次連線／中斷都換一個編號；舊連線的回應晚到時直接丟掉，不會被套進新連線
let syncConnEpoch = 0;

async function gasRequest(body) {
  const epoch = syncConnEpoch;
  const meta = loadSyncMeta();
  const resp = await fetch(getGasUrl(), {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ ...body, key: meta.key })
  });
  const data = await resp.json();
  if (epoch !== syncConnEpoch) throw new Error("stale_connection");
  return data || {};
}

function describeSyncError(data) {
  if (data.error === "unauthorized") return "通關密碼不對（或 Code.gs 的 SYNC_KEY 還沒改）";
  if (data.error === "busy") return "試算表忙碌中，稍後自動再試";
  if (data.error === "corrupt") return "試算表裡的資料讀不出來（可能被手動改過）";
  return `試算表回應錯誤：${data.error || "未知"}`;
}

// 換成雲端資料時，保留這台自己的畫面偏好（目前選的班、排序、投影模式）
function adoptCloudPayload(payload, version) {
  const keepActive = appState.activeClassId;
  const keepSort = appState.sortBy;
  const keepProjection = appState.projectionMode;
  migrateCompetencies(payload); // 別台還沒更新的舊版資料也轉一次
  appState = payload;
  if (appState.classes.some((c) => c.id === keepActive)) appState.activeClassId = keepActive;
  if (keepSort) appState.sortBy = keepSort;
  appState.projectionMode = !!keepProjection;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  const meta = loadSyncMeta();
  meta.version = version;
  meta.dirty = false;
  saveSyncMeta(meta);
  localChangeSeq += 1; // 讓正在進行中的上傳不要誤把 dirty 清掉
  syncAdoptEpoch += 1; // 讓正在進行中的上傳不要把版本號蓋在這份（不同內容的）資料上
  renderAll();
  setSyncStatus(`已與試算表同步（第 ${version} 版）`);
}

async function pushStateToGas(force = false) {
  if (!cloudSyncEnabled()) return;
  if (syncPushing) {
    // 上傳中又有新修改（或要求強制覆蓋）：等這次結束再送一次，強制旗標要帶過去
    syncPushAgain = true;
    if (force) syncForceNext = true;
    return;
  }
  syncPushing = true;
  const useForce = force || syncForceNext;
  syncForceNext = false;
  const seqAtSend = localChangeSeq;
  const adoptAtSend = syncAdoptEpoch;
  let recheckAfter = false;
  try {
    const meta = loadSyncMeta();
    setSyncStatus("正在上傳試算表…");
    const data = await gasRequest({ action: "save", baseVersion: meta.version, force: useForce, payload: appState });
    if (data.ok && syncAdoptEpoch !== adoptAtSend) {
      // 上傳途中這台已經改用別份雲端資料：手上的內容不是剛上傳的那份，不能標成這個版本號，重新對一次
      recheckAfter = true;
    } else if (data.ok) {
      const m = loadSyncMeta();
      m.version = data.version;
      if (localChangeSeq === seqAtSend) m.dirty = false;
      saveSyncMeta(m);
      setSyncStatus(`✅ 已寫入試算表（第 ${data.version} 版）`);
    } else if (data.error === "conflict") {
      const decision = await resolveSyncConflict(data.version);
      if (decision === "overwrite") {
        syncForceNext = true;
        syncPushAgain = true;
      }
    } else if (data.error === "corrupt") {
      if (confirm("⚠️ 試算表裡的資料讀不出來（可能被手動改過）。\n\n要用這台的資料修復雲端嗎？")) {
        syncForceNext = true;
        syncPushAgain = true;
      } else {
        setSyncStatus(`⚠️ ${describeSyncError(data)}；本機已存`);
      }
    } else {
      setSyncStatus(`⚠️ ${describeSyncError(data)}；本機已存`);
    }
  } catch (err) {
    setSyncStatus("⚠️ 連不上試算表，本機已存，下次存檔或回到此頁時再試");
  } finally {
    syncPushing = false;
    if (syncPushAgain) {
      syncPushAgain = false;
      if (loadSyncMeta().dirty) pushStateToGas();
    } else if (recheckAfter) {
      reconcileWithCloud();
    }
  }
}

// 只負責問老師、回傳決定（"cloud"／"overwrite"／"pause"），真正的強制上傳交給 pushStateToGas，
// 不然在上傳流程裡呼叫會被「上傳中」擋下改排一般上傳，又撞衝突（2026-11-10 測出來的）
async function resolveSyncConflict(cloudVersion) {
  if (syncConflictOpen) return "pause";
  syncConflictOpen = true;
  try {
    const useCloud = confirm(
      `⚠️ 雲端資料已被另一台電腦更新（第 ${cloudVersion} 版），這台也有還沒上傳的修改。\n\n` +
        "按「確定」：改用雲端版本（這台還沒上傳的修改會放棄）\n" +
        "按「取消」：再選一次要不要用這台蓋過雲端"
    );
    if (useCloud) {
      const data = await gasRequest({ action: "load" });
      if (data.ok && data.payload) adoptCloudPayload(data.payload, data.version);
      else setSyncStatus(`⚠️ ${describeSyncError(data)}`);
      return "cloud";
    }
    const overwrite = confirm(
      "要用這台的資料覆蓋雲端嗎？\n\n另一台電腦剛剛的修改會被蓋掉。\n按「取消」則兩邊都不動，同步先暫停，可以先到「☁️ 同步/備份」匯出備份再決定。"
    );
    if (overwrite) return "overwrite";
    setSyncStatus("⚠️ 跟雲端有衝突，同步暫停中（到「☁️ 同步/備份」處理）");
    return "pause";
  } finally {
    syncConflictOpen = false;
  }
}

// 開頁、切回這個分頁時跟雲端對一次
async function reconcileWithCloud() {
  if (!cloudSyncEnabled() || syncPushing) return; // 上傳中不對帳，上傳結束自己會處理
  const startVersion = loadSyncMeta().version;
  const startSeq = localChangeSeq;
  const startAdopt = syncAdoptEpoch;
  let data;
  try {
    data = await gasRequest({ action: "load" });
  } catch (err) {
    if (err.message !== "stale_connection") setSyncStatus("⚠️ 連不上試算表，先用本機資料");
    return;
  }
  // 等回應的期間這台有上傳成功、改用別份資料或又改了東西：這份回應已經過期，丟掉
  if (
    syncPushing ||
    loadSyncMeta().version !== startVersion ||
    localChangeSeq !== startSeq ||
    syncAdoptEpoch !== startAdopt
  ) {
    return;
  }
  if (!data.ok) {
    setSyncStatus(`⚠️ ${describeSyncError(data)}`);
    return;
  }
  const meta = loadSyncMeta();
  if (!data.payload) {
    if (meta.dirty) pushStateToGas();
    else setSyncStatus("試算表還是空的");
    return;
  }
  if (data.version === meta.version) {
    if (meta.dirty) pushStateToGas();
    else setSyncStatus(`已是最新（第 ${data.version} 版）`);
    return;
  }
  if (!meta.dirty) {
    adoptCloudPayload(data.payload, data.version);
    return;
  }
  const decision = await resolveSyncConflict(data.version);
  if (decision === "overwrite") await pushStateToGas(true);
}

// 第一次連線（或換網址／密碼）：一律先看雲端，不先上傳
async function connectCloudSync(url, key) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(url)) {
    alert("網址格式不對，應該長得像 https://script.google.com/macros/s/……/exec");
    return;
  }
  if (key.length < 8) {
    alert("通關密碼至少 8 碼，要跟 Code.gs 裡的 SYNC_KEY 一模一樣。");
    return;
  }
  syncConnEpoch += 1;
  clearTimeout(cloudSyncDebounceTimer);
  localStorage.setItem(GAS_URL_KEY, url);
  saveSyncMeta({ key, version: 0, dirty: false });

  let data;
  try {
    setSyncStatus("正在連線試算表…");
    data = await gasRequest({ action: "load" });
  } catch (err) {
    if (err.message === "stale_connection") return; // 連線途中又換了網址，交給新的那次
    disconnectCloudSync(false);
    alert("連不上這個網址。請確認部署時「誰可以存取」選的是「所有人」，而且網址是 /exec 結尾。");
    return;
  }
  if (!data.ok) {
    disconnectCloudSync(false);
    alert(`連線失敗：${describeSyncError(data)}`);
    return;
  }

  if (data.payload && Array.isArray(data.payload.classes)) {
    const ok = confirm(
      `雲端已經有 ${data.payload.classes.length} 個班級的資料（第 ${data.version} 版）。\n\n` +
        "這台會改用雲端資料，這台目前的資料會被取代。\n要繼續嗎？（不確定的話先按取消，匯出這台的備份）"
    );
    if (!ok) {
      disconnectCloudSync(false);
      return;
    }
    adoptCloudPayload(data.payload, data.version);
    alert("✅ 已連線，並載入雲端資料。之後這台的修改會自動上傳。");
  } else {
    const ok = confirm(
      `雲端目前是空的。要把這台的 ${appState.classes.length} 個班級上傳，當作第一份資料嗎？\n\n` +
        "（如果這台還是範例假名單，請先匯入真正的名單再連線）"
    );
    if (!ok) {
      disconnectCloudSync(false);
      return;
    }
    const meta = loadSyncMeta();
    meta.dirty = true;
    saveSyncMeta(meta);
    await pushStateToGas();
    alert("✅ 已連線並上傳。其他電腦連線時會下載這份資料。");
  }
}

function disconnectCloudSync(showMsg = true) {
  syncConnEpoch += 1;
  clearTimeout(cloudSyncDebounceTimer);
  localStorage.removeItem(GAS_URL_KEY);
  localStorage.removeItem(SYNC_META_KEY);
  setSyncStatus("已自動寫入本機（未啟用試算表同步）");
  if (showMsg) alert("已中斷同步。這台的資料留在本機，試算表裡的資料不受影響。");
}

async function pullStateFromGas() {
  if (!cloudSyncEnabled()) {
    alert("請先填網址與通關密碼，按「連線並同步」。");
    return;
  }
  if (syncPushing) {
    alert("正在上傳中，等狀態列顯示完成再按一次。");
    return;
  }
  if (!confirm("用雲端資料覆蓋這台？這台還沒上傳的修改會放棄。")) return;
  clearTimeout(cloudSyncDebounceTimer);
  try {
    const data = await gasRequest({ action: "load" });
    if (data.ok && data.payload && Array.isArray(data.payload.classes)) {
      adoptCloudPayload(data.payload, data.version);
      alert("✅ 已從試算表載入最新資料！");
    } else if (data.ok) {
      alert("⚠️ 試算表目前沒有資料。");
    } else {
      alert(`讀取失敗：${describeSyncError(data)}`);
    }
  } catch (err) {
    alert("連不上試算表。");
  }
}

// ==================== 日期與輔助函式 ====================
function getTaipeiNow() {
  return new Date();
}

function formatTimeHMS(dateObj) {
  const hh = String(dateObj.getHours()).padStart(2, "0");
  const mm = String(dateObj.getMinutes()).padStart(2, "0");
  const ss = String(dateObj.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

function formatDateISO(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function renderTopDate() {
  const now = getTaipeiNow();
  const rocYear = now.getFullYear() - 1911;
  const m = now.getMonth() + 1;
  const d = now.getDate();
  const w = WEEKDAY_NAMES[now.getDay()];
  const datePill = document.getElementById("todayDatePill");
  if (datePill) {
    datePill.textContent = `民國${rocYear}年${m}月${d}日 星期${w}`;
  }
}

function getActiveClass() {
  let cls = appState.classes.find((c) => c.id === appState.activeClassId);
  if (!cls && appState.classes.length > 0) {
    cls = appState.classes[0];
    appState.activeClassId = cls.id;
  }
  return cls;
}

// ==================== 頂部班級切換列 ====================
function renderClassTabs() {
  const container = document.getElementById("classTabsContainer");
  const sortBtn = document.getElementById("sortModeBtn");
  if (!container) return;

  const todayWeekday = getTaipeiNow().getDay(); // 1~5
  sortBtn.textContent = appState.sortBy === "grade" ? "🏠 依年級" : "📅 依課表";

  const sortedClasses = [...appState.classes].sort((a, b) => {
    if (appState.sortBy === "schedule") {
      if (a.day !== b.day) return a.day - b.day;
      return a.period - b.period;
    }
    if (a.grade !== b.grade) return a.grade - b.grade;
    return String(a.code).localeCompare(String(b.code), "zh-Hant");
  });

  container.innerHTML = "";
  sortedClasses.forEach((cls) => {
    const isToday = cls.day === todayWeekday;
    const isActive = cls.id === appState.activeClassId;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `class-tab-btn${isToday ? " is-today" : ""}${isActive ? " active" : ""}`;

    const slotLabel = `${WEEKDAY_NAMES[cls.day]}-${cls.period}`;
    btn.innerHTML = `
      <span class="slot-prefix">${slotLabel}</span>
      <span>${cls.code}</span>
      ${isToday ? '<span class="today-pill">今日</span>' : ""}
    `;
    btn.addEventListener("click", () => {
      appState.activeClassId = cls.id;
      firstSelectedPcForSwap = null;
      saveAppState(false);
      renderAll();
    });
    container.appendChild(btn);
  });
}

// 依目前時間自動定位正在上課（或今天最近一節）的班級
function autoLocateCurrentClass() {
  const now = getTaipeiNow();
  const weekday = now.getDay();
  const currentMin = now.getHours() * 60 + now.getMinutes();

  const todayClasses = appState.classes
    .filter((c) => c.day === weekday)
    .sort((a, b) => a.period - b.period);

  if (todayClasses.length === 0) {
    alert(`今天（星期${WEEKDAY_NAMES[weekday]}）課表中沒有設定班級喔！`);
    return;
  }

  let matched = todayClasses.find((c) => {
    const p = PERIOD_TIME_MAP[c.period];
    return p && currentMin >= p.startMin && currentMin <= p.endMin;
  });

  if (!matched) {
    matched = todayClasses[0];
  }

  appState.activeClassId = matched.id;
  saveAppState(false);
  renderAll();
}

// ==================== 座位網格渲染（4 排 × 8 格，共 29 台） ====================
function renderClassroomGrid() {
  const container = document.getElementById("classroomRowsContainer");
  const topPodium = document.getElementById("topPodiumBanner");
  const bottomPodium = document.getElementById("bottomPodiumBanner");
  const flipBtn = document.getElementById("projectionViewBtn");
  const appShell = document.getElementById("appShell");

  if (!container) return;
  const activeClass = getActiveClass();
  if (!activeClass) return;
  prepareAttendance(activeClass);
  renderAssignmentFilter(); // 換班時下拉選單要跟著換成那一班的作業

  // 切換學生投影視角（180度翻轉）
  const isStudentView = Boolean(appState.projectionMode);
  appShell.classList.toggle("projection-mode", isStudentView);
  topPodium.classList.toggle("hidden", !isStudentView);
  bottomPodium.classList.toggle("hidden", isStudentView);
  flipBtn.classList.toggle("active", isStudentView);
  flipBtn.textContent = isStudentView ? "👁️ 學生投影視角（點擊切回老師視角）" : "👁️ 切換學生投影視角";

  const rowsToRender = isStudentView
    ? [...CLASSROOM_ROWS_TEACHER_VIEW].reverse().map((r) => ({
        ...r,
        slots: [...r.slots].reverse()
      }))
    : CLASSROOM_ROWS_TEACHER_VIEW;

  container.innerHTML = "";

  rowsToRender.forEach((rowDef) => {
    const rowWrapper = document.createElement("div");
    rowWrapper.className = "seat-row-wrapper";

    const sideBadge = document.createElement("div");
    sideBadge.className = "row-side-badge";
    sideBadge.innerHTML = `<span>${rowDef.label}</span><small>${rowDef.subLabel}</small>`;
    rowWrapper.appendChild(sideBadge);

    const rowGrid = document.createElement("div");
    rowGrid.className = "row-seats-grid";

    rowDef.slots.forEach((pcNum) => {
      if (pcNum === null) {
        // 第 4 排的空位格（無主機空間）
        const voidSlot = document.createElement("div");
        voidSlot.className = "seat-slot-void";
        voidSlot.innerHTML = `<span>🌿 空位</span><small>巡堂 / 走道空間</small>`;
        rowGrid.appendChild(voidSlot);
        return;
      }

      const pcKey = String(pcNum);
      const pcLabel = `PC-${String(pcNum).padStart(2, "0")}`;
      const student = activeClass.seats[pcKey] || null;
      const rosterless = !classHasRoster(activeClass);
      const rosterlessNo = rosterless ? rosterlessSeatNoAt(activeClass, pcKey) : null;
      const inRosterlessRange = rosterlessNo !== null;
      const faultInfo = appState.pcRepairs[pcKey] || null;

      const card = document.createElement("div");
      card.className = "seat-card";
      card.dataset.pc = pcKey;
      card.draggable = true;

      // 沒名單的班，在班級人數（最大座號）範圍內的空席照座號標記（完成／加分／待協助／出席或請假），見 seatStatusOf
      const marks = student || (inRosterlessRange ? seatStatusOf(activeClass, pcKey) || { done: false, stars: 0, help: false, present: false, absent: false } : null);
      if (!student) card.classList.add("empty-student");
      if (marks?.done) card.classList.add("status-done");
      if (marks?.help) card.classList.add("status-help");
      if (marks?.absent) card.classList.add("status-absent");
      if (faultInfo) card.classList.add("pc-fault");
      if (firstSelectedPcForSwap === pcKey) card.classList.add("swap-selected");

      // 作業連結：選了某份作業時標出已交／未交；沒選時只顯示這個座號共交了幾份
      // 空席也算：沒匯名單（老師不放學生姓名）的班，座號 N 的連結顯示在 PC-N（見 linkSeatNoFor）
      const linkSeatNo = linkSeatNoFor(activeClass, pcKey);
      const seatLinks = linkSeatNo ? getSeatLinks(activeClass, linkSeatNo) : [];
      const activeAsg = getActiveAssignment(activeClass);
      const isSelectedGrade = activeAssignmentId && String(activeAssignmentId).startsWith(`${classGradeNumber(activeClass)}:`);
      const hasPickedAsg = Boolean(activeAsg || isSelectedGrade);
      const activeAsgUrl = linkSeatNo && activeAsg ? activeAsg.links?.[seatKeyOf(linkSeatNo)] : "";
      if ((student || inRosterlessRange) && hasPickedAsg) card.classList.add(activeAsgUrl ? "sub-done" : "sub-missing");
      else if (!student && activeAsgUrl) card.classList.add("sub-done");
      let linkBtnHtml = "";
      if (hasPickedAsg ? activeAsgUrl : seatLinks.length) {
        const tip = activeAsg ? `打開「${activeAsg.title}」` : seatLinks.map((l) => l.title).join("、");
        // 放在頭像的位置（底部按鈕列已經塞滿 4 顆，再加一顆會擠出座位格）
        linkBtnHtml = `<button type="button" class="student-avatar seat-link-avatar" data-act="links" data-pc="${pcKey}" title="${escapeHtml(tip)}">🔗${
          hasPickedAsg || seatLinks.length < 2 ? "" : `<span class="seat-link-count">${seatLinks.length}</span>`
        }</button>`;
      }

      // 頂部：座號 + 機台編號
      const seatTagText = student ? `${student.seatNo}號` : inRosterlessRange || linkBtnHtml ? `${pad2(rosterlessNo || linkSeatNo)}號` : "空席";
      const topHtml = `
        <div class="seat-card-top">
          <span class="student-no-tag">${seatTagText}</span>
          <span class="pc-id-badge">${pcLabel}</span>
        </div>
      `;

      // 若機台故障，顯示故障橫幅與「移空席」按鈕
      let faultBannerHtml = "";
      if (faultInfo) {
        const faultText = faultInfo.reason || (faultInfo.tags || []).join("、") || "設備報修中";
        faultBannerHtml = `
          <div class="pc-fault-banner" title="故障原因：${escapeHtml(faultText)}">
            <span>🛠️ ${escapeHtml(faultText.slice(0, 6))}</span>
            ${student ? `<button type="button" class="evacuate-seat-btn" data-evacuate="${pcKey}" title="將此學生臨時移至正常空席">移空席</button>` : ""}
          </div>
        `;
      }

      // 沒名單的班底部放了 4 顆標記鈕，報修改放在中段右邊
      const repairInBodyHtml =
        !student && marks
          ? `<button type="button" class="seat-mini-btn seat-repair-mini" data-act="pick-repair" data-pc="${pcKey}" title="報修這台">🛠️</button>`
          : "";

      // 中段：學生頭像與姓名（或空席提示）
      const bodyHtml = student
        ? `
          <div class="seat-card-body">
            ${linkBtnHtml || `<div class="student-avatar">${student.avatar || "🧑‍💻"}</div>`}
            <div class="student-name" title="${escapeHtml(student.name)}">${escapeHtml(student.name)}</div>
          </div>
        `
        : linkBtnHtml
          ? `
          <div class="seat-card-body">
            ${linkBtnHtml}
            <div class="empty-seat-label">已交作業</div>${repairInBodyHtml}
          </div>
        `
          : marks
            ? `
          <div class="seat-card-body">
            <div class="empty-seat-label">尚無作業連結</div>${repairInBodyHtml}
          </div>
        `
            : `
          <div class="seat-card-body">
            <div class="empty-seat-label">空位</div>
          </div>
        `;

      // 底部：微型課堂互動燈號（完成、加分、待協助、出席／請假）
      const attClass = marks?.absent ? "active-absent" : marks?.present ? "active-present" : "";
      const attIcon = marks?.absent ? "😷" : "😊";
      const attTitle = marks?.absent
        ? "所選日期請假（點擊改為有出席；抽籤自動略過）"
        : marks?.present
          ? "所選日期有出席（點擊改為請假，Shift+點擊取消標記）"
          : "標記所選日期有出席（再點一下改為請假 😷）";
      const footerHtml = marks
        ? `
          <div class="seat-card-footer">
            <button type="button" class="seat-mini-btn ${marks.done ? "active-done" : ""}" data-act="done" data-pc="${pcKey}" title="標記今日作業完成">
              ✓
            </button>
            <button type="button" class="seat-mini-btn ${marks.stars > 0 ? "active-star" : ""}" data-act="star" data-pc="${pcKey}" title="左鍵加分，Shift+左鍵扣分">
              ⭐${marks.stars || 0}
            </button>
            <button type="button" class="seat-mini-btn ${marks.help ? "active-help" : ""}" data-act="help" data-pc="${pcKey}" title="標記需要老師協助">
              🙋
            </button>
            <button type="button" class="seat-mini-btn ${attClass}" data-act="absent" data-pc="${pcKey}" title="${attTitle}">
              ${attIcon}
            </button>
          </div>
        `
        : `
          <div class="seat-card-footer">
            <button type="button" class="seat-mini-btn" data-act="pick-repair" data-pc="${pcKey}">🛠️報修</button>
          </div>
        `;

      card.innerHTML = topHtml + faultBannerHtml + bodyHtml + footerHtml;

      // 綁定卡片拖曳換位與點擊事件
      bindSeatCardEvents(card, pcKey);

      rowGrid.appendChild(card);
    });

    rowWrapper.appendChild(rowGrid);
    container.appendChild(rowWrapper);
  });

  updateLiveClassStats();
}

function bindSeatCardEvents(card, pcKey) {
  // 1. 微型互動按鈕點擊
  card.querySelectorAll("button[data-act]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const act = btn.dataset.act;
      handleSeatMiniAction(pcKey, act, e.shiftKey);
    });
  });

  // 2. 故障機台「一鍵移至空席」
  const evacuateBtn = card.querySelector("button[data-evacuate]");
  if (evacuateBtn) {
    evacuateBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      evacuateStudentToEmptyPc(pcKey);
    });
  }

  // 3. 點擊卡片（點選換位模式 vs 連動右側報修選單與編輯姓名）
  card.addEventListener("click", () => {
    if (clickSwapMode) {
      if (!firstSelectedPcForSwap) {
        firstSelectedPcForSwap = pcKey;
        renderClassroomGrid();
      } else if (firstSelectedPcForSwap === pcKey) {
        firstSelectedPcForSwap = null;
        renderClassroomGrid();
      } else {
        swapTwoSeats(firstSelectedPcForSwap, pcKey);
        firstSelectedPcForSwap = null;
        renderAll();
      }
      return;
    }

    // 同步右側報修機台下拉選單
    const repairSelect = document.getElementById("repairPcSelect");
    if (repairSelect) {
      repairSelect.value = pcKey;
      updateSelectedPcRepairUI();
    }
  });

  // 雙擊卡片可快速修改該座位學生姓名與座號（空席不能安排學生：座號固定等於機台編號）
  card.addEventListener("dblclick", () => {
    if (!getActiveClass()?.seats?.[pcKey]) return;
    promptEditSingleSeat(pcKey);
  });

  // 4. HTML5 拖曳換位
  card.addEventListener("dragstart", (e) => {
    dragSourcePc = pcKey;
    e.dataTransfer.effectAllowed = "move";
  });

  card.addEventListener("dragover", (e) => {
    e.preventDefault();
    card.classList.add("drag-over");
  });

  card.addEventListener("dragleave", () => {
    card.classList.remove("drag-over");
  });

  card.addEventListener("drop", (e) => {
    e.preventDefault();
    card.classList.remove("drag-over");
    if (dragSourcePc && dragSourcePc !== pcKey) {
      swapTwoSeats(dragSourcePc, pcKey);
      dragSourcePc = null;
      renderAll();
    }
  });
}

function swapTwoSeats(pcA, pcB) {
  const activeClass = getActiveClass();
  if (!activeClass) return;
  if (!classHasRoster(activeClass)) {
    swapRosterlessSeats(activeClass, pcA, pcB);
    saveAppState();
    return;
  }
  const temp = activeClass.seats[pcA] || null;
  activeClass.seats[pcA] = activeClass.seats[pcB] || null;
  activeClass.seats[pcB] = temp;
  saveAppState();
}

// ==================== 沒匯名單的班：照座號標記 ====================
// 老師不放學生姓名的班，rosterlessSeatOrder 記錄各機台的座號（預設 PC-N = N 號）。
// 完成／加分／待協助／請假存在 cls.seatMarks[座號]，不放進 cls.seats：放進去會被當成「有學生」，影響名單、換位、搜尋等功能。
// 有名單的班空席就是真的空著，不給標記。
function classHasRoster(cls) {
  return Object.values(cls?.seats || {}).some(Boolean);
}

// 回傳這個座位要讀寫的狀態物件：有學生就是學生本身；沒名單的班是座號標記（限班級人數範圍內）；其他（有名單的空席）回 null
function seatStatusOf(cls, pcKey, create = false) {
  if (!cls) return null;
  if (cls.seats?.[pcKey]) return cls.seats[pcKey];
  if (classHasRoster(cls)) return null;
  const seatNo = rosterlessSeatNoAt(cls, pcKey);
  if (seatNo === null) return null;
  pcKey = String(seatNo); // 狀態以座號保存，換機台時不用搬動紀錄
  if (!cls.seatMarks || typeof cls.seatMarks !== "object") {
    if (!create) return null;
    cls.seatMarks = {};
  }
  if (!cls.seatMarks[pcKey] && create) cls.seatMarks[pcKey] = { done: false, stars: 0, help: false, present: false, absent: false };
  return cls.seatMarks[pcKey] || null;
}

function handleSeatMiniAction(pcKey, act, isShift) {
  const activeClass = getActiveClass();
  if (!activeClass) return;

  if (act === "edit-seat") {
    promptEditSingleSeat(pcKey);
    return;
  }
  if (act === "pick-repair") {
    const repairSelect = document.getElementById("repairPcSelect");
    if (repairSelect) {
      repairSelect.value = pcKey;
      updateSelectedPcRepairUI();
      document.getElementById("repairReasonInput")?.focus();
    }
    return;
  }

  // 空席也可能有連結（沒匯名單的班），所以放在「沒有學生就返回」之前
  if (act === "links") {
    handleSeatLinksClick(pcKey);
    return;
  }

  if (!["done", "star", "help", "absent"].includes(act)) return;
  const student = seatStatusOf(activeClass, pcKey, true);
  if (!student) return;

  if (act === "done") {
    student.done = !student.done;
    if (student.done) student.help = false;
  } else if (act === "star") {
    if (isShift) {
      student.stars = Math.max(0, (student.stars || 0) - 1);
    } else {
      student.stars = (student.stars || 0) + 1;
    }
  } else if (act === "help") {
    student.help = !student.help;
  } else if (act === "absent") {
    if (isShift) {
      student.present = false;
      student.absent = false;
    } else if (student.absent) {
      student.absent = false;
      student.present = true;
    } else if (student.present) {
      student.present = false;
      student.absent = true;
    } else {
      student.present = true;
      student.absent = false;
    }
  }

  saveAppState();
  renderClassroomGrid();
}

function promptEditSingleSeat(pcKey) {
  editIndividualStudent(pcKey);
}

// 當機台故障時，一鍵把該座位學生移到正常的空席
function evacuateStudentToEmptyPc(faultyPcKey) {
  const activeClass = getActiveClass();
  if (!activeClass) return;
  const student = activeClass.seats[faultyPcKey];
  if (!student) return;

  // 優先找第 4 排或編號較後的正常空席
  const candidatePc = ALL_PC_NUMBERS.find((num) => {
    const key = String(num);
    return !activeClass.seats[key] && !appState.pcRepairs[key];
  });

  if (!candidatePc) {
    alert("⚠️ 目前教室內沒有其他運作正常的空席可供移位！");
    return;
  }

  activeClass.seats[String(candidatePc)] = student;
  activeClass.seats[faultyPcKey] = null;
  saveAppState();
  renderAll();
  alert(`✅ 已將 ${student.seatNo}號 ${student.name} 移至正常空席 PC-${String(candidatePc).padStart(2, "0")}！`);
}

function updateLiveClassStats() {
  const activeClass = getActiveClass();
  const statsEl = document.getElementById("classLiveStats");
  if (!activeClass || !statsEl) return;

  const hasRoster = classHasRoster(activeClass);
  const maxSeat = getClassMaxSeat(activeClass);
  let totalSeated = 0;
  let doneCount = 0;
  let starSum = 0;
  let helpCount = 0;
  let presentCount = 0;
  let absentCount = 0;

  ALL_PC_NUMBERS.forEach((num) => {
    const key = String(num);
    if (activeClass.seats[key]) totalSeated++;
    const s = seatStatusOf(activeClass, key); // 沒名單的班讀座號標記
    if (s) {
      if (s.done) doneCount++;
      starSum += s.stars || 0;
      if (s.help) helpCount++;
      if (s.present && !s.absent) presentCount++;
      if (s.absent) absentCount++;
    }
  });

  const classTotal = hasRoster ? totalSeated : ALL_PC_NUMBERS.filter(n => isRosterlessSeatActive(activeClass, n)).length;

  let subText = "";
  const activeAsg = getActiveAssignment(activeClass);
  const isSelectedGrade = activeAssignmentId && String(activeAssignmentId).startsWith(`${classGradeNumber(activeClass)}:`);
  if (activeAsg || isSelectedGrade) {
    let submitted = 0;
    if (activeAsg) {
      ALL_PC_NUMBERS.forEach((num) => {
        const no = linkSeatNoFor(activeClass, String(num));
        if (no && activeAsg.links?.[seatKeyOf(no)]) submitted++;
      });
    }
    subText = classTotal ? ` ｜ 🔗 已交 ${submitted}/${classTotal}` : ` ｜ 🔗 已交 ${submitted} 位`;
  }

  const effectiveTotal = Math.max(0, classTotal - absentCount);
  const doneText = classTotal ? `${doneCount}/${effectiveTotal}` : `${doneCount} 位`;
  statsEl.textContent = `🟢 完成 ${doneText} ｜ ⭐ 加分 ${starSum} ｜ 🙋 待協助 ${helpCount} ｜ 😊 出席 ${presentCount} ｜ 😷 請假 ${absentCount}${subText}`;
}

// ==================== 底部科技能力樹 ====================
// 能力列的編輯範圍："class"＝目前班級，"5"／"6"＝整個學年一起改。
// 刻意不存進 appState：重新整理後一律回到「各班」，免得忘了切回來、點一下就改到全學年
let compScope = "class";
// 學年模式先標記、按「確認」才寫入：能力 id → true（全學年設為具備）／false（全學年拿掉）
const compPending = new Map();

function gradeClasses(grade) {
  return appState.classes
    .filter((c) => Number(c.grade) === Number(grade))
    .sort((a, b) => String(a.code).localeCompare(String(b.code), "zh-Hant", { numeric: true }));
}

function confirmDiscardCompPending() {
  if (!compPending.size) return true;
  if (!confirm(`還有 ${compPending.size} 項標記沒按「確認套用」，要放棄嗎？`)) return false;
  compPending.clear();
  return true;
}

function applyCompPending() {
  const targets = gradeClasses(compScope);
  if (!compPending.size || !targets.length) return;
  targets.forEach((cls) => {
    const have = new Set((cls.competencies || []).filter((id) => TECH_COMPETENCY_IDS.has(id)));
    compPending.forEach((on, id) => (on ? have.add(id) : have.delete(id)));
    setTechCompetencies(cls, TECH_COMPETENCIES.filter((c) => have.has(c.id)).map((c) => c.id));
  });
  compPending.clear();
  saveAppState();
  renderCompetencyBar();
}

function renderCompPendingBar(targets) {
  const bar = document.getElementById("compPendingBar");
  if (!bar) return;
  if (compScope === "class" || !compPending.size) {
    bar.classList.add("hidden");
    bar.innerHTML = "";
    return;
  }
  const nameOf = Object.fromEntries(TECH_COMPETENCIES.map((c) => [c.id, c.name]));
  const adds = [...compPending].filter(([, on]) => on).map(([id]) => nameOf[id]);
  const dels = [...compPending].filter(([, on]) => !on).map(([id]) => nameOf[id]);
  bar.classList.remove("hidden");
  bar.innerHTML = `<span class="comp-pending-text">待套用到 ${targets.map((c) => escapeHtml(c.code)).join("、")}：${
    adds.length ? `<b class="comp-add">＋${adds.map(escapeHtml).join("、")}</b>` : ""
  }${adds.length && dels.length ? "　" : ""}${dels.length ? `<b class="comp-del">－${dels.map(escapeHtml).join("、")}</b>` : ""}</span>
    <button type="button" class="primary-btn" id="compPendingApplyBtn">✅ 確認套用到 ${targets.length} 班</button>
    <button type="button" class="secondary-btn" id="compPendingCancelBtn">↩ 取消</button>`;
  bar.querySelector("#compPendingApplyBtn").addEventListener("click", applyCompPending);
  bar.querySelector("#compPendingCancelBtn").addEventListener("click", () => {
    compPending.clear();
    renderCompetencyBar();
  });
}

// 只換正式能力清單裡的項目，其他舊 id（畫面上看不到）原樣保留
function setTechCompetencies(cls, ids) {
  const legacy = (cls.competencies || []).filter((id) => !TECH_COMPETENCY_IDS.has(id));
  cls.competencies = [...ids, ...legacy];
}

function renderCompScopeSwitch() {
  const box = document.getElementById("compScopeSwitch");
  if (!box) return;
  if (compScope !== "class" && !gradeClasses(compScope).length) compScope = "class";
  const opts = [["class", "各班"]];
  if (gradeClasses(5).length) opts.push(["5", "五年級學年"]);
  if (gradeClasses(6).length) opts.push(["6", "六年級學年"]);
  box.innerHTML = opts
    .map(([v, label]) => `<button type="button" data-scope="${v}" class="${compScope === v ? "active" : ""}">${label}</button>`)
    .join("");
  box.querySelectorAll("button").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (btn.dataset.scope === compScope || !confirmDiscardCompPending()) return;
      compScope = btn.dataset.scope;
      renderCompetencyBar();
    })
  );
}

// 名稱格式是「三年級_中英輸入」；每個年級的第一項換到新的一列開頭
function competencyGradeStart(idx) {
  const gradeOf = (c) => c.name.split("_")[0];
  return idx === 0 || gradeOf(TECH_COMPETENCIES[idx]) !== gradeOf(TECH_COMPETENCIES[idx - 1]);
}

function renderGradeCompetencyBar(grid, classLabel, countPill) {
  const targets = gradeClasses(compScope);
  const gradeName = compScope === "6" ? "六年級" : "五年級";
  const sets = targets.map((c) => new Set(c.competencies || []));
  const haveCount = (id) => sets.filter((s) => s.has(id)).length;
  const full = TECH_COMPETENCIES.filter((c) => haveCount(c.id) === targets.length).length;
  const partial = TECH_COMPETENCIES.filter((c) => {
    const n = haveCount(c.id);
    return n > 0 && n < targets.length;
  }).length;
  classLabel.textContent = `${gradeName}學年（${targets.map((c) => c.code).join("、")}）`;
  countPill.textContent = `全學年具備 ${full} / ${TECH_COMPETENCIES.length} 項${partial ? `，${partial} 項只有部分班` : ""}`;

  grid.innerHTML = "";
  TECH_COMPETENCIES.forEach((item, idx) => {
    const n = haveCount(item.id);
    const all = n === targets.length;
    const btn = document.createElement("button");
    btn.type = "button";
    const mark = compPending.has(item.id) ? (compPending.get(item.id) ? " pending-add" : " pending-del") : "";
    btn.className = `comp-item-btn${all ? " achieved" : n ? " partial" : ""}${mark}${competencyGradeStart(idx) ? " grade-start" : ""}`;
    btn.title = `${n} / ${targets.length} 班具備。點一下標記，按「確認套用」才會寫入`;
    btn.innerHTML = `<span>${mark ? (compPending.get(item.id) ? "＋" : "－") : all ? "✓" : item.icon}</span><span>${item.name}</span>${
      !all && n ? `<span class="comp-partial-count">${n}/${targets.length}</span>` : ""
    }`;
    // 標記循環：都沒有 → 設為具備 → 取消；每班都有 → 拿掉 → 取消；部分班有 → 設為具備 → 拿掉 → 取消
    btn.addEventListener("click", () => {
      const cur = compPending.has(item.id) ? compPending.get(item.id) : null;
      let next;
      if (cur === null) next = all ? false : true;
      else if (cur === true && n > 0 && !all) next = false;
      else next = null;
      if (next === null) compPending.delete(item.id);
      else compPending.set(item.id, next);
      renderCompetencyBar();
    });
    grid.appendChild(btn);
  });
  renderCompPendingBar(targets);
}

function renderCompetencyBar() {
  const activeClass = getActiveClass();
  const grid = document.getElementById("competencyGrid");
  const classLabel = document.getElementById("competencyClassLabel");
  const countPill = document.getElementById("competencyCountPill");
  if (!activeClass || !grid) return;
  renderCompScopeSwitch();
  grid.closest(".competency-bar")?.classList.toggle("grade-scope", compScope !== "class");
  if (compScope !== "class") {
    renderGradeCompetencyBar(grid, classLabel, countPill);
    return;
  }
  renderCompPendingBar([]);

  const achievedSet = new Set(activeClass.competencies || []);
  classLabel.textContent = activeClass.code;
  // 舊 id 不算進來，免得出現「20 / 18 項」
  countPill.textContent = `已具備 ${[...achievedSet].filter((id) => TECH_COMPETENCY_IDS.has(id)).length} / ${TECH_COMPETENCIES.length} 項`;

  grid.innerHTML = "";
  TECH_COMPETENCIES.forEach((item, idx) => {
    const isAchieved = achievedSet.has(item.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `comp-item-btn${isAchieved ? " achieved" : ""}${competencyGradeStart(idx) ? " grade-start" : ""}`;
    btn.innerHTML = `<span>${ isAchieved ? "✓" : item.icon }</span><span>${item.name}</span>`;
    btn.addEventListener("click", () => {
      if (achievedSet.has(item.id)) {
        achievedSet.delete(item.id);
      } else {
        achievedSet.add(item.id);
      }
      activeClass.competencies = Array.from(achievedSet);
      saveAppState();
      renderCompetencyBar();
    });
    grid.appendChild(btn);
  });
}

// ==================== 右側欄：教學進度與歷程紀錄 ====================
function renderProgressSidebar() {
  const activeClass = getActiveClass();
  if (!activeClass) return;

  const codeBadge = document.getElementById("activeClassCodeBadge");
  const scheduleText = document.getElementById("activeClassScheduleText");
  const todayInput = document.getElementById("todayProgressInput");
  const nextInput = document.getElementById("nextProgressInput");
  const memoInput = document.getElementById("classMemoInput");
  const countPill = document.getElementById("historyCountPill");
  const listContainer = document.getElementById("historyListContainer");

  const periodMeta = PERIOD_TIME_MAP[activeClass.period] || { label: `第${activeClass.period}節`, time: "" };
  codeBadge.textContent = activeClass.code;
  scheduleText.textContent = `週${WEEKDAY_NAMES[activeClass.day]} ${periodMeta.label} (${periodMeta.time})`;

  todayInput.value = activeClass.todayProgress || "";
  nextInput.value = activeClass.nextProgress || "";
  memoInput.value = activeClass.memo || "";

  // 快速帶入單元依目前班級年級與學期只顯示對應單元（9～1 月顯示上學期、2～6 月顯示下學期）
  const quickSelect = document.getElementById("quickUnitSelect");
  if (quickSelect) {
    const classGrade = resolveClassroomGrade(activeClass);
    const currentTerm = getCurrentSemesterTerm();
    quickSelect.querySelectorAll("optgroup[data-grade], optgroup[data-term]").forEach((group) => {
      const gradeOk = !classGrade || !group.dataset.grade || Number(group.dataset.grade) === classGrade;
      const termOk = !group.dataset.term || group.dataset.term === currentTerm;
      const visible = gradeOk && termOk;
      group.hidden = !visible;
      group.disabled = !visible;
    });
    quickSelect.value = "";
  }

  const historyArr = activeClass.history || [];
  countPill.textContent = `${historyArr.length} 筆歷程`;

  listContainer.innerHTML = "";
  historyArr.forEach((entry, idx) => {
    const row = document.createElement("div");
    row.className = "history-item";
    row.innerHTML = `
      <div class="history-item-main">
        <div class="history-date-row">
          <span>📅 ${escapeHtml(entry.date)}</span>
          ${idx === 0 ? '<span class="latest-tag">最新</span>' : ""}
        </div>
        <div class="history-text">${escapeHtml(entry.text)}</div>
      </div>
      <button type="button" class="history-del-btn" title="刪除此筆紀錄">🗑️</button>
    `;
    row.querySelector(".history-del-btn").addEventListener("click", () => {
      activeClass.history.splice(idx, 1);
      saveAppState();
      renderProgressSidebar();
    });
    listContainer.appendChild(row);
  });
}

// ==================== 右下角：機台設備報修專區 ====================
function renderRepairPanel() {
  const activeClass = getActiveClass();
  const selectEl = document.getElementById("repairPcSelect");
  const summaryPill = document.getElementById("repairSummaryPill");
  const faultListEl = document.getElementById("activeFaultList");
  if (!selectEl || !activeClass) return;

  const previousVal = selectEl.value || "1";
  selectEl.innerHTML = "";

  ALL_PC_NUMBERS.forEach((num) => {
    const key = String(num);
    const pcLabel = `PC-${String(num).padStart(2, "0")}`;
    const student = activeClass.seats[key];
    const fault = appState.pcRepairs[key];
    const opt = document.createElement("option");
    opt.value = key;
    const studentText = student ? `${student.seatNo}號 ${student.name}` : "空席";
    const faultPrefix = fault ? "🔴 [待修] " : "🟢 ";
    opt.textContent = `${faultPrefix}${pcLabel} (${studentText})`;
    selectEl.appendChild(opt);
  });

  selectEl.value = ALL_PC_NUMBERS.includes(Number(previousVal)) ? previousVal : "1";

  const faultyKeys = Object.keys(appState.pcRepairs);
  if (faultyKeys.length === 0) {
    summaryPill.className = "repair-summary-pill ok";
    summaryPill.textContent = "🟢 全機正常 (0/29)";
    faultListEl.innerHTML = `<div class="all-healthy-banner">🟢 全教室 29 台機台設備運作正常</div>`;
  } else {
    summaryPill.className = "repair-summary-pill fault";
    summaryPill.textContent = `🔴 待修 ${faultyKeys.length} 台 (${faultyKeys.length}/29)`;
    faultListEl.innerHTML = "";
    faultyKeys
      .sort((a, b) => Number(a) - Number(b))
      .forEach((k) => {
        const info = appState.pcRepairs[k];
        const chip = document.createElement("div");
        chip.className = "fault-chip-item";
        chip.innerHTML = `
          <span>🔴 PC-${String(k).padStart(2, "0")}：${escapeHtml(info.reason || "設備故障")}</span>
          <button type="button" class="quick-fix-mini-btn" data-fix="${k}">✅ 完修</button>
        `;
        chip.querySelector("button").addEventListener("click", () => {
          delete appState.pcRepairs[k];
          saveAppState();
          renderAll();
        });
        faultListEl.appendChild(chip);
      });
  }

  updateSelectedPcRepairUI();
}

function updateSelectedPcRepairUI() {
  const selectEl = document.getElementById("repairPcSelect");
  const statusBadge = document.getElementById("selectedPcStatusBadge");
  const reasonInput = document.getElementById("repairReasonInput");
  if (!selectEl) return;

  const pcKey = selectEl.value;
  const fault = appState.pcRepairs[pcKey];

  selectedFaultTags.clear();
  if (fault) {
    statusBadge.className = "pc-single-status fault";
    statusBadge.textContent = "🔴 報修待處理";
    reasonInput.value = fault.reason || "";
    (fault.tags || []).forEach((t) => selectedFaultTags.add(t));
  } else {
    statusBadge.className = "pc-single-status ok";
    statusBadge.textContent = "🟢 正常運作";
    reasonInput.value = "";
  }

  document.querySelectorAll(".fault-tag-btn").forEach((btn) => {
    btn.classList.toggle("selected", selectedFaultTags.has(btn.dataset.fault));
  });
}

// ==================== 隨機抽籤動畫 ====================
function runRandomLottery() {
  const activeClass = getActiveClass();
  if (!activeClass) return;

  const hasRoster = classHasRoster(activeClass);
  const maxSeat = getClassMaxSeat(activeClass);
  const candidates = ALL_PC_NUMBERS.map((n) => String(n)).filter((key) => {
    if (hasRoster) {
      const s = activeClass.seats[key];
      return s && !s.absent;
    }
    if (rosterlessSeatNoAt(activeClass, key) === null) return false;
    const m = seatStatusOf(activeClass, key);
    return !m?.absent;
  });

  if (candidates.length === 0) {
    alert("本班目前沒有可抽籤的出席學生！");
    return;
  }

  let steps = 0;
  const totalSteps = 14;
  const interval = setInterval(() => {
    document.querySelectorAll(".seat-card.lottery-highlight").forEach((el) => {
      el.classList.remove("lottery-highlight");
    });
    const randKey = candidates[Math.floor(Math.random() * candidates.length)];
    const cardEl = document.querySelector(`.seat-card[data-pc="${randKey}"]`);
    if (cardEl) cardEl.classList.add("lottery-highlight");
    steps++;

    if (steps >= totalSteps) {
      clearInterval(interval);
      currentLotteryPc = randKey;
      showLotteryWinnerModal(randKey);
    }
  }, 65);
}

function showLotteryWinnerModal(pcKey) {
  const activeClass = getActiveClass();
  if (!activeClass) return;
  const student = activeClass.seats[pcKey];
  const marks = seatStatusOf(activeClass, pcKey);
  if (!student && !marks) return;

  document.getElementById("lotteryPcTag").textContent = `PC-${String(pcKey).padStart(2, "0")}`;
  document.getElementById("lotteryAvatar").textContent = student?.avatar || "🎉";
  document.getElementById("lotteryStudentName").textContent = student
    ? `${student.seatNo}號 ${student.name}`
    : `${pad2(rosterlessSeatNoAt(activeClass, pcKey))}號`;
  const stars = (student || marks)?.stars || 0;
  document.getElementById("lotterySeatInfo").textContent = `${activeClass.code} 班 ｜ 目前累積 ⭐ ${stars} 顆星`;
  document.getElementById("lotteryModal").classList.remove("hidden");
}

// ==================== 跨班搜尋學生 / 座號 / 機台 ====================
function handleGlobalSearch(query) {
  const dropdown = document.getElementById("searchDropdown");
  const q = query.trim().toLowerCase();
  if (!q) {
    dropdown.classList.add("hidden");
    return;
  }

  const results = [];
  appState.classes.forEach((cls) => {
    ALL_PC_NUMBERS.forEach((num) => {
      const key = String(num);
      const pcCode = `pc-${String(num).padStart(2, "0")}`;
      const s = cls.seats[key];
      if (!s) return;
      if (
        s.name.toLowerCase().includes(q) ||
        s.seatNo.includes(q) ||
        pcCode.includes(q)
      ) {
        results.push({
          classId: cls.id,
          classCode: cls.code,
          pcKey: key,
          seatNo: s.seatNo,
          name: s.name
        });
      }
    });
  });

  dropdown.innerHTML = "";
  if (results.length === 0) {
    dropdown.innerHTML = `<div class="search-result-item">找不到符合「${escapeHtml(query)}」的學生</div>`;
  } else {
    results.slice(0, 15).forEach((item) => {
      const div = document.createElement("div");
      div.className = "search-result-item";
      div.innerHTML = `
        <span><strong>${escapeHtml(item.name)}</strong> (${item.seatNo}號)</span>
        <span class="pc-id-badge">${item.classCode}班・PC-${String(item.pcKey).padStart(2, "0")}</span>
      `;
      div.addEventListener("click", () => {
        appState.activeClassId = item.classId;
        dropdown.classList.add("hidden");
        document.getElementById("studentSearchInput").value = "";
        renderAll();
        const targetCard = document.querySelector(`.seat-card[data-pc="${item.pcKey}"]`);
        if (targetCard) {
          targetCard.classList.add("search-highlight");
          targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
          setTimeout(() => targetCard.classList.remove("search-highlight"), 3500);
        }
      });
      dropdown.appendChild(div);
    });
  }
  dropdown.classList.remove("hidden");
}

// ==================== 各班進度對照總覽彈窗 ====================
function openGradeOverviewModal() {
  const content = document.getElementById("gradeOverviewContent");
  const rowsHtml = appState.classes
    .map((cls) => {
      const pMeta = PERIOD_TIME_MAP[cls.period] || { label: `第${cls.period}節` };
      const lastDate = cls.history?.[0]?.date || "尚無紀錄";
      return `
        <tr>
          <td><strong>${escapeHtml(cls.code)}</strong></td>
          <td>週${WEEKDAY_NAMES[cls.day]} ${pMeta.label}</td>
          <td>${escapeHtml(cls.todayProgress || "—")}</td>
          <td>${escapeHtml(cls.nextProgress || "—")}</td>
          <td>${lastDate} (${(cls.history || []).length}筆)</td>
          <td>${(cls.competencies || []).filter((id) => TECH_COMPETENCY_IDS.has(id)).length} / ${TECH_COMPETENCIES.length} 項</td>
        </tr>
      `;
    })
    .join("");

  content.innerHTML = `
    <table class="overview-table">
      <thead>
        <tr>
          <th>班級</th>
          <th>上課節次</th>
          <th>今日 / 上次進度</th>
          <th>下次預定進度</th>
          <th>最近紀錄日期</th>
          <th>已具備科技能力</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  `;
  document.getElementById("gradeOverviewModal").classList.remove("hidden");
}

// ==================== 班級與學生名單管理彈窗 ====================
function openRosterModal() {
  const activeClass = getActiveClass();
  if (!activeClass) return;

  document.getElementById("rosterModalClassTitle").textContent = activeClass.code;
  document.getElementById("editClassCodeInput").value = activeClass.code;
  document.getElementById("editClassDaySelect").value = String(activeClass.day);
  document.getElementById("editClassPeriodSelect").value = String(activeClass.period);
  const sizeInput = document.getElementById("editClassSizeInput");
  if (sizeInput) sizeInput.value = String(getClassMaxSeat(activeClass));

  renderIndividualRoster();
  const lines = [];
  ALL_PC_NUMBERS.forEach((num) => {
    const s = activeClass.seats[String(num)];
    if (s) {
      lines.push(`${s.seatNo},${s.name}`);
    } else {
      lines.push("");
    }
  });
  // 移除尾端空白行方便編輯
  while (lines.length > 0 && !lines[lines.length - 1]) {
    lines.pop();
  }
  document.getElementById("bulkRosterTextarea").value = lines.join("\n");
  document.getElementById("rosterModal").classList.remove("hidden");
}

// ==================== 名單解析與排座（單班、全年級共用） ====================
const ROSTER_HEADER_PATTERN = /座號|座次|姓名|名字|班級|班別|年級|學號/;

function pad2(n) {
  return String(n).padStart(2, "0");
}

// 一行文字切成欄位：有 Tab／逗號就照它切，否則照空白切
// Tab／逗號切出來的空欄要保留（例如「501,,05,王小明」的備註欄沒填），刪掉會讓欄位跟標題對不上、漏掉學生
function splitRosterLine(line) {
  const cleaned = line.replace(/^﻿/, "").replace(/\s+$/, "");
  if (!cleaned.trim()) return [];
  if (/\t|,|，/.test(cleaned)) {
    return cleaned.split(/\t|,|，/).map((p) => p.trim().replace(/^"(.*)"$/, "$1").trim());
  }
  return cleaned.trim().split(/\s+/);
}

// 單班名單：回傳每位學生想坐的 PC。
// 只要有任何一行帶座號 → 照座號坐（空行忽略）；全部都沒座號 → 照行的順序坐（空行／「空席」保留為空位，相容舊用法）
function parseSingleClassLines(rawLines) {
  const parsed = rawLines.map((raw) => {
    const line = raw.trim();
    if (!line || line === "空席" || line === "空") return { type: "blank" };
    const parts = splitRosterLine(line).filter(Boolean); // 單班只有座號、姓名兩欄，空欄直接略過
    if (parts.length >= 2 && /^\d{1,3}$/.test(parts[0])) {
      return { type: "student", seatNo: Number(parts[0]), name: parts.slice(1).join(" ") };
    }
    if (ROSTER_HEADER_PATTERN.test(line) && !/\d/.test(line)) return { type: "skip", text: line };
    if (/^\d+$/.test(line)) return { type: "skip", text: line };
    return { type: "student", seatNo: null, name: line };
  });

  const hasSeatNumbers = parsed.some((p) => p.type === "student" && p.seatNo);
  const entries = [];
  const skipped = parsed.filter((p) => p.type === "skip").map((p) => p.text);
  let lineSlot = 0;
  parsed.forEach((p) => {
    if (p.type === "skip") return;
    if (!hasSeatNumbers) lineSlot += 1;
    if (p.type !== "student") return;
    entries.push({
      preferredPc: hasSeatNumbers ? p.seatNo : lineSlot,
      seatNo: p.seatNo,
      name: p.name
    });
  });
  return { entries, skipped };
}

// 照 preferredPc 排入 PC-01～29；座號重複或超過 29 的，從 PC-29 往回補進空著的機台
// （缺號留下的空位在前排中間，補進去座號跟機台會對不上；後排本來就是空位多的地方），再排不下的回傳 overflow
// 同名學生沿用原本的頭像與星星
function placeStudentsInSeats(entries, existingClass) {
  if (existingClass) prepareAttendance(existingClass);
  const oldByName = Object.create(null);
  const usedOldIds = new Set();
  Object.values(existingClass?.seats || {}).forEach((s) => {
    if (s && s.name) oldByName[s.name] = Object.hasOwn(oldByName, s.name) ? null : s;
  });
  const makeStudent = (entry, pc) => {
    const candidate = Object.values(existingClass?.seats || {}).find(s =>
      s && s.name === entry.name && Number(s.seatNo) === Number(entry.seatNo)) || oldByName[entry.name];
    const old = candidate && !usedOldIds.has(candidate.id) ? candidate : null;
    if (old) usedOldIds.add(old.id);
    return {
      ...(old || {}),
      id: old?.id || `student_${crypto.randomUUID()}`,
      seatNo: pad2(entry.seatNo || pc),
      name: entry.name,
      avatar: old?.avatar || AVATAR_POOL[(pc + String(existingClass?.code || "").length) % AVATAR_POOL.length],
      done: old?.done || false,
      stars: old?.stars || 0,
      help: old?.help || false,
      present: old?.present || false,
      absent: old?.absent || false
    };
  };

  const seats = {};
  ALL_PC_NUMBERS.forEach((pc) => (seats[String(pc)] = null));
  const queue = [];
  entries.forEach((entry) => {
    const pc = Number(entry.preferredPc);
    if (pc >= 1 && pc <= 29 && !seats[String(pc)]) {
      seats[String(pc)] = makeStudent(entry, pc);
    } else {
      queue.push(entry);
    }
  });
  [...ALL_PC_NUMBERS].reverse().forEach((pc) => {
    if (!seats[String(pc)] && queue.length) seats[String(pc)] = makeStudent(queue.shift(), pc);
  });
  return { seats, overflow: queue };
}

// ==================== 全年級名單大量匯入 ====================
const SHEETJS_URL = "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
let bulkImportSourceRows = null; // 從檔案讀進來的 [{ sheetName, rows }]；null 表示用文字框
let bulkImportParsed = null;

const CN_DIGITS = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function chineseNumeralsToDigits(str) {
  return String(str).replace(/[一二三四五六七八九十]+/g, (m) => {
    if (m === "十") return "10";
    if (m.startsWith("十")) return String(10 + (CN_DIGITS[m[1]] || 0));
    if (m.length === 1) return String(CN_DIGITS[m]);
    if (m.length === 2 && m[1] === "十") return String(CN_DIGITS[m[0]] * 10);
    return m;
  });
}

// 501／5年1班／五年一班／5-1／（年級 5、班級 1）→ "501"
function normalizeClassCode(gradeVal, classVal) {
  const c = chineseNumeralsToDigits(String(classVal || "").trim()).replace(/\s+/g, "");
  const g = chineseNumeralsToDigits(String(gradeVal || "").trim()).replace(/年級?|\s+/g, "");
  if (/^\d{3}$/.test(c)) return c;
  let m = c.match(/^(\d)年(\d{1,2})班?$/);
  if (m) return m[1] + pad2(m[2]);
  m = c.match(/^(\d)[-_.](\d{1,2})$/);
  if (m) return m[1] + pad2(m[2]);
  const cNum = c.replace(/班$/, "");
  if (/^\d{1,2}$/.test(cNum) && /^\d$/.test(g)) return g + pad2(cNum);
  // 羅東國小班名：忠孝仁愛信義＝1～6（老師 2026-11-10 確認）。五年忠班／五忠／5忠班 → 501
  m = c.match(/^(\d)年?([忠孝仁愛信義])班?$/);
  if (m) return m[1] + pad2(CLASS_NAME_ORDER.indexOf(m[2]) + 1);
  if (/^[忠孝仁愛信義]班?$/.test(c) && /^\d$/.test(g)) return g + pad2(CLASS_NAME_ORDER.indexOf(c[0]) + 1);
  return null;
}
const CLASS_NAME_ORDER = "忠孝仁愛信義";

// ==================== 套用課表（批次設定各班上課星期與節次） ====================
// 預設是儲三翔老師 115 學年上學期授課課表；下學期換課表時改這段或直接在彈窗裡改文字
const DEFAULT_TIMETABLE_TEXT = IS_BLANK_SHARE ? "" : [
  "五年忠班 星期一 第3節",
  "六年仁班 星期一 第6節",
  "四年信班 星期一 第7節",
  "五年義班 星期二 第2節",
  "六年信班 星期二 第3節",
  "五年信班 星期二 第4節",
  "六年愛班 星期四 第1節",
  "五年愛班 星期四 第2節",
  "五年仁班 星期四 第4節",
  "五年孝班 星期五 第2節",
  "六年忠班 星期五 第4節",
  "六年孝班 星期五 第5節"
].join("\n");

const WEEKDAY_CHARS = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5 };

// 一行：班級 星期 節次。星期接受「星期一／週一／一／1」，節次接受「第3節／3」
function parseTimetableText(text) {
  const entries = [];
  const errors = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const parts = line.split(/[\s,，\t]+/).filter(Boolean);
    const where = `第 ${i + 1} 行「${line}」`;
    if (parts.length < 3) {
      errors.push(`${where}：要有班級、星期、節次三欄`);
      return;
    }
    const code = normalizeClassCode("", parts[0]);
    const dayToken = parts[1].replace(/^(星期|週|周)/, "");
    const day = WEEKDAY_CHARS[dayToken] || (/^[1-5]$/.test(dayToken) ? Number(dayToken) : null);
    const periodMatch = chineseNumeralsToDigits(parts[2]).match(/^第?(\d)節?$/);
    const period = periodMatch ? Number(periodMatch[1]) : null;
    if (!code) errors.push(`${where}：看不出是哪一班`);
    else if (!day) errors.push(`${where}：星期要是一～五`);
    else if (!period || !PERIOD_TIME_MAP[period]) errors.push(`${where}：節次要是 1～7`);
    else entries.push({ code, day, period });
  });
  return { entries, errors };
}

function openTimetableModal() {
  const ta = document.getElementById("timetableTextarea");
  if (!ta.value.trim()) ta.value = DEFAULT_TIMETABLE_TEXT;
  document.getElementById("timetableModal").classList.remove("hidden");
}

function applyTimetable() {
  const { entries, errors } = parseTimetableText(document.getElementById("timetableTextarea").value);
  if (errors.length) {
    alert(`有 ${errors.length} 行看不懂，先修正再套用：\n\n${errors.slice(0, 8).join("\n")}`);
    return;
  }
  if (!entries.length) {
    alert("沒有讀到任何一行課表。");
    return;
  }
  const dupCodes = entries.map((e) => e.code).filter((c, i, arr) => arr.indexOf(c) !== i);
  if (dupCodes.length) {
    alert(`同一班出現兩次：${[...new Set(dupCodes)].join("、")}\n目前每班只能設一個上課時段，請留一行就好。`);
    return;
  }

  const created = entries
    .filter((e) => !appState.classes.some((c) => String(c.code) === e.code))
    .map((e) => e.code)
    .sort();
  const notInTimetable = appState.classes.filter((c) => !entries.some((e) => e.code === String(c.code))).map((c) => c.code);
  const lines = entries.map((e) => `${e.code}：星期${WEEKDAY_NAMES[e.day]} 第${e.period}節`).join("\n");
  if (
    !confirm(
      `要設定 ${entries.length} 班的上課時間：\n\n${lines}\n\n` +
        (created.length ? `新建（名單是空的，之後再匯入）：${created.join("、")}\n` : "") +
        (notInTimetable.length ? `課表沒有、維持原樣：${notInTimetable.join("、")}\n` : "") +
        "\n確定套用？"
    )
  ) {
    return;
  }

  entries.forEach((e, idx) => {
    let cls = appState.classes.find((c) => String(c.code) === e.code);
    if (!cls) {
      const seats = {};
      ALL_PC_NUMBERS.forEach((pc) => (seats[String(pc)] = null));
      cls = {
        id: `cls_${Date.now()}_${idx}`,
        code: e.code,
        grade: Math.floor(Number(e.code) / 100),
        todayProgress: "",
        nextProgress: "",
        memo: "",
        competencies: [],
        history: [],
        seats
      };
      appState.classes.push(cls);
    }
    cls.day = e.day;
    cls.period = e.period;
  });
  saveAppState();
  renderAll();
  document.getElementById("timetableModal").classList.add("hidden");
  alert(
    `✅ 已套用課表。` +
      (notInTimetable.length ? `\n\n課表上沒有的班級（${notInTimetable.join("、")}）沒有動，不需要的話可以用「勾選批次刪除班級」清掉。` : "")
  );
}

function textToRows(text) {
  return text.split(/\r?\n/).map(splitRosterLine);
}

function parseBulkTables(tables) {
  const byClass = new Map();
  const errors = [];
  let total = 0;

  const addStudent = (code, seat, name, where) => {
    if (!code) {
      errors.push(`${where}：看不出是哪一班`);
      return;
    }
    if (!/^\d{1,3}$/.test(String(seat))) {
      errors.push(`${where}：座號「${seat || "（空）"}」不是數字`);
      return;
    }
    if (!name) {
      errors.push(`${where}：沒有姓名`);
      return;
    }
    if (!byClass.has(code)) byClass.set(code, []);
    byClass.get(code).push({ preferredPc: Number(seat), seatNo: Number(seat), name: String(name).trim() });
    total += 1;
  };

  tables.forEach(({ sheetName, rows }) => {
    const sheetLabel = sheetName ? `「${sheetName}」` : "";
    const sheetClass = sheetName ? normalizeClassCode("", sheetName) : null;
    const headerIdx = rows.slice(0, 5).findIndex((r) => r.some((cell) => ROSTER_HEADER_PATTERN.test(cell)));

    if (headerIdx >= 0) {
      const header = rows[headerIdx];
      const findCol = (re) => header.findIndex((h) => re.test(h));
      const gradeCol = findCol(/年級/);
      const classCol = header.findIndex((h) => /班級|班別|^班$/.test(h) && !/^年級$/.test(h));
      const seatCol = findCol(/座號|座次/);
      const nameCol = findCol(/姓名|名字/);
      if (seatCol < 0 || nameCol < 0) {
        errors.push(`${sheetLabel}標題列找不到「座號」或「姓名」欄`);
        return;
      }
      rows.slice(headerIdx + 1).forEach((r, i) => {
        if (!r.some(Boolean)) return;
        const code =
          classCol >= 0 || gradeCol >= 0
            ? normalizeClassCode(gradeCol >= 0 ? r[gradeCol] : "", classCol >= 0 ? r[classCol] : "")
            : sheetClass;
        addStudent(code, r[seatCol], r[nameCol], `${sheetLabel}第 ${headerIdx + i + 2} 列`);
      });
      return;
    }

    rows.forEach((raw, i) => {
      const r = raw.filter(Boolean);
      if (!r.length) return;
      const where = `${sheetLabel}第 ${i + 1} 列`;
      if (r.length >= 4 && /^\d$/.test(r[0]) && /^\d{1,2}$/.test(r[1]) && /^\d{1,3}$/.test(r[2])) {
        addStudent(normalizeClassCode(r[0], r[1]), r[2], r[3], where);
      } else if (r.length >= 3) {
        // 班級、座號、姓名；也接受 班級、姓名、座號
        if (!/^\d{1,3}$/.test(r[1]) && /^\d{1,3}$/.test(r[2])) addStudent(normalizeClassCode("", r[0]), r[2], r[1], where);
        else addStudent(normalizeClassCode("", r[0]), r[1], r.slice(2).join(" "), where);
      } else if (r.length === 2 && sheetClass) {
        addStudent(sheetClass, r[0], r[1], where);
      } else {
        errors.push(`${where}：欄位不夠（要有班級、座號、姓名）`);
      }
    });
  });

  return { byClass, errors, total };
}

function resetBulkImportPreview() {
  bulkImportParsed = null;
  document.getElementById("bulkImportPreview").innerHTML = "";
  document.getElementById("bulkImportApplyBtn").disabled = true;
}

function previewBulkImport() {
  const tables = bulkImportSourceRows || [
    { sheetName: "", rows: textToRows(document.getElementById("bulkImportTextarea").value) }
  ];
  const result = parseBulkTables(tables);
  const box = document.getElementById("bulkImportPreview");

  if (result.byClass.size === 0) {
    bulkImportParsed = null;
    document.getElementById("bulkImportApplyBtn").disabled = true;
    box.innerHTML = `<p class="bulk-preview-error">沒有讀到任何學生。${
      result.errors.length ? "<br>" + result.errors.slice(0, 8).map(escapeHtml).join("<br>") : ""
    }</p>`;
    return;
  }

  const codes = [...result.byClass.keys()].sort();
  const rowsHtml = codes
    .map((code) => {
      const list = result.byClass.get(code);
      const exists = appState.classes.some((c) => String(c.code) === code);
      const seatCount = {};
      list.forEach((s) => (seatCount[s.seatNo] = (seatCount[s.seatNo] || 0) + 1));
      const dupSeats = Object.keys(seatCount).filter((k) => seatCount[k] > 1);
      const warns = [];
      if (dupSeats.length) warns.push(`座號重複：${dupSeats.map(pad2).join("、")}（重複的改坐空位）`);
      if (list.length > 29) warns.push(`${list.length} 人超過 29 台，最後 ${list.length - 29} 位排不下`);
      if (list.some((s) => s.seatNo > 29) && list.length <= 29) warns.push("有座號大於 29，會補進空著的機台");
      return `<tr>
        <td>${escapeHtml(code)}</td>
        <td>${list.length}</td>
        <td>${exists ? "整班更新名單" : "<strong>新建班級</strong>"}</td>
        <td>${warns.map(escapeHtml).join("<br>") || "—"}</td>
      </tr>`;
    })
    .join("");

  const newCount = codes.filter((code) => !appState.classes.some((c) => String(c.code) === code)).length;
  bulkImportParsed = result;
  document.getElementById("bulkImportApplyBtn").disabled = false;
  box.innerHTML = `
    <p class="bulk-preview-summary">共 ${result.total} 位學生、${codes.length} 個班級（新建 ${newCount} 班、更新 ${codes.length - newCount} 班）</p>
    ${
      result.errors.length
        ? `<p class="bulk-preview-error">⚠️ 有 ${result.errors.length} 列沒讀進來：<br>${result.errors
            .slice(0, 8)
            .map(escapeHtml)
            .join("<br>")}${result.errors.length > 8 ? "<br>…" : ""}</p>`
        : ""
    }
    <table class="overview-table">
      <thead><tr><th>班級</th><th>人數</th><th>動作</th><th>注意</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>`;
}

function applyBulkImport() {
  if (!bulkImportParsed) return;
  const codes = [...bulkImportParsed.byClass.keys()].sort();
  const updating = codes.filter((code) => appState.classes.some((c) => String(c.code) === code));
  if (
    !confirm(
      `確定匯入 ${codes.length} 個班級、${bulkImportParsed.total} 位學生？` +
        (updating.length ? `\n\n這 ${updating.length} 班的名單會整班換掉：${updating.join("、")}` : "")
    )
  ) {
    return;
  }

  const overflowNotes = [];
  codes.forEach((code, idx) => {
    const entries = bulkImportParsed.byClass.get(code);
    let cls = appState.classes.find((c) => String(c.code) === code);
    if (!cls) {
      cls = {
        id: `cls_${Date.now()}_${idx}`,
        code,
        grade: Math.floor(Number(code) / 100) || 7,
        day: 1,
        period: 1,
        todayProgress: "",
        nextProgress: "",
        memo: "",
        competencies: [],
        history: [],
        seats: {}
      };
      appState.classes.push(cls);
    }
    const { seats, overflow } = placeStudentsInSeats(entries, cls);
    replaceClassRoster(cls, seats);
    if (overflow.length) overflowNotes.push(`${code}：${overflow.map((s) => s.name).join("、")}`);
  });

  saveAppState();
  renderAll();
  document.getElementById("bulkImportModal").classList.add("hidden");
  alert(
    `✅ 已匯入 ${codes.length} 個班級。新建的班級請到「👥 班級名單」設定上課星期與節次。` +
      (overflowNotes.length ? `\n\n⚠️ 超過 29 台排不下、沒有匯入的學生：\n${overflowNotes.join("\n")}` : "")
  );
}

async function readTextWithEncodingGuess(file) {
  const buf = await file.arrayBuffer();
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch (err) {
    text = new TextDecoder("big5").decode(buf); // 校務系統匯出的 CSV 常是 Big5
  }
  return text.replace(/^﻿/, "");
}

function loadSheetJs() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SHEETJS_URL;
    s.onload = () => (window.XLSX ? resolve(window.XLSX) : reject(new Error("Excel 讀取元件載入失敗")));
    s.onerror = () => reject(new Error("Excel 讀取元件下載失敗（網路被擋？可改存成 CSV 再選）"));
    document.head.appendChild(s);
  });
}

async function handleBulkImportFile(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const ext = file.name.split(".").pop().toLowerCase();
  try {
    if (ext === "csv" || ext === "txt") {
      const text = await readTextWithEncodingGuess(file);
      bulkImportSourceRows = [{ sheetName: "", rows: textToRows(text) }];
      document.getElementById("bulkImportTextarea").value = text;
    } else {
      const XLSX = await loadSheetJs();
      const wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
      bulkImportSourceRows = wb.SheetNames.map((name) => ({
        sheetName: name,
        rows: XLSX.utils
          .sheet_to_json(wb.Sheets[name], { header: 1, raw: false, defval: "" })
          .map((r) => r.map((cell) => String(cell).trim()))
      }));
      document.getElementById("bulkImportTextarea").value = bulkImportSourceRows
        .map((t) => t.rows.map((r) => r.join("\t")).join("\n"))
        .join("\n");
    }
    previewBulkImport();
  } catch (err) {
    bulkImportSourceRows = null;
    alert(`讀檔失敗：${err.message}`);
  } finally {
    e.target.value = "";
  }
}

// ==================== 作業繳交連結（依座號） ====================
// 存在班級底下：cls.assignments = [{ id, title, links: { "09": "https://..." } }]
// 連結綁「座號」不綁座位格，所以換座位、重新匯入名單都不會掉。
// 只收座號與網址，不收姓名（來源多半是 Padlet，標題寫 50509＝505 班 9 號）。
let activeAssignmentId = null; // 座位圖上方下拉選的作業鍵（grade:titleKey，只是檢視狀態，不存檔、不同步）
let submissionSourceRows = null; // 從檔案讀進來的列；null 表示用文字框
let submissionParsed = null;

function classGradeNumber(cls) {
  const g = Number(cls?.grade);
  if (g === 5 || g === 6) return g;
  const codeNum = parseInt(cls?.code, 10);
  if (codeNum >= 500 && codeNum < 600) return 5;
  if (codeNum >= 600 && codeNum < 700) return 6;
  return g || 0;
}

function assignmentGradePrefix(clsOrGrade) {
  const g = typeof clsOrGrade === "number" ? clsOrGrade : classGradeNumber(clsOrGrade);
  if (g === 5) return "五年級_";
  if (g === 6) return "六年級_";
  return "";
}

function stripAssignmentGradePrefix(title) {
  return String(title || "")
    .trim()
    .replace(/^(?:[三四五六]年級|[3456]年級)[\s_｜|\-－:：]+/u, "")
    .trim();
}

function formatAssignmentTitleForClass(title, clsOrGrade) {
  const raw = String(title || "").trim();
  if (!raw) return "";
  const base = stripAssignmentGradePrefix(raw) || raw;
  const prefix = assignmentGradePrefix(clsOrGrade);
  return prefix ? `${prefix}${base}` : base;
}

function getAssignments(cls) {
  if (!cls) return [];
  if (!Array.isArray(cls.assignments)) cls.assignments = [];
  return cls.assignments;
}

// 作業名稱比對用：去掉年級前綴與所有空白、全形轉半形、不分大小寫。
// 同學陸續補交時老師會重複匯入同一份，有沒有寫「五年級_」或多一個空格都不該變成第二份作業
function assignmentTitleKey(title) {
  const raw = String(title || "").trim();
  const base = stripAssignmentGradePrefix(raw) || raw;
  return base
    .normalize("NFKC")
    .replace(/\s+/g, "")
    .toLowerCase();
}

function assignmentFilterKey(clsOrGrade, title) {
  const g = typeof clsOrGrade === "number" ? clsOrGrade : classGradeNumber(clsOrGrade);
  return `${g}:${assignmentTitleKey(title)}`;
}

function getActiveAssignment(cls) {
  if (!cls || !activeAssignmentId) return null;
  const list = getAssignments(cls);
  const byId = list.find((a) => a.id === activeAssignmentId);
  if (byId) return byId;
  const expectedPrefix = `${classGradeNumber(cls)}:`;
  if (!String(activeAssignmentId).startsWith(expectedPrefix)) return null;
  const targetKey = String(activeAssignmentId).slice(expectedPrefix.length);
  return list.find((a) => assignmentTitleKey(a.title) === targetKey) || null;
}

function seatKeyOf(seatNo) {
  const n = parseInt(seatNo, 10);
  return Number.isFinite(n) ? pad2(n) : "";
}

// 這個座號交過的所有作業：[{ title, url }]
function getSeatLinks(cls, seatNo) {
  const key = seatKeyOf(seatNo);
  if (!key) return [];
  return getAssignments(cls)
    .filter((a) => a.links && a.links[key])
    .map((a) => ({ title: a.title, url: a.links[key] }));
}

// 只放行 http／https，其他（javascript: 等）一律不收
function cleanSubmissionUrl(raw) {
  const m = String(raw || "").match(/https?:\/\/[^\s"'<>]+/i);
  if (!m) return "";
  try {
    const u = new URL(m[0]);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch (err) {
    return "";
  }
}

function openSubmissionUrl(url) {
  const safe = cleanSubmissionUrl(url);
  if (safe) window.open(safe, "_blank", "noopener");
}

// 一列找出「班級＋座號」與「網址」。不看欄位名稱，所以 Padlet 匯出格式變了也認得。
// 回傳 { code, seat, url } 或 { skip: 原因 }；整列沒有網址回 null（標題列、空行）
function parseSubmissionRow(cells, defaultCode) {
  const list = cells.map((c) => String(c == null ? "" : c).trim());
  const urls = list.map(cleanSubmissionUrl).filter(Boolean);
  if (!urls.length) return null;
  // Padlet 匯出檔每列可能另有「貼文本身的網址」，優先取不是 padlet.com 的那個
  const url = urls.find((u) => !/^https?:\/\/([^/]*\.)?padlet\.com\//i.test(u)) || urls[0];

  let code = null;
  let seat = null;
  for (let i = 0; i < list.length && seat === null; i++) {
    const c = list[i];
    // 50509（班級 3 碼＋座號 2 碼）、505 9、505-09、505_9
    let m = c.match(/^(\d{3})(\d{2})$/) || c.match(/^(\d{3})[\s\-_.]+(\d{1,2})$/);
    if (m) {
      code = m[1];
      seat = Number(m[2]);
      break;
    }
    // 兩格分開：班級一格、座號下一格（505,09 或 五年信班,9）
    const asCode = /^\d{1,2}$/.test(c) ? null : normalizeClassCode("", c);
    if (asCode && /^\d{1,2}$/.test(list[i + 1] || "")) {
      code = asCode;
      seat = Number(list[i + 1]);
    }
  }
  // 只有座號＋網址（最多三格，避免把匯出檔裡的按讚數當成座號）→ 算在目前這一班
  // 除了座號和網址之外還有別的字（例如「第 3 則」）就不猜，免得把流水號當座號
  const rest = list.filter((c) => c && !cleanSubmissionUrl(c));
  if (seat === null && defaultCode && list.length <= 3 && rest.length === 1) {
    const only = rest.find((c) => /^\d{1,2}$/.test(c));
    if (only !== undefined) {
      code = defaultCode;
      seat = Number(only);
    }
  }
  if (seat === null) return { skip: "看不出班級座號", url };
  if (seat === 0) return { skip: `${code} 班 00 號（老師示範）`, url };
  return { code, seat: pad2(seat), url };
}

// 一次可以匯多份作業：以「# 作業名稱」開頭的一列，表示接下來的列都屬於這份作業。
// 沒有 # 列的資料算在「作業名稱」欄填的那一份。
// 回傳 groups: [{ title（可能是空字串＝用輸入欄）, byClass: Map(code → Map(seat → url)), warnings }]
function parseSubmissionTables(tables, defaultCode) {
  const groups = [];
  const skipped = [];
  let total = 0;
  const groupOf = (title) => {
    const key = assignmentTitleKey(title);
    let g = groups.find((x) => assignmentTitleKey(x.title) === key);
    if (!g) {
      g = { title, byClass: new Map(), warnings: [] };
      groups.push(g);
    }
    return g;
  };

  tables.forEach((t) => {
    let currentTitle = ""; // 每張工作表各自從頭算
    t.rows.forEach((row) => {
      if (!row || !row.length) return;
      const cells = row.map((c) => String(c == null ? "" : c).trim());
      const first = cells.find((c) => c) || "";
      if (/^[#＃]/.test(first) && !cells.some(cleanSubmissionUrl)) {
        currentTitle = cells.filter(Boolean).join(" ").replace(/^[#＃]+\s*/, "").trim();
        return;
      }
      const r = parseSubmissionRow(cells, defaultCode);
      if (!r) return;
      if (r.skip) {
        skipped.push(`${r.skip}：${r.url}`);
        return;
      }
      const g = groupOf(currentTitle);
      if (!g.byClass.has(r.code)) g.byClass.set(r.code, new Map());
      const seats = g.byClass.get(r.code);
      if (seats.has(r.seat) && seats.get(r.seat) !== r.url) {
        g.warnings.push(`${r.code} 班 ${r.seat} 號貼了兩次，採用後面那一則`);
      }
      if (!seats.has(r.seat)) total++;
      seats.set(r.seat, r.url);
    });
  });

  // 同一份作業裡，同一個連結被不同座號使用（多半是貼錯）
  groups.forEach((g) => {
    const urlOwners = new Map();
    g.byClass.forEach((seats, code) => {
      seats.forEach((url, seat) => {
        const key = url.replace(/\/+$/, "");
        if (!urlOwners.has(key)) urlOwners.set(key, []);
        urlOwners.get(key).push(`${code} 班 ${seat} 號`);
      });
    });
    urlOwners.forEach((owners, url) => {
      if (owners.length > 1) g.warnings.push(`同一個連結被 ${owners.join("、")} 重複使用：${url}`);
    });
  });

  return { groups, skipped, total };
}

function resetSubmissionPreview() {
  submissionParsed = null;
  document.getElementById("submissionPreview").innerHTML = "";
  document.getElementById("submissionApplyBtn").disabled = true;
}

function previewSubmissionImport() {
  const activeClass = getActiveClass();
  const tables = submissionSourceRows || [
    { sheetName: "", rows: textToRows(document.getElementById("submissionTextarea").value) }
  ];
  const result = parseSubmissionTables(tables, activeClass ? String(activeClass.code) : null);
  const box = document.getElementById("submissionPreview");
  const applyBtn = document.getElementById("submissionApplyBtn");
  const typedTitle = document.getElementById("submissionTitleInput").value.trim();

  let html = "";
  let importable = 0;
  if (!result.groups.length) {
    html += `<div class="bulk-preview-error">沒有找到可以匯入的資料。每一列要有「班級座號」（例如 50509）和一個網址。</div>`;
  }
  const plan = [];
  result.groups.forEach((g) => {
    const title = g.title || typedTitle;
    const titleKey = assignmentTitleKey(title);
    const codes = [...g.byClass.keys()].sort();
    const knownCodes = codes.filter((code) => appState.classes.some((c) => String(c.code) === code));
    const unknownCodes = codes.filter((code) => !knownCodes.includes(code));
    const existing = knownCodes.filter((code) =>
      getAssignments(appState.classes.find((c) => String(c.code) === code)).some((a) => assignmentTitleKey(a.title) === titleKey)
    );
    const firstKnownCls = knownCodes.length
      ? appState.classes.find((c) => String(c.code) === knownCodes[0])
      : activeClass;
    const displayTitle = title ? formatAssignmentTitleForClass(title, firstKnownCls) : "";

    html += `<div class="submission-preview-group">`;
    if (!title) {
      html += `<div class="bulk-preview-error">⚠️ 這批資料沒有作業名稱，請在上面的「作業名稱」填好再預覽。</div>`;
    } else if (existing.length) {
      html += `<div class="bulk-preview-summary">♻️ 「${escapeHtml(displayTitle)}」已經有了（${existing.map(escapeHtml).join("、")} 班），這次是補交更新，不會多出第二份。</div>`;
    } else {
      html += `<div class="bulk-preview-summary">🆕 「${escapeHtml(displayTitle)}」會新建一份作業。如果其實是補交，請確認名稱跟之前的一樣。</div>`;
    }

    knownCodes.forEach((code) => {
      const cls = appState.classes.find((c) => String(c.code) === code);
      const hasRoster = classHasRoster(cls);
      const maxSeat = getClassMaxSeat(cls);
      const rosterSeats = hasRoster
        ? new Set(
            Object.values(cls.seats || {})
              .filter(Boolean)
              .map((st) => seatKeyOf(st.seatNo))
          )
        : new Set(Array.from({ length: maxSeat }, (_, idx) => pad2(idx + 1)));
      const seats = [...g.byClass.get(code).keys()].sort();
      const notInRoster = seats.filter((st) => !rosterSeats.has(st));
      const missing = [...rosterSeats].filter((st) => st && !g.byClass.get(code).has(st)).sort();
      html += `<div class="submission-preview-note">✅ ${escapeHtml(code)} 班：${seats.length} 位有連結（${seats.map(escapeHtml).join("、")}）</div>`;
      if (missing.length) {
        html += `<div class="submission-preview-note">　這次沒有的座號：${missing.map(escapeHtml).join("、")}</div>`;
      }
      if (notInRoster.length) {
        html += `<div class="bulk-preview-error">⚠️ ${escapeHtml(code)} 班超過全班座號範圍（1～${maxSeat} 號）或名單上沒有，可能打錯：${notInRoster.map(escapeHtml).join("、")}（仍會匯入）</div>`;
      }
    });
    if (unknownCodes.length) {
      html += `<div class="bulk-preview-error">⚠️ 工具裡沒有這些班級，不會匯入：${unknownCodes.map(escapeHtml).join("、")}</div>`;
    }
    g.warnings.forEach((w) => {
      html += `<div class="bulk-preview-error">⚠️ ${escapeHtml(w)}</div>`;
    });
    html += `</div>`;

    if (title && knownCodes.length) {
      importable++;
      plan.push({ title, codes: knownCodes, byClass: g.byClass });
    }
  });
  if (result.skipped.length) {
    html += `<div class="submission-preview-note">略過 ${result.skipped.length} 列：${result.skipped.map(escapeHtml).join("；")}</div>`;
  }
  box.innerHTML = html;

  // 有任何一批缺作業名稱就先不給匯，免得只匯進一半
  const missingTitle = result.groups.some((g) => !(g.title || typedTitle));
  submissionParsed = importable && !missingTitle ? { plan } : null;
  applyBtn.disabled = !submissionParsed;
}

function applySubmissionImport() {
  if (!submissionParsed) return;
  let added = 0;
  let updated = 0;
  let created = 0;
  let lastFilterKey = null;
  const activeClass = getActiveClass();
  const formattedTitles = [];
  submissionParsed.plan.forEach((item, gi) => {
    const titleKey = assignmentTitleKey(item.title);
    let sampleFormatted = item.title;
    item.codes.forEach((code, idx) => {
      const cls = appState.classes.find((c) => String(c.code) === code);
      if (!cls) return;
      const formattedTitle = formatAssignmentTitleForClass(item.title, cls);
      sampleFormatted = formattedTitle;
      const list = getAssignments(cls);
      let a = list.find((x) => assignmentTitleKey(x.title) === titleKey);
      if (!a) {
        a = { id: `asg_${Date.now()}_${gi}_${idx}_${Math.random().toString(36).slice(2, 8)}`, title: formattedTitle, links: {} };
        list.push(a);
        created++;
      } else {
        a.title = formattedTitle;
      }
      if (!a.links) a.links = {};
      // 同名作業再匯入一次＝補交：這次有的座號更新，其他座號原本的連結保留，不會多出第二份
      item.byClass.get(code).forEach((url, seat) => {
        if (!a.links[seat]) added++;
        else if (a.links[seat] !== url) updated++;
        a.links[seat] = url;
      });
      const fk = assignmentFilterKey(cls, a.title);
      if (cls === activeClass || !lastFilterKey) lastFilterKey = fk;
    });
    formattedTitles.push(`「${sampleFormatted}」`);
  });
  const titles = formattedTitles.join("、");
  if (lastFilterKey) activeAssignmentId = lastFilterKey;
  saveAppState();
  renderAll();
  renderSubmissionManageList();
  resetSubmissionPreview();
  document.getElementById("submissionTextarea").value = "";
  submissionSourceRows = null;
  alert(
    `✅ 已匯入 ${titles}：新增 ${added} 筆、更新 ${updated} 筆。` +
      (created ? `\n新建了 ${created} 份班級作業。` : "\n都是既有的作業，沒有另開新的。")
  );
}

async function handleSubmissionFile(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const ext = file.name.split(".").pop().toLowerCase();
  try {
    // CSV 也交給試算表元件讀：Padlet 匯出的內文欄常有逗號與換行，自己切會切壞
    const XLSX = await loadSheetJs();
    let wb;
    if (ext === "csv" || ext === "txt") {
      wb = XLSX.read(await readTextWithEncodingGuess(file), { type: "string" });
    } else {
      wb = XLSX.read(await file.arrayBuffer(), { type: "array" });
    }
    submissionSourceRows = wb.SheetNames.map((name) => ({
      sheetName: name,
      rows: XLSX.utils
        .sheet_to_json(wb.Sheets[name], { header: 1, raw: false, defval: "" })
        .map((r) => r.map((cell) => String(cell).trim()))
    }));
    document.getElementById("submissionTextarea").value = `（已讀入檔案：${file.name}，按「預覽」查看；改這裡的文字會改用文字內容）`;
    previewSubmissionImport();
  } catch (err) {
    submissionSourceRows = null;
    alert(`讀檔失敗：${err.message}`);
  } finally {
    e.target.value = "";
  }
}

// 匯入視窗下半部：目前這一班已有的作業，可刪除
function renderSubmissionManageList() {
  const box = document.getElementById("submissionManageList");
  if (!box) return;
  const cls = getActiveClass();
  const list = getAssignments(cls);
  if (!cls || !list.length) {
    box.innerHTML = `<div class="submission-preview-note">這一班還沒有匯入任何作業連結。</div>`;
    return;
  }
  box.innerHTML = list
    .map(
      (a) => `
      <div class="submission-manage-row">
        <span>🔗 ${escapeHtml(a.title)}（${Object.keys(a.links || {}).length} 位）</span>
        <button type="button" class="danger-btn" data-del-assignment="${escapeHtml(a.id)}">🗑️ 刪除</button>
      </div>`
    )
    .join("");
  box.querySelectorAll("[data-del-assignment]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const a = list.find((x) => x.id === btn.dataset.delAssignment);
      if (!a || !confirm(`確定刪除 ${cls.code} 班的「${a.title}」？這一班 ${Object.keys(a.links || {}).length} 位的連結會一起刪掉。`)) return;
      const fk = assignmentFilterKey(cls, a.title);
      cls.assignments = list.filter((x) => x.id !== a.id);
      if (activeAssignmentId === a.id || (activeAssignmentId === fk && !collectAssignmentGroups().some((g) => g.items.some((it) => it.key === fk)))) {
        activeAssignmentId = null;
      }
      saveAppState();
      renderAll();
      renderSubmissionManageList();
    });
  });
}

function openSubmissionImportModal() {
  const cls = getActiveClass();
  document.getElementById("submissionTextarea").value = "";
  document.getElementById("submissionFileInput").value = "";
  document.getElementById("submissionTitleInput").value = getActiveAssignment(cls)?.title || "";
  document.getElementById("submissionModalClassLabel").textContent = cls ? `${cls.code} 班` : "";
  const allTitles = new Map();
  appState.classes.forEach((c) =>
    getAssignments(c).forEach((a) => {
      const formatted = formatAssignmentTitleForClass(a.title, c);
      allTitles.set(assignmentFilterKey(c, formatted), formatted);
    })
  );
  document.getElementById("submissionTitleOptions").innerHTML = [...allTitles.values()]
    .map((t) => `<option value="${escapeHtml(t)}"></option>`)
    .join("");
  submissionSourceRows = null;
  resetSubmissionPreview();
  renderSubmissionManageList();
  document.getElementById("submissionModal").classList.remove("hidden");
}

function collectAssignmentGroups() {
  const byGrade = new Map();
  appState.classes.forEach((c) => {
    const g = classGradeNumber(c);
    getAssignments(c).forEach((a) => {
      if (!a || !a.title) return;
      const title = formatAssignmentTitleForClass(a.title, c);
      const fk = assignmentFilterKey(c, title);
      if (!byGrade.has(g)) byGrade.set(g, new Map());
      const map = byGrade.get(g);
      if (!map.has(fk)) map.set(fk, { key: fk, title });
    });
  });
  const order = [5, 6, ...[...byGrade.keys()].filter((g) => g !== 5 && g !== 6).sort((a, b) => a - b)];
  const groups = [];
  order.forEach((g) => {
    const map = byGrade.get(g);
    if (!map || !map.size) return;
    const label = g === 5 ? "五年級作業" : g === 6 ? "六年級作業" : "其他作業";
    groups.push({ grade: g, label, items: [...map.values()] });
  });
  return groups;
}

// 座位圖上方的作業下拉選單（分組列出五年級、六年級作業，換班時維持選取）
function renderAssignmentFilter() {
  const sel = document.getElementById("assignmentFilterSelect");
  if (!sel) return;
  const groups = collectAssignmentGroups();
  const allKeys = new Set();
  groups.forEach((g) => g.items.forEach((it) => allKeys.add(it.key)));
  if (activeAssignmentId && !allKeys.has(activeAssignmentId)) {
    const cls = getActiveClass();
    const byId = getAssignments(cls).find((a) => a.id === activeAssignmentId);
    activeAssignmentId = byId ? assignmentFilterKey(cls, byId.title) : null;
  }
  sel.innerHTML =
    `<option value="">🔗 全部作業</option>` +
    groups
      .map(
        (g) =>
          `<optgroup label="${escapeHtml(g.label)}">` +
          g.items.map((it) => `<option value="${escapeHtml(it.key)}">${escapeHtml(it.title)}</option>`).join("") +
          `</optgroup>`
      )
      .join("");
  sel.value = activeAssignmentId || "";
  sel.disabled = !allKeys.size;
}

// 點座位格的 🔗：選了作業就開那一份；沒選時只有一份直接開，多份跳清單
// 這一格要顯示哪個座號的作業：有學生就是他的座號；
// 空席則用機台編號當座號（PC-09 → 9 號），但這個座號已經有學生坐在別格時不算，免得同一份作業出現兩次。
// 不需要姓名：老師為了學生個資可以不匯名單，只靠座號。
function linkSeatNoFor(cls, pcKey) {
  if (!cls) return null;
  const student = cls.seats?.[pcKey];
  if (student) return student.seatNo;
  if (!classHasRoster(cls)) {
    const seatNo = rosterlessSeatNoAt(cls, pcKey);
    return seatNo === null ? null : pad2(seatNo);
  }
  const key = pad2(pcKey);
  const taken = Object.values(cls.seats || {}).some((s) => s && seatKeyOf(s.seatNo) === key);
  return taken ? null : key;
}

function handleSeatLinksClick(pcKey) {
  const cls = getActiveClass();
  const seatNo = linkSeatNoFor(cls, pcKey);
  if (!seatNo) return;
  const active = getActiveAssignment(cls);
  const key = seatKeyOf(seatNo);
  if (active) {
    if (active.links?.[key]) openSubmissionUrl(active.links[key]);
    return;
  }
  const links = getSeatLinks(cls, seatNo);
  if (!links.length) return;
  if (links.length === 1) {
    openSubmissionUrl(links[0].url);
    return;
  }
  document.getElementById("seatLinksTitle").textContent = `🔗 ${seatNo} 號的作業`;
  const box = document.getElementById("seatLinksList");
  box.innerHTML = links
    .map((l, i) => `<button type="button" class="secondary-btn seat-link-item" data-link-idx="${i}">${escapeHtml(l.title)}</button>`)
    .join("");
  box.querySelectorAll("[data-link-idx]").forEach((btn) => {
    btn.addEventListener("click", () => openSubmissionUrl(links[Number(btn.dataset.linkIdx)].url));
  });
  document.getElementById("seatLinksModal").classList.remove("hidden");
}

// ==================== 從 Classroom 點選進度 ====================
// 資料來自同步後端的 lessons 動作（後端快取 5 分鐘）；這裡再存一份在記憶體，5 分鐘內開關彈窗不重抓
// 換連線（網址／密碼）時作廢，不然會把前一個後端的課程帶進來
const CLASSROOM_CLIENT_CACHE_MS = 5 * 60 * 1000;
let classroomLessonsData = null;
let classroomLessonsFetchedAt = 0;
let classroomLessonsEpoch = -1;

// 取得 Classroom 支援的年級（只認 5、6 年級；三位數班級代號如 601 優先以百位數為準，不被錯誤的 grade 欄位帶偏）
function resolveClassroomGrade(cls) {
  const m = String(cls?.code || "").trim().match(/^([56])\d{2}$/);
  if (m) return Number(m[1]);
  const g = Number(cls?.grade);
  return g === 5 || g === 6 ? g : null;
}

// 取得目前學期：2～6 月為下學期，9～1 月（含 7～8 月備課期）為上學期
function getCurrentSemesterTerm() {
  const month = getTaipeiNow().getMonth() + 1;
  return month >= 2 && month <= 6 ? "下" : "上";
}

// 依年級與目前學期猜課程；非五、六年級回傳 null
function guessCourseKey(cls) {
  const gradeNum = resolveClassroomGrade(cls);
  if (!gradeNum) return null;
  return (gradeNum === 6 ? "六" : "五") + getCurrentSemesterTerm();
}

// 檢查「目前班級年級」與「選到的課程／節次標題」是否不符；相符回空字串，不符回警告文字
function getCourseMismatchWarning(cls, courseKey, sampleTitles = []) {
  if (!cls) return "";
  const gradeNum = resolveClassroomGrade(cls);
  if (!gradeNum) {
    return `目前班級「${cls.code}」不是五、六年級，Classroom 只有五、六年級課程`;
  }
  const expectedPrefix = gradeNum === 6 ? "六" : "五";
  const otherPrefix = gradeNum === 6 ? "五" : "六";
  if (courseKey && !String(courseKey).startsWith(expectedPrefix)) {
    return `目前班級「${cls.code}」是${expectedPrefix}年級，但選的課程是「${courseKey}」`;
  }
  const wrongTitle = (sampleTitles || []).find((t) => new RegExp(`${otherPrefix}[上下]-`).test(String(t || "")));
  if (wrongTitle) {
    return `目前班級「${cls.code}」是${expectedPrefix}年級，但節次內容看起來屬於${otherPrefix}年級（${wrongTitle}）`;
  }
  return "";
}

function confirmCourseMismatchIfNeeded(cls, courseKey, sampleTitles = []) {
  const warn = getCourseMismatchWarning(cls, courseKey, sampleTitles);
  if (!warn) return true;
  return confirm(`⚠️ ${warn}\n\n確定還是要套用到「${cls.code}」嗎？`);
}

function lessonNumber(title) {
  const m = String(title).match(/^第\s*(\d+)\s*節/);
  return m ? Number(m[1]) : null;
}

function getCourseLessons(courseKey) {
  const items = (classroomLessonsData?.courses?.[courseKey] || []).filter((w) => lessonNumber(w.title) !== null);
  items.sort((a, b) => lessonNumber(a.title) - lessonNumber(b.title) || a.title.localeCompare(b.title, "zh-Hant"));
  return items;
}

function latestPublishedIndex(lessons) {
  for (let i = lessons.length - 1; i >= 0; i--) {
    if (lessons[i].state === "PUBLISHED") return i;
  }
  return -1;
}

async function fetchClassroomLessons(refresh = false) {
  const info = document.getElementById("classroomLessonsInfo");
  info.textContent = "正在讀取 Classroom…";
  try {
    const data = await gasRequest({ action: "lessons", refresh });
    if (!data.ok) {
      info.textContent =
        data.error === "classroom_service_missing"
          ? "⚠️ 後端還沒加 Classroom 服務：到 Apps Script 左側「服務」加入 Google Classroom API，再「管理部署作業」換新版本。"
          : `⚠️ ${describeSyncError(data)}`;
      return false;
    }
    classroomLessonsData = data;
    classroomLessonsFetchedAt = Date.now();
    classroomLessonsEpoch = syncConnEpoch;
    return true;
  } catch (err) {
    info.textContent = "⚠️ 連不上同步後端，請確認「☁️ 同步/備份」已連線。";
    return false;
  }
}

function formatShortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function renderClassroomLessons() {
  const cls = getActiveClass();
  const courseKey = document.getElementById("classroomCourseSelect").value;
  const list = document.getElementById("classroomLessonsList");
  const info = document.getElementById("classroomLessonsInfo");
  if (!classroomLessonsData) {
    list.innerHTML = "";
    return;
  }
  const lessons = getCourseLessons(courseKey);
  const latestIdx = latestPublishedIndex(lessons);
  const recorded = new Set((cls?.history || []).map((h) => h.text));
  const publishedCount = lessons.filter((w) => w.state === "PUBLISHED").length;
  const errs = classroomLessonsData.errors?.length ? `｜⚠️ ${classroomLessonsData.errors.join("；")}` : "";
  const mismatchWarn = getCourseMismatchWarning(
    cls,
    courseKey,
    lessons.slice(0, 5).map((w) => w.title)
  );
  info.classList.toggle("is-warn", Boolean(mismatchWarn));
  const baseInfo = `${courseKey}：已發佈 ${publishedCount} 節、草稿 ${lessons.length - publishedCount} 節（${formatShortDate(
    classroomLessonsData.fetchedAt
  )} ${formatTimeHMS(new Date(classroomLessonsData.fetchedAt))} 抓取）${errs}`;
  info.textContent = mismatchWarn ? `⚠️ ${mismatchWarn}｜${baseInfo}` : baseInfo;

  if (!lessons.length) {
    list.innerHTML = `<p class="form-help">這個課程沒有「第 N 節」開頭的作業。</p>`;
    return;
  }
  list.innerHTML = lessons
    .map((w, idx) => {
      const isDraft = w.state !== "PUBLISHED";
      const stateTag = !isDraft
        ? `<span class="lesson-tag published">已發佈 ${formatShortDate(w.updateTime)}</span>`
        : w.scheduledTime
        ? `<span class="lesson-tag scheduled">排程 ${formatShortDate(w.scheduledTime)}</span>`
        : `<span class="lesson-tag draft">草稿</span>`;
      return `<div class="lesson-row${isDraft ? " is-draft" : ""}${idx === latestIdx ? " is-latest" : ""}" data-idx="${idx}">
        <span class="lesson-title">${escapeHtml(w.title)}</span>
        ${recorded.has(w.title) ? '<span class="lesson-tag recorded">已記錄</span>' : ""}
        ${stateTag}
        <span class="lesson-actions">
          <button type="button" class="record" data-act="record">📌 記入歷程</button>
          <button type="button" data-act="today">📖 今日</button>
          <button type="button" data-act="next">🎯 下次</button>
        </span>
      </div>`;
    })
    .join("");

  list.querySelectorAll(".lesson-row button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = btn.closest(".lesson-row");
      applyLessonAction(lessons[Number(row.dataset.idx)].title, btn.dataset.act);
    });
  });
  const latestRow = list.querySelector(".is-latest");
  if (latestRow) latestRow.scrollIntoView({ block: "center" });
}

// 依日期由新到舊插入歷程（回補舊日期時不會跑到最上面）
function addHistoryEntry(cls, date, text) {
  cls.history = cls.history || [];
  if (cls.history.some((h) => h.date === date && h.text === text)) return false;
  const idx = cls.history.findIndex((h) => String(h.date) < date);
  if (idx === -1) cls.history.push({ date, text });
  else cls.history.splice(idx, 0, { date, text });
  return true;
}

function applyLessonAction(title, act) {
  const cls = getActiveClass();
  if (!cls) return;
  const courseKey = document.getElementById("classroomCourseSelect").value;
  if (!confirmCourseMismatchIfNeeded(cls, courseKey, [title])) return;
  if (act === "record") {
    const date = document.getElementById("classroomRecordDate").value || formatDateISO(getTaipeiNow());
    if (!addHistoryEntry(cls, date, title)) {
      alert("這一天已經記過這一節了。");
      return;
    }
  } else if (act === "today") {
    cls.todayProgress = title;
  } else if (act === "next") {
    cls.nextProgress = title;
  }
  saveAppState();
  renderProgressSidebar();
  renderClassroomLessons();
}

function classroomOneClick() {
  const cls = getActiveClass();
  const courseKey = document.getElementById("classroomCourseSelect").value;
  const lessons = getCourseLessons(courseKey);
  const idx = latestPublishedIndex(lessons);
  if (idx === -1) {
    alert(`${courseKey} 還沒有已發佈的節次。`);
    return;
  }
  const today = lessons[idx].title;
  const next = lessons[idx + 1]?.title || "";
  if (!confirmCourseMismatchIfNeeded(cls, courseKey, [today, next])) return;
  if (!confirm(`「${cls.code}」\n今日進度 → ${today}\n下次進度 → ${next || "（沒有下一節）"}\n\n確定帶入？`)) return;
  cls.todayProgress = today;
  cls.nextProgress = next; // 最後一節時清空，不要留著舊的「下次」跟今日對不上
  saveAppState();
  renderProgressSidebar();
}

// 已發佈節次的上課日：從發佈日（含當天）往後找第一個本班上課星期。
// Classroom 只給得出 updateTime（發佈後若再編輯貼文會往後移），沒有真正的發佈時間，所以是推算值。
function inferClassDate(publishIso, weekday) {
  const d = new Date(publishIso);
  d.setHours(0, 0, 0, 0);
  for (let i = 0; i < 7 && d.getDay() !== Number(weekday); i++) d.setDate(d.getDate() + 1);
  return d;
}

function taipeiToday() {
  const today = getTaipeiNow();
  today.setHours(0, 0, 0, 0);
  return today;
}

// 算出某班要補進歷程的節次（單班「補齊」與多班帶入共用）
function planBackfill(cls, courseKey, today) {
  const published = getCourseLessons(courseKey).filter((w) => w.state === "PUBLISHED" && w.updateTime);
  const recorded = new Set((cls.history || []).map((h) => h.text));
  const toAdd = [];
  let skippedRecorded = 0;
  let notYet = 0;
  published.forEach((w) => {
    if (recorded.has(w.title)) {
      skippedRecorded += 1;
      return;
    }
    const date = inferClassDate(w.updateTime, cls.day);
    if (date > today) {
      notYet += 1; // 推算的上課日還沒到＝這班還沒上到
      return;
    }
    toAdd.push({ date: formatDateISO(date), text: w.title });
  });
  return { publishedCount: published.length, toAdd, skippedRecorded, notYet };
}

function classroomBackfill() {
  const cls = getActiveClass();
  if (!cls) return;
  const courseKey = document.getElementById("classroomCourseSelect").value;
  const { publishedCount, toAdd, skippedRecorded, notYet } = planBackfill(cls, courseKey, taipeiToday());
  if (!publishedCount) {
    alert(`${courseKey} 還沒有已發佈的節次。`);
    return;
  }

  if (!toAdd.length) {
    alert(`沒有要補的節次。（已記過 ${skippedRecorded} 節${notYet ? `、還沒上到 ${notYet} 節` : ""}）`);
    return;
  }
  if (!confirmCourseMismatchIfNeeded(cls, courseKey, toAdd.map((e) => e.text))) return;
  const preview = toAdd
    .slice(0, 8)
    .map((e) => `${e.date}  ${e.text}`)
    .join("\n");
  const ok = confirm(
    `「${cls.code}」要補進 ${toAdd.length} 節（${courseKey}）：\n\n${preview}${toAdd.length > 8 ? "\n…" : ""}\n\n` +
      `日期是用發佈日推算的「本班上課日」（星期${WEEKDAY_NAMES[cls.day]}），不一定是實際上課那天。\n` +
      `跳過：已記過 ${skippedRecorded} 節、還沒上到 ${notYet} 節。\n\n確定補入？`
  );
  if (!ok) return;
  toAdd.forEach((e) => addHistoryEntry(cls, e.date, e.text));
  saveAppState();
  renderProgressSidebar();
  renderClassroomLessons();
}

async function openClassroomLessonsModal() {
  if (!cloudSyncEnabled()) {
    alert("這個功能透過同步後端讀 Classroom，請先到「☁️ 同步/備份」完成連線。");
    return;
  }
  const cls = getActiveClass();
  document.getElementById("classroomLessonsClassTitle").textContent = cls.code;
  const currentTerm = getCurrentSemesterTerm();
  const courseSelect = document.getElementById("classroomCourseSelect");
  if (courseSelect) {
    courseSelect.querySelectorAll("option").forEach((opt) => {
      const visible = opt.value.endsWith(currentTerm);
      opt.hidden = !visible;
      opt.disabled = !visible;
    });
    const guessedCourse = guessCourseKey(cls);
    if (guessedCourse) courseSelect.value = guessedCourse;
    else if (!courseSelect.value.endsWith(currentTerm)) {
      const firstVisible = courseSelect.querySelector("option:not([disabled])");
      if (firstVisible) courseSelect.value = firstVisible.value;
    }
  }
  document.getElementById("classroomRecordDate").value = formatDateISO(getTaipeiNow());
  document.getElementById("classroomLessonsModal").classList.remove("hidden");
  const stale =
    !classroomLessonsData ||
    classroomLessonsEpoch !== syncConnEpoch ||
    Date.now() - classroomLessonsFetchedAt > CLASSROOM_CLIENT_CACHE_MS;
  if (stale) {
    classroomLessonsData = null;
    document.getElementById("classroomLessonsList").innerHTML = "";
    if (!(await fetchClassroomLessons(false))) return;
  }
  renderMultiClassGroups();
  renderClassroomLessons();
}

// ==================== 多班一次帶入 Classroom 進度 ====================
// 預覽算出來的計畫存在這裡，連同當時各班資料的快照；套用前確認資料沒變（例如中間又按了單班一鍵帶入）
let multiClassPlan = null;

function multiClassSnapshot(cls) {
  return JSON.stringify({
    code: cls.code,
    grade: cls.grade,
    day: cls.day,
    todayProgress: cls.todayProgress || "",
    nextProgress: cls.nextProgress || "",
    history: cls.history || []
  });
}

function invalidateMultiPlan() {
  multiClassPlan = null;
  const applyBtn = document.getElementById("multiApplyBtn");
  if (applyBtn) applyBtn.disabled = true;
  const preview = document.getElementById("multiClassPreview");
  if (preview) preview.innerHTML = "";
}

function renderMultiClassGroups() {
  const box = document.getElementById("multiClassGroups");
  if (!box) return;
  renderClassPicker(box, invalidateMultiPlan);
  invalidateMultiPlan();
}

// 依五、六年級分組的班級勾選區（Classroom 多班帶入用），重繪時保留畫面上原本的勾選
// 只列五、六年級：社團等其他班沒有對應的 Classroom 課程
function renderClassPicker(box, onChange) {
  const prevChecked = new Set([...box.querySelectorAll("input[data-cls]:checked")].map((cb) => cb.value));
  const sorted = [...appState.classes].sort((a, b) =>
    String(a.code).localeCompare(String(b.code), "zh-Hant", { numeric: true })
  );
  const groups = {};
  sorted.forEach((cls) => {
    const n = Number(cls.grade);
    const g = n === 5 || n === 6 ? String(n) : null;
    if (g) (groups[g] = groups[g] || []).push(cls);
  });
  const groupName = { 5: "五年級", 6: "六年級" };
  box.innerHTML = ["5", "6"]
    .filter((g) => groups[g]?.length)
    .map(
      (g) => `<div class="multi-class-group">
        <label class="multi-class-group-head"><input type="checkbox" data-grade-all="${g}"> ${groupName[g]}全選</label>
        ${groups[g]
          .map(
            (cls) => `<label class="multi-class-item">
              <input type="checkbox" data-cls data-grade="${g}" value="${escapeHtml(cls.id)}"${prevChecked.has(cls.id) ? " checked" : ""}>
              <b>${escapeHtml(cls.code)}</b><small>週${WEEKDAY_NAMES[cls.day] || "?"}</small>
            </label>`
          )
          .join("")}
      </div>`
    )
    .join("");

  const syncGradeAll = (g) => {
    const items = [...box.querySelectorAll(`input[data-cls][data-grade="${g}"]`)];
    const all = box.querySelector(`input[data-grade-all="${g}"]`);
    all.checked = items.length > 0 && items.every((cb) => cb.checked);
    all.indeterminate = !all.checked && items.some((cb) => cb.checked);
  };
  box.querySelectorAll("input[data-grade-all]").forEach((all) => {
    const g = all.dataset.gradeAll;
    syncGradeAll(g);
    all.addEventListener("change", () => {
      box.querySelectorAll(`input[data-cls][data-grade="${g}"]`).forEach((cb) => (cb.checked = all.checked));
      onChange();
    });
  });
  box.querySelectorAll("input[data-cls]").forEach((cb) =>
    cb.addEventListener("change", () => {
      syncGradeAll(cb.dataset.grade);
      onChange();
    })
  );
}

// 某班「已經上過的最新一節」：已發佈、且依本班上課星期推算的上課日不晚於今天
function planProgressFor(cls, courseKey, today) {
  const lessons = getCourseLessons(courseKey);
  let idx = -1;
  lessons.forEach((w, i) => {
    if (w.state === "PUBLISHED" && w.updateTime && inferClassDate(w.updateTime, cls.day) <= today) idx = i;
  });
  if (idx === -1) return null;
  return { today: lessons[idx].title, next: lessons[idx + 1]?.title || "" };
}

function buildMultiClassPlan() {
  if (!classroomLessonsData) {
    alert("還沒讀到 Classroom 資料，請按「🔄 重新抓取」。");
    return;
  }
  const ids = [...document.querySelectorAll("#multiClassGroups input[data-cls]:checked")].map((cb) => cb.value);
  const doProgress = document.getElementById("multiOptProgress").checked;
  const doHistory = document.getElementById("multiOptHistory").checked;
  if (!ids.length) {
    alert("還沒勾選任何班級。");
    return;
  }
  if (!doProgress && !doHistory) {
    alert("請至少勾一個要帶入的項目。");
    return;
  }
  const today = taipeiToday();
  const rows = appState.classes
    .filter((c) => ids.includes(c.id))
    .sort((a, b) => String(a.code).localeCompare(String(b.code), "zh-Hant", { numeric: true }))
    .map((cls) => {
      const courseKey = guessCourseKey(cls);
      const base = { id: cls.id, code: cls.code, day: cls.day, courseKey: courseKey || "—", snapshot: multiClassSnapshot(cls) };
      if (!courseKey) return { ...base, noGrade: true, progress: null, backfill: null, mismatchWarn: "" };
      // 沒設上課星期就無法推算日期（inferClassDate 會算成發佈日 +7 天），整班跳過
      if (!/^[0-6]$/.test(String(cls.day ?? ""))) return { ...base, noDay: true, progress: null, backfill: null, mismatchWarn: "" };
      let progress = doProgress ? planProgressFor(cls, courseKey, today) : null;
      // 同一課程裡目前進度已比推算的新（單班一鍵帶入或手動推進過），不要倒退；
      // 目前進度不在這個課程（例如上學期留下的）就不比，免得擋住新學期帶入
      let rollbackFrom = null;
      if (progress && getCourseLessons(courseKey).some((w) => w.title === cls.todayProgress)) {
        const curNo = lessonNumber(cls.todayProgress);
        if (curNo > lessonNumber(progress.today)) {
          rollbackFrom = curNo;
          progress = null;
        }
      }
      const backfill = doHistory ? planBackfill(cls, courseKey, today) : null;
      const sampleTitles = [progress?.today, progress?.next, ...(backfill?.toAdd || []).map((e) => e.text)].filter(Boolean);
      const mismatchWarn = getCourseMismatchWarning(cls, courseKey, sampleTitles);
      return { ...base, progress, rollbackFrom, backfill, mismatchWarn };
    });
  multiClassPlan = { doProgress, doHistory, rows };
  renderMultiClassPreview();
}

function renderMultiClassPreview() {
  const box = document.getElementById("multiClassPreview");
  const plan = multiClassPlan;
  const byId = Object.fromEntries(appState.classes.map((c) => [c.id, c]));
  const progressCell = (r) => {
    if (!plan.doProgress) return '<span class="muted">不帶入</span>';
    if (r.noGrade) return '<span class="muted">非五、六年級，跳過</span>';
    if (r.noDay) return '<span class="muted">沒設上課星期，跳過</span>';
    if (r.rollbackFrom) return `<span class="muted">目前進度（第 ${r.rollbackFrom} 節）比推算的新，不變</span>`;
    if (!r.progress) return '<span class="muted">還沒上到任何已發佈節次，不變</span>';
    const cls = byId[r.id];
    const same = cls && cls.todayProgress === r.progress.today && (cls.nextProgress || "") === r.progress.next;
    return `${escapeHtml(r.progress.today)}<br>→ 下次：${escapeHtml(r.progress.next || "（沒有下一節）")}${
      same ? ' <span class="muted">（已是這樣）</span>' : ""
    }`;
  };
  const historyCell = (r) => {
    if (!plan.doHistory) return '<span class="muted">不補</span>';
    if (r.noGrade) return '<span class="muted">非五、六年級，跳過</span>';
    if (r.noDay) return '<span class="muted">沒設上課星期，跳過</span>';
    const b = r.backfill;
    if (!b.publishedCount) return '<span class="muted">課程沒有已發佈節次</span>';
    const skip = `已記過 ${b.skippedRecorded}${b.notYet ? `、還沒上到 ${b.notYet}` : ""}`;
    if (!b.toAdd.length) return `<span class="muted">沒有要補的（${skip}）</span>`;
    const first = b.toAdd[0].date;
    const last = b.toAdd[b.toAdd.length - 1].date;
    return `補 ${b.toAdd.length} 節（${first}～${last}）<br><span class="muted">${skip}</span>`;
  };
  const progressChanges = (r) => {
    const cls = byId[r.id];
    return r.progress && !(cls && cls.todayProgress === r.progress.today && (cls.nextProgress || "") === r.progress.next);
  };
  const changes = plan.rows.filter((r) => progressChanges(r) || r.backfill?.toAdd.length).length;
  box.innerHTML = `<table>
      <thead><tr><th>班級</th><th>課程</th><th>今日／上次進度</th><th>歷次課堂進度</th></tr></thead>
      <tbody>${plan.rows
        .map(
          (r) => `<tr><td><b>${escapeHtml(r.code)}</b><br><span class="muted">週${WEEKDAY_NAMES[r.day] || "?"}</span></td>
          <td>${escapeHtml(r.courseKey)}${r.mismatchWarn ? `<br><span class="muted">⚠️ 年級不符</span>` : ""}</td><td>${progressCell(r)}</td><td>${historyCell(r)}</td></tr>`
        )
        .join("")}</tbody>
    </table>
    <p class="form-help">日期是用 Classroom 發佈日推算的「本班上課日」，不一定是實際上課那天。</p>`;
  document.getElementById("multiApplyBtn").disabled = changes === 0;
}

function applyMultiClassPlan() {
  const plan = multiClassPlan;
  if (!plan) return;
  // 先全部檢查再寫入，避免套用到一半才發現預覽已過期
  const stale = plan.rows.some((r) => {
    const cls = appState.classes.find((c) => c.id === r.id);
    return !cls || multiClassSnapshot(cls) !== r.snapshot;
  });
  if (stale) {
    invalidateMultiPlan();
    alert("班級資料在預覽後有變動，請重新按「🔍 預覽」再套用。");
    return;
  }
  const warnings = plan.rows.map((r) => r.mismatchWarn).filter(Boolean);
  if (warnings.length && !confirm(`⚠️ 發現以下年級不符警告：\n\n${warnings.join("\n")}\n\n確定還是要套用嗎？`)) {
    return;
  }
  if (!confirm(`照預覽表套用到 ${plan.rows.length} 個班？`)) return;
  let progressCount = 0;
  let historyCount = 0;
  plan.rows.forEach((r) => {
    const cls = appState.classes.find((c) => c.id === r.id);
    if (!cls) return;
    if (r.progress) {
      cls.todayProgress = r.progress.today;
      cls.nextProgress = r.progress.next; // 最後一節時清空，不要留著舊的「下次」跟今日對不上
      progressCount += 1;
    }
    (r.backfill?.toAdd || []).forEach((e) => {
      if (addHistoryEntry(cls, e.date, e.text)) historyCount += 1;
    });
  });
  saveAppState();
  renderAll();
  renderClassroomLessons();
  invalidateMultiPlan();
  document.getElementById("multiClassPreview").innerHTML = `<p class="form-help">✅ 已套用：${progressCount} 班更新今日／下次進度，共補進 ${historyCount} 筆歷程。</p>`;
}

// ==================== 勾選批次刪除班級 ====================
function openBatchDeleteModal() {
  const list = document.getElementById("batchDeleteList");
  const sorted = [...appState.classes].sort((a, b) =>
    String(a.code).localeCompare(String(b.code), "zh-Hant", { numeric: true })
  );
  list.innerHTML = sorted
    .map((cls) => {
      const count = Object.values(cls.seats || {}).filter(Boolean).length;
      return `<label class="batch-delete-item">
        <input type="checkbox" value="${escapeHtml(cls.id)}">
        <span class="batch-delete-code">${escapeHtml(cls.code)}</span>
        <span class="batch-delete-meta">${WEEKDAY_NAMES[cls.day] || "?"}-${cls.period}｜${count} 人</span>
      </label>`;
    })
    .join("");
  document.getElementById("batchDeleteSelectAll").checked = false;
  document.getElementById("batchDeleteModal").classList.remove("hidden");
}

function confirmBatchDelete() {
  const ids = [...document.querySelectorAll("#batchDeleteList input[type=checkbox]:checked")].map((cb) => cb.value);
  if (!ids.length) {
    alert("還沒勾選任何班級。");
    return;
  }
  if (ids.length >= appState.classes.length) {
    alert("至少要留一個班級。想全部重來的話，先匯入新名單再刪舊班。");
    return;
  }
  const codes = appState.classes.filter((c) => ids.includes(c.id)).map((c) => c.code);
  if (!confirm(`確定刪除這 ${codes.length} 個班級？無法復原。\n\n${codes.join("、")}`)) return;
  appState.classes = appState.classes.filter((c) => !ids.includes(c.id));
  if (!appState.classes.some((c) => c.id === appState.activeClassId)) {
    appState.activeClassId = appState.classes[0].id;
  }
  saveAppState();
  renderAll();
  document.getElementById("batchDeleteModal").classList.add("hidden");
}

// ==================== 課堂迷你倒數計時器 ====================
function updateTimerUI() {
  const display = document.getElementById("timerDisplay");
  const box = document.getElementById("miniTimerBox");
  const toggleBtn = document.getElementById("timerToggleBtn");
  const mm = String(Math.floor(timerRemainingSec / 60)).padStart(2, "0");
  const ss = String(timerRemainingSec % 60).padStart(2, "0");
  display.textContent = `${mm}:${ss}`;
  box.classList.toggle("urgent", timerRemainingSec > 0 && timerRemainingSec <= 180);
  toggleBtn.textContent = timerIntervalId ? "⏸️" : "▶️";
}

function startOrPauseTimer() {
  if (timerIntervalId) {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
    updateTimerUI();
    return;
  }
  if (timerRemainingSec <= 0) {
    timerRemainingSec = 10 * 60; // 預設 10 分鐘
  }
  timerIntervalId = setInterval(() => {
    if (timerRemainingSec > 0) {
      timerRemainingSec--;
      updateTimerUI();
      if (timerRemainingSec === 0) {
        clearInterval(timerIntervalId);
        timerIntervalId = null;
        updateTimerUI();
        alert("⏰ 課堂實作倒數時間到！請同學儲存作品並準備看投影幕。");
      }
    }
  }, 1000);
  updateTimerUI();
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ==================== 綁定全域介面事件 ====================
function initEvents() {
  // 排序模式切換
  document.getElementById("sortModeBtn")?.addEventListener("click", () => {
    appState.sortBy = appState.sortBy === "grade" ? "schedule" : "grade";
    saveAppState(false);
    renderClassTabs();
  });

  // 學生投影視角 180 度翻轉
  document.getElementById("projectionViewBtn")?.addEventListener("click", () => {
    appState.projectionMode = !appState.projectionMode;
    saveAppState(false);
    renderClassroomGrid();
  });

  // 點選換位模式開關
  document.getElementById("clickSwapToggleBtn")?.addEventListener("click", (e) => {
    clickSwapMode = !clickSwapMode;
    firstSelectedPcForSwap = null;
    e.currentTarget.classList.toggle("active", clickSwapMode);
    e.currentTarget.textContent = clickSwapMode ? "✋ 點選換位：開 (請點兩張座位)" : "✋ 點選換位：關";
    renderClassroomGrid();
  });

  // 全班出席（一鍵將本班全班座號標記為有出席）
  document.getElementById("markAllPresentBtn")?.addEventListener("click", () => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    ALL_PC_NUMBERS.forEach((n) => {
      const s = seatStatusOf(activeClass, String(n), true);
      if (s) {
        s.present = true;
        s.absent = false;
      }
    });
    saveAppState();
    renderClassroomGrid();
  });

  // 重置今日狀態
  document.getElementById("resetTodayStatusBtn")?.addEventListener("click", () => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    if (!confirm(`清除 ${attendanceDate} 的出席／請假，以及目前的完成／待協助標記？星星會保留。`)) return;
    ALL_PC_NUMBERS.forEach((n) => {
      // 學生與沒名單班的座號標記都要清（加分保留）
      [activeClass.seats[String(n)], activeClass.seatMarks?.[String(n)]].forEach((s) => {
        if (s) {
          s.done = false;
          s.help = false;
          s.present = false;
          s.absent = false;
        }
      });
    });
    saveAppState();
    renderClassroomGrid();
  });

  // 隨機抽籤
  document.getElementById("randomPickBtn")?.addEventListener("click", runRandomLottery);
  document.getElementById("lotteryPickAgainBtn")?.addEventListener("click", () => {
    document.getElementById("lotteryModal").classList.add("hidden");
    runRandomLottery();
  });
  document.getElementById("lotteryAddStarBtn")?.addEventListener("click", () => {
    if (!currentLotteryPc) return;
    handleSeatMiniAction(currentLotteryPc, "star", false);
    showLotteryWinnerModal(currentLotteryPc);
  });
  document.getElementById("lotteryMarkDoneBtn")?.addEventListener("click", () => {
    if (!currentLotteryPc) return;
    const activeClass = getActiveClass();
    const target = seatStatusOf(activeClass, currentLotteryPc, true);
    if (target) {
      target.done = true;
      saveAppState();
      renderClassroomGrid();
    }
    document.getElementById("lotteryModal").classList.add("hidden");
  });

  // 跨班搜尋
  const searchInput = document.getElementById("studentSearchInput");
  searchInput?.addEventListener("input", (e) => handleGlobalSearch(e.target.value));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrapper")) {
      document.getElementById("searchDropdown")?.classList.add("hidden");
    }
  });

  // 科技能力全選與清空
  // 兩種模式都只動正式能力，舊 id 保留
  // 學年模式不直接寫入，只把每一項標記好，一樣要按「確認套用」
  const fillCompetencies = (ids) => {
    if (compScope !== "class") {
      const targets = gradeClasses(compScope);
      const on = ids.length > 0;
      TECH_COMPETENCIES.forEach((c) => {
        const n = targets.filter((cls) => (cls.competencies || []).includes(c.id)).length;
        const changes = on ? n < targets.length : n > 0;
        if (changes) compPending.set(c.id, on);
        else compPending.delete(c.id);
      });
      renderCompetencyBar();
      return;
    } else {
      const activeClass = getActiveClass();
      if (!activeClass) return;
      setTechCompetencies(activeClass, ids);
    }
    saveAppState();
    renderCompetencyBar();
  };
  document.getElementById("compSelectAllBtn")?.addEventListener("click", () =>
    fillCompetencies(TECH_COMPETENCIES.map((c) => c.id))
  );
  document.getElementById("compClearAllBtn")?.addEventListener("click", () => fillCompetencies([]));

  // 右側進度欄位即時儲存與交接按鈕
  document.getElementById("todayProgressInput")?.addEventListener("input", (e) => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    activeClass.todayProgress = e.target.value;
    saveAppState();
  });
  document.getElementById("nextProgressInput")?.addEventListener("input", (e) => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    activeClass.nextProgress = e.target.value;
    saveAppState();
  });
  document.getElementById("classMemoInput")?.addEventListener("input", (e) => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    activeClass.memo = e.target.value;
    saveAppState();
  });

  // 快速帶入單元選單
  document.getElementById("quickUnitSelect")?.addEventListener("change", (e) => {
    const val = e.target.value;
    if (!val) return;
    const activeClass = getActiveClass();
    if (activeClass) {
      activeClass.todayProgress = val;
      document.getElementById("todayProgressInput").value = val;
      saveAppState();
    }
    e.target.value = "";
  });

  // 📌 記入歷程
  document.getElementById("recordToHistoryBtn")?.addEventListener("click", () => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    const text = (activeClass.todayProgress || "").trim();
    if (!text) {
      alert("請先在「今日 / 上次進度」輸入內容再記入歷程！");
      return;
    }
    const todayStr = formatDateISO(getTaipeiNow());
    activeClass.history = activeClass.history || [];
    activeClass.history.unshift({ date: todayStr, text });
    saveAppState();
    renderProgressSidebar();
  });

  // 📚 從 Classroom 點選
  document.getElementById("openClassroomLessonsBtn")?.addEventListener("click", openClassroomLessonsModal);
  document.getElementById("classroomCourseSelect")?.addEventListener("change", renderClassroomLessons);
  document.getElementById("classroomOneClickBtn")?.addEventListener("click", classroomOneClick);
  document.getElementById("classroomBackfillBtn")?.addEventListener("click", classroomBackfill);
  document.getElementById("classroomRefreshBtn")?.addEventListener("click", async () => {
    invalidateMultiPlan();
    if (await fetchClassroomLessons(true)) {
      renderMultiClassGroups(); // 開視窗時若抓取失敗，班級勾選區沒畫過，這裡補畫（會保留原本的勾選）
      renderClassroomLessons();
    }
  });
  document.getElementById("multiPreviewBtn")?.addEventListener("click", buildMultiClassPlan);
  document.getElementById("multiApplyBtn")?.addEventListener("click", applyMultiClassPlan);
  ["multiOptProgress", "multiOptHistory"].forEach((id) =>
    document.getElementById(id)?.addEventListener("change", invalidateMultiPlan)
  );

  // ⬆️ 推為今日
  document.getElementById("promoteNextBtn")?.addEventListener("click", () => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    if (!activeClass.nextProgress) return;
    activeClass.todayProgress = activeClass.nextProgress;
    saveAppState();
    renderProgressSidebar();
  });

  // ⚡ 今節自動定位
  document.getElementById("autoLocateClassBtn")?.addEventListener("click", autoLocateCurrentClass);

  // 機台報修事件
  document.getElementById("repairPcSelect")?.addEventListener("change", updateSelectedPcRepairUI);

  document.querySelectorAll(".fault-tag-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tag = btn.dataset.fault;
      if (selectedFaultTags.has(tag)) {
        selectedFaultTags.delete(tag);
      } else {
        selectedFaultTags.add(tag);
      }
      btn.classList.toggle("selected", selectedFaultTags.has(tag));
      const reasonInput = document.getElementById("repairReasonInput");
      if (selectedFaultTags.size > 0) {
        reasonInput.value = `${Array.from(selectedFaultTags).join("、")}故障`;
      }
    });
  });

  document.getElementById("reportFaultBtn")?.addEventListener("click", () => {
    const pcKey = document.getElementById("repairPcSelect").value;
    const reason = document.getElementById("repairReasonInput").value.trim() || "設備異常待修";
    appState.pcRepairs[pcKey] = {
      tags: Array.from(selectedFaultTags),
      reason,
      updatedAt: formatDateISO(getTaipeiNow())
    };
    saveAppState();
    renderAll();
  });

  document.getElementById("markFixedBtn")?.addEventListener("click", () => {
    const pcKey = document.getElementById("repairPcSelect").value;
    delete appState.pcRepairs[pcKey];
    selectedFaultTags.clear();
    saveAppState();
    renderAll();
  });

  // 迷你計時器
  document.querySelectorAll(".timer-preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mins = Number(btn.dataset.min) || 5;
      timerRemainingSec = mins * 60;
      if (!timerIntervalId) startOrPauseTimer();
      updateTimerUI();
    });
  });
  document.getElementById("timerToggleBtn")?.addEventListener("click", startOrPauseTimer);
  document.getElementById("timerResetBtn")?.addEventListener("click", () => {
    clearInterval(timerIntervalId);
    timerIntervalId = null;
    timerRemainingSec = 0;
    updateTimerUI();
  });

  // 彈窗開啟與關閉
  document.getElementById("gradeOverviewBtn")?.addEventListener("click", openGradeOverviewModal);
  document.getElementById("rosterManageBtn")?.addEventListener("click", openRosterModal);
  document.getElementById("cloudSyncBtn")?.addEventListener("click", () => {
    document.getElementById("gasWebAppUrlInput").value = getGasUrl();
    document.getElementById("gasSyncKeyInput").value = loadSyncMeta().key;
    document.getElementById("cloudSyncModal").classList.remove("hidden");
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close)?.classList.add("hidden");
    });
  });

  // 班級管理與批次名單匯入
  document.getElementById("saveClassMetaBtn")?.addEventListener("click", () => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    const newCode = document.getElementById("editClassCodeInput").value.trim() || activeClass.code;
    activeClass.code = newCode;
    activeClass.grade = parseInt(newCode, 10) ? Math.floor(parseInt(newCode, 10) / 100) || 6 : 7;
    activeClass.day = Number(document.getElementById("editClassDaySelect").value) || 1;
    activeClass.period = Number(document.getElementById("editClassPeriodSelect").value) || 1;
    const rawSize = Number(document.getElementById("editClassSizeInput")?.value);
    if (rawSize >= 1 && rawSize <= 29) {
      activeClass.classSize = Math.floor(rawSize);
    } else if (DEFAULT_CLASS_SIZE_MAP[String(newCode)]) {
      activeClass.classSize = DEFAULT_CLASS_SIZE_MAP[String(newCode)];
    }
    saveAppState();
    renderAll();
    alert("✅ 已儲存班級基本設定！");
  });

  document.getElementById("addNewClassBtn")?.addEventListener("click", () => {
    const code = prompt("請輸入新班級代號或名稱（例如 505、604 或 創客社）：", "505");
    if (!code) return;
    const id = `cls_${Date.now()}`;
    appState.classes.push({
      id,
      code: code.trim(),
      grade: parseInt(code, 10) ? Math.floor(parseInt(code, 10) / 100) || 5 : 7,
      day: 3,
      period: 5,
      todayProgress: "",
      nextProgress: "",
      memo: "",
      competencies: [],
      history: [],
      seats: buildSampleSeats(5, 25)
    });
    appState.activeClassId = id;
    saveAppState();
    renderAll();
    openRosterModal();
  });

  document.getElementById("deleteCurrentClassBtn")?.addEventListener("click", () => {
    if (appState.classes.length <= 1) {
      alert("至少需保留一個班級！");
      return;
    }
    const activeClass = getActiveClass();
    if (!confirm(`確定要刪除「${activeClass.code}」班嗎？`)) return;
    appState.classes = appState.classes.filter((c) => c.id !== activeClass.id);
    appState.activeClassId = appState.classes[0].id;
    saveAppState();
    document.getElementById("rosterModal").classList.add("hidden");
    renderAll();
  });

  document.getElementById("applyBulkRosterBtn")?.addEventListener("click", () => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    const rawLines = document.getElementById("bulkRosterTextarea").value.split(/\r?\n/);
    const { entries, skipped } = parseSingleClassLines(rawLines);
    const { seats, overflow } = placeStudentsInSeats(entries, activeClass);

    const studentCount = Object.values(seats).filter(Boolean).length;
    const notes = [];
    if (skipped.length) notes.push(`略過 ${skipped.length} 行標題或看不懂的內容：${skipped.slice(0, 3).join("、")}`);
    if (overflow.length) notes.push(`⚠️ 超過 29 台排不下的 ${overflow.length} 位沒有匯入：${overflow.map((s) => s.name).join("、")}`);
    if (!confirm(`「${activeClass.code}」將換成 ${studentCount} 位學生（原本的座位會被取代；學生異動建議用上方個別管理，避免座號作品對錯人）。${notes.length ? "\n\n" + notes.join("\n") : ""}\n\n確定套用？`)) {
      return;
    }
    replaceClassRoster(activeClass, seats);
    saveAppState();
    renderAll();
    document.getElementById("rosterModal").classList.add("hidden");
  });

  document.getElementById("clearRosterBtn")?.addEventListener("click", () => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    if (!confirm(`確定要清空「${activeClass.code}」的學生名單嗎？\n（班級、上課節次、進度歷程都會保留，只清掉座位上的學生）`)) return;
    const emptySeats = {};
    ALL_PC_NUMBERS.forEach((pc) => (emptySeats[String(pc)] = null));
    prepareAttendance(activeClass);
    replaceClassRoster(activeClass, emptySeats);
    saveAppState();
    renderAll();
    openRosterModal();
  });

  // 全年級大量匯入
  document.getElementById("openBulkImportBtn")?.addEventListener("click", () => {
    document.getElementById("rosterModal").classList.add("hidden");
    document.getElementById("bulkImportTextarea").value = "";
    document.getElementById("bulkImportFileInput").value = "";
    bulkImportSourceRows = null; // 不清掉的話，上次選的檔案會被當成這次的名單
    resetBulkImportPreview();
    document.getElementById("bulkImportModal").classList.remove("hidden");
  });
  document.getElementById("bulkImportTextarea")?.addEventListener("input", () => {
    bulkImportSourceRows = null; // 改了文字就以文字框為準
    resetBulkImportPreview();
  });
  document.getElementById("bulkImportFileInput")?.addEventListener("change", handleBulkImportFile);
  document.getElementById("bulkImportPreviewBtn")?.addEventListener("click", previewBulkImport);
  document.getElementById("bulkImportApplyBtn")?.addEventListener("click", applyBulkImport);

  // 作業繳交連結
  document.getElementById("openSubmissionImportBtn")?.addEventListener("click", openSubmissionImportModal);
  document.getElementById("assignmentFilterSelect")?.addEventListener("change", (e) => {
    activeAssignmentId = e.target.value || null;
    renderClassroomGrid();
  });
  document.getElementById("submissionTextarea")?.addEventListener("input", () => {
    submissionSourceRows = null; // 改了文字就以文字框為準
    resetSubmissionPreview();
  });
  document.getElementById("submissionTitleInput")?.addEventListener("input", resetSubmissionPreview);
  document.getElementById("submissionFileInput")?.addEventListener("change", handleSubmissionFile);
  document.getElementById("submissionPreviewBtn")?.addEventListener("click", previewSubmissionImport);
  document.getElementById("submissionApplyBtn")?.addEventListener("click", applySubmissionImport);

  // 套用課表
  document.getElementById("openTimetableBtn")?.addEventListener("click", () => {
    document.getElementById("rosterModal").classList.add("hidden");
    openTimetableModal();
  });
  document.getElementById("timetableResetBtn")?.addEventListener("click", () => {
    document.getElementById("timetableTextarea").value = DEFAULT_TIMETABLE_TEXT;
  });
  document.getElementById("timetableApplyBtn")?.addEventListener("click", applyTimetable);

  // 勾選批次刪除班級
  document.getElementById("openBatchDeleteBtn")?.addEventListener("click", () => {
    document.getElementById("rosterModal").classList.add("hidden");
    openBatchDeleteModal();
  });
  document.getElementById("batchDeleteSelectAll")?.addEventListener("change", (e) => {
    document.querySelectorAll("#batchDeleteList input[type=checkbox]").forEach((cb) => (cb.checked = e.target.checked));
  });
  document.getElementById("batchDeleteConfirmBtn")?.addEventListener("click", confirmBatchDelete);

  document.getElementById("resetDefaultSeatOrderBtn")?.addEventListener("click", () => {
    const activeClass = getActiveClass();
    if (!activeClass) return;
    if (!classHasRoster(activeClass)) {
      delete activeClass.rosterlessSeatOrder;
      saveAppState();
      renderAll();
      openRosterModal();
      return;
    }
    const students = Object.values(activeClass.seats).filter(Boolean);
    students.sort((a, b) => Number(a.seatNo) - Number(b.seatNo));
    const reordered = {};
    for (let pc = 1; pc <= 29; pc++) {
      const match = students.find((s) => Number(s.seatNo) === pc) || null;
      reordered[String(pc)] = match;
    }
    activeClass.seats = reordered;
    saveAppState();
    renderAll();
    openRosterModal();
  });

  // 雲端同步與 JSON 備份匯出入
  document.getElementById("saveGasUrlBtn")?.addEventListener("click", async () => {
    const url = document.getElementById("gasWebAppUrlInput").value.trim();
    const key = document.getElementById("gasSyncKeyInput").value.trim();
    if (!url) {
      alert("請貼上網頁應用程式網址。");
      return;
    }
    await connectCloudSync(url, key);
  });

  document.getElementById("pullFromGasBtn")?.addEventListener("click", pullStateFromGas);

  document.getElementById("disconnectGasBtn")?.addEventListener("click", () => {
    if (!confirm("中斷這台的試算表同步？（試算表裡的資料不會被刪除）")) return;
    disconnectCloudSync(true);
    document.getElementById("gasWebAppUrlInput").value = "";
    document.getElementById("gasSyncKeyInput").value = "";
  });

  // 切回這個分頁時，抓別台的更新（30 秒內不重複）
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (Date.now() - lastFocusSyncAt < SYNC_FOCUS_THROTTLE_MS) return;
    lastFocusSyncAt = Date.now();
    reconcileWithCloud();
  });

  document.getElementById("exportJsonBtn")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(appState, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${IS_BLANK_SHARE ? "科技課學習狀態空白版" : "羅東國小_羅小高年級科技課學習狀態"}_備份_${formatDateISO(getTaipeiNow())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("importJsonFileInput")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        if (imported && Array.isArray(imported.classes)) {
          migrateCompetencies(imported);
          appState = imported;
          saveAppState();
          renderAll();
          document.getElementById("cloudSyncModal").classList.add("hidden");
          alert("✅ 備份檔匯入成功！");
        }
      } catch (err) {
        alert("❌ JSON 檔案格式不正確！");
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("factoryResetBtn")?.addEventListener("click", () => {
    if (!confirm(IS_BLANK_SHARE ? "確定要還原為空白資料嗎？這會覆蓋空白版目前的本機紀錄。" : "確定要還原為預設範例資料嗎？這會覆蓋目前的本機紀錄。")) return;
    appState = createDefaultState();
    saveAppState();
    renderAll();
    document.getElementById("cloudSyncModal").classList.add("hidden");
  });
}

function renderAll() {
  renderTopDate();
  renderClassTabs();
  renderClassroomGrid();
  renderCompetencyBar();
  renderProgressSidebar();
  renderRepairPanel();
}

// 啟動初始化
document.addEventListener("DOMContentLoaded", () => {
  initEvents();
  renderAll();
  saveAppState(false);
  if (cloudSyncEnabled()) {
    lastFocusSyncAt = Date.now();
    reconcileWithCloud();
  }
});
