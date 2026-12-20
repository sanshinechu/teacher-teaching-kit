# 3D 卡通校園導覽範本（Campus 3D Template）

讓任何一所國中小都能快速做出「瀏覽器打開就能逛」的 3D 卡通校園導覽網站！  
由宜蘭縣羅東國小 3D 校園導覽（`lotes-campus-planet`）淬鍊出的通用開源範本，純前端靜態網頁、免後端伺服器，推上 GitHub Pages 即可上線。

## 特色功能
- **三種視角切換**：3D 鳥瞰、2D 俯視地圖、第三人稱地面漫遊（支援鍵盤 `WASD`／方向鍵、穿過一樓川堂、自動上下石階）。
- **互動探索與搜尋**：點選校舍高亮並彈出介紹卡，左側可搜尋教室／處室或依分類篩選。
- **精選自動巡航**：每 7 秒自動飛往下一站，適合新生認識校園與校慶展示。
- **吉祥物互動使用說明**：初次進站自動跳出角色解說視窗，支援切換男女主角與台灣口音活潑童聲 MP3 朗讀。
- **日夜切換與響應式介面**：支援電腦、Chromebook 與平板手機瀏覽。

## 目錄結構（外校只需要改 `config/`！）

```text
campus-3d-template/
├── config/                  ← ★ 學校專屬設定（只改這 4 支檔就能完成！）
│   ├── school.js            ← 校名、官網、吉祥物、周邊道路、圍牆、操場、樹木
│   ├── buildings.js         ← 各棟校舍座標／長寬高／樓層／川堂／介紹與巡航順序
│   ├── offices.js           ← 行政處室與各年級教室配置表
│   └── guide.js             ← 使用說明文案（會自動帶入校名與吉祥物名字）
├── assets/
│   ├── mascot/              ← 替換成貴校吉祥物頭像（mascot_boy.jpg / mascot_girl.jpg）
│   └── audio/guide/         ← 執行 tools/gen_guide_audio.py 自動產生的 12 支童聲 MP3
├── src/                     ← 共用 3D 卡通渲染引擎（通常不需修改）
├── tools/
│   ├── render_mascots.py    ← 改過公仔顏色後，重拍頭像圖
│   ├── gen_guide_audio.py   ← 一鍵用 Edge TTS 合成台灣童聲解說 MP3
│   └── snap_preview.py      ← 本機自動截圖驗收腳本
├── index.html               ← 主網頁入口
├── LICENSE.md               ← 授權說明：可自由使用和修改，請註明出處
└── SKILL.md                 ← 給 AI 助理（Claude / Codex / Antigravity）的製作教學 Skill
```

## 快速上手 3 步驟

### 步驟 1：準備學校資料
1. 找一張貴校的**校園平面圖／防災地圖**，並開啟 Google 地圖衛星檢視確認各棟相對方位。
2. 拍 10～15 張校園實景照（大門、教學大樓外觀、操場、特色地標）。
3. 準備最新學年度的**處室與年級教室配置表**。

### 步驟 2：交給 AI（搭配 `SKILL.md`）或手動修改 `config/`
- **用 AI 協助**：將本資料夾與 `SKILL.md` 交給 Claude Code、Codex 或 Antigravity，附上貴校平面圖與實景照，說「幫我用 campus-3d-map 製作 ○○國小的 3D 校園地圖」即可。
- **換成貴校制服色**：範本附的是中性公仔。改 `config/school.js` 裡 `look` 的色碼，再執行 `python tools/render_mascots.py`，3D 公仔和頭像會一起換色。
- **手動修改**：依序編輯 `config/school.js`、`config/buildings.js`、`config/offices.js`。

### 步驟 3：合成童聲配音、本機預覽與上線
```powershell
# 1. 一鍵合成貴校專屬台灣童聲解說 MP3（需先 pip install -U edge-tts brotli）
python tools/gen_guide_audio.py --school "○○國小" --boy "吉祥物A" --girl "吉祥物B"

# 2. 本機截圖確認畫面無誤
python tools/snap_preview.py --out preview.png

# 3. 推上 GitHub 並開啟 GitHub Pages 即可分享給全校師生！
```

## 授權

可自由使用和修改，請註明出處：「改作自宜蘭縣羅東國小 3D 校園導覽範本」。詳見 [LICENSE.md](LICENSE.md)。
