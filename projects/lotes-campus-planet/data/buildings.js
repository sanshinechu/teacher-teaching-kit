// 羅東國小 115 學年度校舍、設施與特色動物校門 3D 空間資料
// 依據組長最新紅框實景標註與空照真實幾何嚴格校正：
// - 【涵育樓】：北側迎賓大樓（斜向清潭路，4層綠磚大樓）
// - 【迎曦樓】：西北側教學大樓（4層樓，附深色光電屋頂）
// - 【風雨操場】：校園正中心 6 連棟翠綠圓拱波浪拱頂半戶外球場
// - 【百齡樓】：西南側建築群（含北翼高年級教室棟、南翼行政／幼兒園／中央廚房）
// - 【體育館（樹人館）】：南側大跨度挑高雙斜坡光電屋頂體育展演館
// - 【科學館】：南昌街側、體育館西側之專科探索館（附天文台圓頂）
// - 【200M PU 操場】：東南象限標準 200 公尺湛藍跑道與內圈多功能球場

export const CAMPUS_BOUNDS = {
  minX: -95,
  maxX: 95,
  minZ: -95,
  maxZ: 95
};

export const BUILDINGS = [
  // --- 核心教學與行政校舍（嚴格依紅框標籤與空照位置對齊） ---
  {
    id: "hanyu",
    name: "涵育樓",
    category: "teaching",
    categoryName: "教學行政核心",
    x: -22,
    z: -62,
    y: 0,
    w: 28,
    d: 15,
    h: 16,
    floors: 4,
    rotationY: 1.01, // 向左轉90度（-0.56 + PI/2 ≈ 1.01弧度），長軸縱向朝南北向延伸
    color: "#f2f4f7",
    roofColor: "#2c333a",
    description: "羅東國小主要教學與行政核心大樓，外觀為白色小磁磚搭配每層深灰水平腰帶、磚紅基座與側面立體紅磚陽台，1F 前方設有長排半透明拱形接送遮雨棚與「羅東船仔頭」卵石花台石碑。1F 設有教務處、學務處與書香圖書館；2F 為校長室、一年級教室與輔導處；3F 為創意發想中心與校史展示；4F 為電腦教室與本土教室；地下室為桌球室。",
    tags: ["教務處", "學務處", "校長室", "圖書館", "電腦教室", "一年級"]
  },
  {
    id: "yingxi",
    name: "迎曦樓",
    category: "teaching",
    categoryName: "班級教學",
    x: -45,
    z: -28,
    y: 0,
    w: 22,
    d: 30,
    h: 16.5,
    floors: 4,
    rotationY: -0.56, // -32度，依實景精準對齊涵育樓與民族路舊校門軸線
    color: "#9ba2a8",
    roofColor: "#47728f",
    description: "地上 4 層灰白洗石子教學大樓，1F 以紅磚牆面點綴，各層皆有白色欄杆走廊，屋頂具備醒目的「迎曦樓」三角形山牆尖塔並鋪設太陽能光電板。1F 為潛力班與知動教室；2F 為二年級班級教室；3F~4F 為三年級班級教室，另設有原住民族大學與自然科專科教室。",
    tags: ["二年級", "三年級", "潛力教室", "知動教室", "太陽能板"]
  },
  {
    id: "wind_rain_court",
    name: "風雨操場（光電開放式多功能球場）",
    category: "sports",
    categoryName: "半戶外運動",
    x: -25,
    z: -9,
    y: 0,
    w: 28,
    d: 22,
    h: 11,
    floors: 1,
    rotationY: 0,
    color: "#6e3d32",
    roofColor: "#257343",
    description: "校園正中央最醒目的大型人字形鋼構光電風雨球場，採用褐紅色 H 型鋼構斜柱（底部包覆綠／藍色防撞軟墊）撐起大跨度雙斜坡綠棚與光電板陣列，四周完全開闊通透。內部設有湛藍主場地搭配磚橘紅色禁區的標準多功能球場，緊鄰校友館正面，提供全校師生風雨無阻的運動與集會空間。",
    tags: ["風雨操場", "太陽能板", "光電風雨球場", "開放式球場", "多功能球場", "籃球場"]
  },
  {
    id: "xiaoyou",
    name: "校友館",
    category: "facility",
    categoryName: "校史與校友交流",
    x: 11,
    z: -6,
    y: 0,
    w: 12,
    d: 30,
    h: 11.5,
    floors: 3,
    rotationY: -0.12,
    color: "#f2f4f7",
    roofColor: "#141c26",
    description: "羅東國小 3 層樓高之校友館，緊貼風雨操場東側並面向風雨操場開門。外觀採白色小磁磚配 1~2F 磚紅色牆面與白格大窗，頂部鑲有金色「校友館」大字並滿鋪太陽能光電板；入口設有彩繪公仔雨庇與階梯，前方矗立三支升旗桿、校史鐘塔石碑與大王椰子樹。",
    tags: ["校友館", "太陽能板", "校友聯誼", "行人通廊", "綠能建築", "校史展覽"]
  },
  {
    id: "bailing",
    name: "百齡樓",
    category: "teaching",
    categoryName: "綜合教學生活",
    x: -44,
    z: 38,
    y: 0,
    w: 36,
    d: 38,
    h: 15,
    floors: 4,
    rotationY: 0,
    color: "#9ba2a8",
    roofColor: "#1b2126",
    description: "學校量體龐大的灰白洗石子雙翼折角校舍群，中央矗立極具辨識度的歐式尖頂山牆塔樓與半圓拱形挑高大穿堂，前庭點綴大王椰子樹與銀色流線公共藝術雕塑；西側附設幼兒園設有弧形迴廊、彩色鉛筆圍欄、紅白迷你跑道與綠草小土丘。1F 設總務處、人事會計、健康中心、幼兒園與中央廚房；2F~3F 為中高年級教室；4F 設音樂教室、弦樂團與雙語教室。",
    tags: ["總務處", "穿堂", "健康中心", "音樂教室", "弦樂團", "雙語教室", "高年級", "附設幼兒園", "中央廚房"]
  },
  {
    id: "gymnasium",
    name: "體育館（樹人館）",
    category: "sports",
    categoryName: "運動展演",
    x: 9,
    z: 71,
    y: 0,
    w: 35,
    d: 26,
    h: 14,
    floors: 2,
    rotationY: -0.12,
    color: "#f2f4f7",
    roofColor: "#101924",
    description: "學校「樹人館」大型挑高體育館，外觀為醒目的白色方格磁磚搭配三道深黑灰水平寬條紋，轉角設有圓弧形階梯窗塔；大跨度雙斜坡屋頂北坡滿鋪太陽能光電板、南坡紅瓦修邊並設三角形山牆採光窗，南臨南昌街、東接 200M 湛藍操場。",
    tags: ["室內球場", "活動中心", "樹人館", "太陽能光電板", "體育展演"]
  },
  {
    id: "science",
    name: "科學館",
    category: "teaching",
    categoryName: "專科探索",
    x: -25,
    z: 76,
    y: 0,
    w: 14,
    d: 16,
    h: 10.5,
    floors: 3,
    rotationY: 0,
    color: "#f2f4f7",
    roofColor: "#1b2126",
    description: "專科教學探索基地，座落於百齡樓南側與樹人館西側（兩館之間夾教職員停車通道）。建築外觀以灰白牆面搭配 2F 招牌大型紅磚半圓拱窗立面，頂樓設有白色弧形觀星平台，內設視聽教室與自然實驗專科教室。",
    tags: ["視聽教室", "自然實驗室", "觀星平台", "科展探索"]
  },
  {
    id: "guard_room",
    name: "清潭路新大門警衛室",
    category: "service",
    categoryName: "門禁安全",
    x: -5.0,
    z: -72.0,
    y: 0,
    w: 4.8,
    d: 3.6,
    h: 3.4,
    floors: 1,
    rotationY: -0.56,
    color: "#dfd2bb",
    roofColor: "#1b2126",
    description: "守衛校園安全第一線，位於清潭路新大門西側，嚴密管控車輛與訪客進出。",
    tags: ["警衛室", "新大門", "安全守護"]
  },

  // --- 操場、中庭、景觀設施與停車廣場 ---
  {
    id: "track_field",
    name: "200M PU操場與多功能球場",
    category: "sports",
    categoryName: "戶外運動",
    x: 54,
    z: 34,
    y: 0.1,
    w: 48,
    d: 86,
    h: 0.2,
    description: "標準 200 公尺湛藍色 PU 跑道操場（北側延伸 100M 直道起跑段），長軸呈南北向，位於校園東側開闊區；內圈中央為大地色多功能球場（籃球／排球標線），兩端半圓為綠意草皮與白色立體足球門，西側直道外緣緊鄰圓形司令台與共融遊戲場。",
    tags: ["湛藍PU跑道", "多功能球場", "足球門", "司令台"]
  },
  {
    id: "circular_pavilion",
    name: "迎風圓形司令台與共融遊戲場",
    category: "sports",
    categoryName: "運動展演地標",
    x: 22,
    z: 34,
    y: 0.1,
    w: 13,
    d: 13,
    h: 5.5,
    description: "羅東國小操場西側標誌性圓形司令台，採寬大平緩的深灰／黑白條紋圓盤遮陽頂棚，旁側緊鄰環狀兒童共融遊戲場與彩色溜滑梯，是全校集會升旗、運動會與課間遊憩的熱門據點。",
    tags: ["司令台", "圓形展演亭", "共融遊戲場", "操場地標", "升旗台"]
  },
  {
    id: "courtyard",
    name: "迎風中庭花園",
    category: "landscape",
    categoryName: "景觀綠帶",
    x: -36,
    z: -18,
    y: 0.1,
    w: 24,
    d: 36,
    h: 0.15,
    description: "由迎曦樓、涵育樓、風雨操場與百齡樓環抱之綠意中庭，設有植栽花圃、休閒石磚步道與戶外座椅。",
    tags: ["中庭花園", "生態綠帶", "休閒步道"]
  },
  {
    id: "parking_north",
    name: "清潭路新大門迎賓停車廣場",
    category: "service",
    categoryName: "校園動線",
    x: 28,
    z: -48,
    y: 0.08,
    w: 38,
    d: 20,
    h: 0.05,
    description: "位於涵育樓前庭東北開闊區，面臨清潭路新大門，供來賓與公務車輛停放。",
    tags: ["迎賓廣場", "新大門停車場"]
  },
  {
    id: "parking_southwest",
    name: "西南教職員停車場",
    category: "service",
    categoryName: "校園動線",
    x: -56,
    z: 49,
    y: 0.08,
    w: 21,
    d: 18,
    h: 0.05,
    description: "百齡樓西南側教職員專用停車場，設有通暢進出車道與綠蔭造景。",
    tags: ["教職員停車場", "停車空間"]
  },

  // --- 羅東國小全校校門（精確嵌入真實多邊形圍籬線段上） ---
  {
    id: "gate_new",
    name: "清潭路新大門（正門）",
    category: "gate",
    categoryName: "校園大門",
    x: 8,
    z: -70,
    y: 0,
    w: 14,
    d: 3,
    h: 5.5,
    rotationY: 2.65,
    description: "羅東國小現代化白色斜切拱門新正門，面臨清潭路，緊鄰警衛室、涵育樓與迎賓停車廣場。",
    tags: ["新大門", "正門", "清潭路"]
  },
  {
    id: "gate_rabbit",
    name: "白兔門（汽車接送區）",
    category: "gate",
    categoryName: "特色校門",
    x: -11,
    z: -80.5,
    y: 0,
    w: 8,
    d: 3,
    h: 4.5,
    rotationY: 2.65,
    description: "依實景 GPS 校正位於北側清潭路涵育樓前汽車接送區（緊鄰涵育樓與新大門），設有遮雨棚與可愛白兔接送標誌。",
    tags: ["白兔門", "汽車接送區", "清潭路"]
  },
  {
    id: "gate_dolphin",
    name: "海豚門",
    category: "gate",
    categoryName: "特色校門",
    x: 83,
    z: 20,
    y: 0,
    w: 8,
    d: 3,
    h: 4.5,
    rotationY: 1.57,
    description: "位於操場東側開羅街旁，門頂有流線型躍水海豚雕塑，是操場晨運與學童進出的主要側門。",
    tags: ["海豚門", "操場側門"]
  },
  {
    id: "gate_dinosaur",
    name: "恐龍門",
    category: "gate",
    categoryName: "特色校門",
    x: 84,
    z: 68,
    y: 0,
    w: 8,
    d: 3,
    h: 4.5,
    rotationY: 1.57,
    description: "位於東界開羅街南端，鄰近樹人館體育館東側，門頂有暴龍立體雕塑。",
    tags: ["恐龍門", "開羅街", "體育館東側"]
  },
  {
    id: "gate_penguin",
    name: "企鵝門",
    category: "gate",
    categoryName: "特色校門",
    x: -10,
    z: 86,
    y: 0,
    w: 8,
    d: 3,
    h: 4.5,
    rotationY: 0,
    description: "位於校園南界南昌街上，鄰近科學館與中央廚房通道，門頂有黑白企鵝雕塑。",
    tags: ["企鵝門", "廚房通道", "南昌街"]
  },
  {
    id: "gate_market",
    name: "開元市場側門",
    category: "gate",
    categoryName: "特色校門",
    x: -75,
    z: 55,
    y: 0,
    w: 8,
    d: 3,
    h: 4.0,
    rotationY: -1.00,
    description: "鄰近開元市場與民族路南側生活圈，方便周邊學童與家長穿梭接送。",
    tags: ["開元市場側門", "民族路南端"]
  },
  {
    id: "gate_peacock",
    name: "孔雀門（機車接送區）",
    category: "gate",
    categoryName: "特色校門",
    x: -46,
    z: -79,
    y: 0,
    w: 8,
    d: 3,
    h: 4.5,
    rotationY: -2.55,
    description: "依實景 GPS 校正位於西北側涵育樓西側（機車接送區），設有藍白色弧形遮雨棚與開屏孔雀標誌，入內即為彩色兒童溜滑梯遊戲場。",
    tags: ["孔雀門", "機車接送區", "清潭路西段"]
  },
  {
    id: "gate_minzu",
    name: "民族路歷史校門（門牌1號）",
    category: "gate",
    categoryName: "校園大門",
    x: -78.5,
    z: -41,
    y: 0,
    w: 12,
    d: 3,
    h: 5.0,
    rotationY: -1.86,
    description: "羅東國小建校百年歷史舊大門（民族路 1 號），位於涵育樓與迎曦樓之間西側圍牆上；具標誌性深灰洗石子雙圓柱、微弧形門楣金色「羅東國民小學 Lo-Tung Elementary School」校名與兩側半圓小拱門。",
    tags: ["民族路大門", "民族路1號", "百年門牌", "舊校門"]
  }
];

export const TOUR_STATIONS = [
  "gate_new",             // 1. 清潭路新大門
  "hanyu",                // 2. 涵育樓 (教學行政核心/教務/學務/校長室/圖書館/電腦教室)
  "yingxi",               // 3. 迎曦樓 (二三年級教室/光電屋頂)
  "wind_rain_court",      // 4. 風雨操場 (6連棟波浪綠屋頂半戶外球場)
  "xiaoyou",              // 5. 校友館 (校史校友中心/全棟太陽能光電)
  "bailing",              // 6. 百齡樓 (總務/健康中心/高年級教室/音樂/幼兒園/中央廚房)
  "science",              // 7. 科學館 (視聽/自然實驗/天文台)
  "gymnasium",            // 8. 體育館（樹人館）
  "track_field",          // 9. 200M 湛藍 PU 操場
  "circular_pavilion",    // 10. 迎風圓形展演涼亭
  "gate_rabbit",          // 11. 清潭路白兔門
  "gate_peacock"          // 12. 孔雀門
];
