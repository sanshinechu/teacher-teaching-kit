---
name: campus-3d-map
description: 為任何國中小製作「瀏覽器打開就能逛」的 3D 卡通校園導覽網站（Three.js 純前端靜態網頁、3D 鳥瞰／俯視／地面漫遊、可穿川堂上下石階、精選巡航、吉祥物互動使用說明與台灣童聲 MP3、GitHub Pages 一鍵上線）。當使用者說「幫別的學校做 3D 校園地圖」「做一間學校的 3D 導覽」「用範本做 3D 校園」「把這間學校做成 3D 卡通地圖」「campus-3d-map」時觸發。
---

# 3D 卡通校園導覽製作工作流（campus-3d-map）

以開源範本 `projects/campus-3d-template/` 為起點，替任何一所學校打造純前端 3D 卡通校園導覽網站，免後端伺服器、直接推上 GitHub Pages 即可分享全校師生。

> 參考典範：宜蘭縣羅東國小 3D 校園導覽（`projects/lotes-campus-planet/`）。

---

## 階段一：收集學校素材（動手前先問齊）

向老師或該校窗口確認以下 4 類基本素材（缺項可先用預設值佔位，之後再補）：

1. **學校基本資訊**：
   - 校名、簡稱（1 字 Logo）、官網網址
   - 吉祥物名稱與頭像（男／女各一位；若無可沿用範本預設 `mascot_boy.jpg` / `mascot_girl.jpg`）
2. **空間定位資料**：
   - Google 地圖連結或經緯度（以衛星圖確認校地方向、周邊路名、操場與校舍方位）
   - 校園平面圖／防災避難地圖（確認各棟名稱、校門位置）
3. **外觀實景照（建議 10～20 張）**：
   - 正大門、各棟校舍外牆與屋頂、川堂、特色地標、操場與遊戲場
   - ⚠️ **實景照含車牌、路人或 GPS 資訊，只放本機／雲端硬碟，不要直接 commit 進公開 GitHub repo**。
4. **處室與教室配置**：
   - 最新學年度各處室與各年級教室所在棟別與樓層。

---

## 階段二：複製範本並建立座標系統

1. 複製 `projects/campus-3d-template/` 成新學校資料夾（例如 `projects/<school-slug>-campus/`）。
2. 建立世界座標系（單位：**公尺**）：
   - 原點 `(0, 0)` 設於校園中心
   - `-Z`＝北、`+Z`＝南、`+X`＝東、`-X`＝西
   - ⚠️ **平面圖常把操場畫成橫向，圖的上方不一定是正北**；一定要對照 Google 衛星圖核對東西南北，不要只看平面圖！
3. 先填完 4 支設定檔（都在 `config/` 裡，不需先改引擎）：
   - `config/school.js`：校名、官網、吉祥物、周邊道路（`roads`）、外圍圍牆（`fences`，記得在校門處留開口）、操場（`trackField`）、樹木（`trees`、`palms`）
   - `config/school.js` 的 `mascots.*.look`：公仔的髮色、上衣、長褲、鞋與書包顏色。範本附的是中性公仔，改成該校制服色後執行 `python tools/render_mascots.py` 重拍頭像
   - `config/buildings.js`：各棟校舍座標、長寬高、樓層、`roofStyle`（`flat` / `gable` / `solar`）、`passage`（川堂可走範圍與石階高度）、`TOUR_STATIONS` 巡航順序
   - `config/offices.js`：處室與年級教室配置表
   - `config/guide.js`：會自動帶入校名與吉祥物，可依該校需求微調說明文案

---

## 階段三：實景細修與視覺驗收循環

每改完一輪細節，**先在本機截圖給老師確認，不要直接推上線**：

1. **本機自動截圖驗收**：
   ```powershell
   python tools/snap_preview.py --out preview_campus.png --guide-out preview_guide.png
   ```
   - 確認 `PAGE_ERRORS: []`（零 JS 錯誤），並實際打開圖片檢查穿模與配色。
   - ⚠️ 截圖若重拍給老師看，**換新檔名**（如 `v2.png`），避免預覽器快取舊圖。
2. **老師畫線微調原則**：
   - 老師畫的箭頭或線條若方向有歧義，**先問再改**，不要硬猜。
   - 搬動任何一棟樓時，同步檢查：連通道、圍牆接點、種樹避讓範圍、川堂 `passage` 座標。
3. **進階自訂細節**：
   - 若要加客製化地標（如特殊校門、石碑、彩繪、遊戲場），可仿照 `lotes-campus-planet/src/landmarks.js` 獨立模組掛入 `builder.js`，保持 `config/` 乾淨。
   - 露天石階或平台（沒有天花板）若要讓主角走上去，在 `passage` 加 `outdoor: true`，避免觸發室內川堂的鏡頭壓低。

---

## 階段四：合成台灣童聲解說 MP3

使用範本內建腳本一鍵生成該校專屬的 12 支台灣口音活潑童聲 MP3（6 頁 × 2 位主角）：

```powershell
python -m pip install -U edge-tts brotli
python tools/gen_guide_audio.py --school "○○國小" --boy "吉祥物A" --girl "吉祥物B" --stations "站點1、站點2、..."
```

- 產出位於 `assets/audio/guide/luodong_1.mp3` ～ `rose_6.mp3`，`src/guide.js` 會自動優先播放 MP3（失敗自動退回瀏覽器語音）。
- ⚠️ 文稿內避免使用全形分號 `；` 與連續無空格英文字母，以免 Edge TTS 偶發拒收；若微軟更新協定報 `Sec-MS-GEC` 錯誤，重跑 `python -m pip install -U edge-tts brotli` 並用 `python -m edge_tts` 執行。

---

## 階段五：上線檢查表與 GitHub Pages 部署

部署前逐項確認：
- [ ] 所有 `index.html`、`src/*.js`、`config/*.js` 的 `?v=` 版本號已同步遞增（避免瀏覽器載入舊快取）
- [ ] `tools/snap_preview.py` 實測 `PAGE_ERRORS: []` 且全景／特寫無穿模
- [ ] 沒有未脫敏的實景原圖（含 GPS／車牌／學生臉部）被放進公開 repo
- [ ] 網站頁尾、說明頁或 README 已註明出處（見 `LICENSE.md`）
- [ ] 老師已看過本機截圖並同意上線
- [ ] 推上 GitHub 後，確認 GitHub Pages Actions 部署成功（若偶發 `No artifacts named "github-pages"`，執行 `gh run rerun <run_id>` 重跑即可）
