// 羅東國小 3D 校園導覽：羅小東／蘿絲互動使用說明（依《羅東國小 3D 校園導覽使用說明》建立）
const STORAGE_KEY = 'lotes_campus_guide_hide_auto';
// 沿用本檔網址的 ?v= 版號，換配音時瀏覽器才不會播到舊快取
const AUDIO_VERSION = new URL(import.meta.url).search;

const MASCOT_META = {
  luodong: {
    name: '羅小東',
    avatar: 'assets/mascot/羅小東.jpg',
    switchLabel: '換蘿絲講解',
    color: '#2d6a4f',
    bg: '#eef6f2',
    greetings: [
      '嗨！我是羅小東！打開這個網頁，你可以像坐直升機一樣看整個羅東國小，跟我一起出發吧！',
      '右上角有三種看法可以切換，選「地面漫遊」就能帶著我或蘿絲在校園裡到處走喔！',
      '想知道哪一棟有哪些教室？直接點建築物，或用左邊的清單搜尋最快啦！',
      '懶得自己找路的話，按下面的「精選校園巡航」，我帶你一次逛完 12 個重點地點！',
      '右邊工具列和最上面一排還有很多好用按鈕，手機平板也能看喔！',
      '這一頁是給老師和同事的課堂使用建議，歡迎在課堂上帶小朋友一起探索羅東國小！'
    ]
  },
  rose: {
    name: '蘿絲',
    avatar: 'assets/mascot/羅絲.jpg',
    switchLabel: '換羅小東講解',
    color: '#c2546e',
    bg: '#fdf0f3',
    greetings: [
      '哈囉！我是蘿絲！歡迎來到羅東國小 3D 校園，讓我一步一步教你怎麼玩吧！',
      '想從高空看地圖，還是跟我一起在校園裡散步？按右上角就能隨時切換視角喔！',
      '點一下任何一棟建築就會亮成金黃色，介紹卡裡寫滿了各樓層的處室和教室喔！',
      '按「精選校園巡航」會每 7 秒自動飛到下一站，坐著就能輕鬆逛完整座校園！',
      '這裡有指北針、切換日夜、全螢幕，還有防災避難地圖，通通都在畫面上喔！',
      '老師們可以在新生認識校園、社會課、防災演練或資訊課搭配這個 3D 校園一起用！'
    ]
  }
};

const PAGES = [
  {
    title: '1. 轉一轉、看全校',
    badge: '學生操作 · 基礎視角',
    bodyHtml: `
      <p class="guide-lead">網頁打開時是「<strong>3D 鳥瞰</strong>」，像坐直升機從天上斜斜往下看整個羅東國小。</p>
      <ul class="guide-list">
        <li><strong>滑鼠左鍵按住拖曳</strong>：轉動校園</li>
        <li><strong>滑鼠滾輪</strong>：放大、縮小</li>
        <li><strong>滑鼠右鍵按住拖曳</strong>：把畫面往旁邊移</li>
        <li><strong>看到迷路了</strong>：按右邊工具列的「<strong>回到校園全景</strong>」，畫面就會回到一開始的樣子</li>
      </ul>
    `,
    speech: '第一招，轉一轉、看全校。網頁打開時是 3D 鳥瞰，像坐直升機從天上斜斜往下看。滑鼠左鍵按住拖曳可以轉動校園，滾輪放大縮小，右鍵按住拖曳把畫面往旁邊移。如果看到迷路了，按右邊工具列的回到校園全景，畫面就會回到一開始的樣子。'
  },
  {
    title: '2. 三種看法，按右上角切換',
    badge: '學生操作 · 視角與走路',
    bodyHtml: `
      <table class="guide-table">
        <thead>
          <tr><th>按鈕</th><th>看到什麼</th><th>怎麼操作</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>3D 鳥瞰</strong></td>
            <td>從天上斜斜看全校</td>
            <td>拖曳轉動、滾輪縮放</td>
          </tr>
          <tr>
            <td><strong>俯視</strong></td>
            <td>從正上方往下看，像一張地圖</td>
            <td>拖曳轉動、滾輪縮放</td>
          </tr>
          <tr>
            <td><strong>地面漫遊</strong></td>
            <td>跟在主角後面，在校園裡走路</td>
            <td>鍵盤 <code>W</code> 往前、<code>S</code> 往後、<code>A</code> 往左、<code>D</code> 往右（方向鍵也可以）；按住滑鼠左右拖曳改變方向；按 <code>Esc</code> 回到鳥瞰</td>
          </tr>
        </tbody>
      </table>
      <p class="guide-note">走路時會被牆擋住，但可以穿過<strong>涵育樓、迎曦樓和百齡樓</strong>一樓的川堂，走到石階（包含科學館石階）也會自己爬上去。想換主角，按右上角的頭像，就能在<strong>羅小東</strong>和<strong>蘿絲</strong>之間切換。</p>
    `,
    speech: '第二招，三種看法，按右上角切換。3D 鳥瞰是從天上斜斜看全校；俯視是從正上方往下看，像一張地圖；地面漫遊則是跟在主角後面在校園裡走路，用鍵盤 W A S D 或方向鍵移動，按住滑鼠左右拖曳改變方向，按 Esc 回到鳥瞰。走路時可以穿過涵育樓、迎曦樓和百齡樓一樓的川堂，走到石階也會自己爬上去。按右上角頭像就能切換羅小東和蘿絲。'
  },
  {
    title: '3. 認識每一棟建築',
    badge: '學生操作 · 探索與搜尋',
    bodyHtml: `
      <ul class="guide-list">
        <li><strong>點一下建築</strong>：在「3D 鳥瞰」或「俯視」時點建築，它會亮成金黃色，畫面飛過去，右下角跳出介紹卡。<br><span class="guide-sub">（地面漫遊時點建築沒有反應，要先換回鳥瞰喔！）</span></li>
        <li><strong>關掉介紹卡</strong>：按卡片上的 <strong>X</strong>，或點畫面空白的地方。</li>
        <li><strong>用左邊清單找地點</strong>：在搜尋框打字，例如「<strong>電腦教室</strong>」或「<strong>孔雀門</strong>」，就會找到它在哪一棟。也可以按「教學大樓」、「運動場地」、「特色校門」只看同一類。</li>
      </ul>
    `,
    speech: '第三招，認識每一棟建築。在 3D 鳥瞰或俯視時點一下建築，它會亮成金黃色，畫面飛過去，右下角會跳出介紹卡。要注意地面漫遊時點建築沒有反應，要先換回鳥瞰。按卡片上的叉叉或空白處就能關掉。也可以用左邊清單搜尋電腦教室或孔雀門，或點分類標籤篩選。'
  },
  {
    title: '4. 精選校園巡航（12 站）',
    badge: '學生操作 · 自動導覽',
    bodyHtml: `
      <p class="guide-lead">按畫面下方的「<strong>精選校園巡航（12 站）</strong>」，畫面會每 <strong>7 秒</strong>自動飛到下一站。按上一站、下一站的按鈕可以自己控制，按 <strong>X</strong> 結束。</p>
      <div class="guide-stations">
        <span>1. 清潭路新大門</span><span>2. 涵育樓</span><span>3. 迎曦樓</span>
        <span>4. 風雨操場</span><span>5. 校友館</span><span>6. 百齡樓</span>
        <span>7. 科學館</span><span>8. 體育館（樹人館）</span><span>9. 200M 操場</span>
        <span>10. 圓形司令台與共融遊戲場</span><span>11. 白兔汽車接送區</span><span>12. 孔雀門</span>
      </div>
    `,
    speech: '第四招，精選校園巡航 12 站。按畫面下方的精選校園巡航，畫面會每 7 秒自動飛到下一站，也可以按上一站、下一站自己控制，按叉叉結束。12 站依序是清潭路新大門、涵育樓、迎曦樓、風雨操場、校友館、百齡樓、科學館、體育館樹人館、200 公尺操場、圓形司令台與共融遊戲場、白兔汽車接送區、以及孔雀門。'
  },
  {
    title: '5. 其他好用的按鈕',
    badge: '學生操作 · 小工具',
    bodyHtml: `
      <ul class="guide-list">
        <li><strong>右邊工具列</strong>：指北針（告訴你哪邊是北方）、回到校園全景、自動環繞旋轉、切換日夜、全螢幕</li>
        <li><strong>最上面一排</strong>：使用說明、處室配置、年級教室、2D 平面圖（校園防災避難地圖）、學校官網</li>
        <li><strong>用手機或平板</strong>：左邊清單會先收起來，按「<strong>地點清單</strong>」打開；上面那排按鈕藏在右上角的<strong>三個點</strong>裡</li>
        <li><strong>畫面一直沒出來</strong>：照畫面上的提示，按 <code>Ctrl + F5</code> 強制重新整理</li>
      </ul>
    `,
    speech: '第五招，其他好用的按鈕。右邊工具列有指北針、回到校園全景、自動環繞旋轉、切換日夜和全螢幕。最上面一排有使用說明、處室配置、年級教室、2D 平面圖防災避難地圖和學校官網。用手機或平板時，左邊清單會先收起來，按地點清單打開，上方按鈕藏在右上角三個點裡。畫面一直沒出來就按 Ctrl 加 F5 強制重新整理。'
  },
  {
    title: '6. 給老師與同事的課堂應用',
    badge: '教師與同事參考',
    bodyHtml: `
      <p class="guide-lead">羅東國小 3D 校園導覽是一個用瀏覽器打開就能用的卡通風格 3D 校園，已依實景照片與 GPS 座標重新校正各棟校舍、校門與周邊道路，學生可以在網頁上對照真實校園。</p>
      <ul class="guide-list">
        <li><strong>課堂上可以這樣用</strong>：新生或轉學生認識校園、社會課介紹學校與社區、防災演練前看避難地圖、資訊課練習鍵盤與滑鼠操作。</li>
        <li><strong>行動裝置提醒</strong>：地面漫遊要用鍵盤走路，手機和平板只能看、點建築和跑巡航，沒辦法走動。</li>
        <li><strong>嵌入網站提醒</strong>：如果網頁嵌在其他網站裡，按全螢幕可能會改成另開一個分頁。</li>
      </ul>
    `,
    speech: '最後一頁是給同事的介紹。羅東國小 3D 校園導覽已依實景照片與 GPS 座標校正各棟校舍、校門和周邊道路。課堂上可以用於新生或轉學生認識校園、社會課介紹學校與社區、防災演練前看避難地圖、以及資訊課練習鍵盤與滑鼠操作。使用前留意：手機和平板無法用鍵盤漫遊走路，嵌入其他網站時按全螢幕可能會改為另開分頁。'
  }
];

function injectStyles() {
  if (document.getElementById('guide-dialog-styles')) return;
  const style = document.createElement('style');
  style.id = 'guide-dialog-styles';
  style.textContent = `
    #guide-dialog {
      max-width: 680px;
      width: min(94vw, 680px);
      padding: 0;
      border-radius: 18px;
      overflow: hidden;
      border: 1px solid rgba(45, 106, 79, 0.16);
      box-shadow: 0 22px 55px rgba(15, 35, 25, 0.28);
    }
    #guide-dialog::backdrop {
      background: rgba(15, 30, 22, 0.45);
      backdrop-filter: blur(3px);
    }
    .guide-shell {
      display: flex;
      flex-direction: column;
      background: #ffffff;
      color: #1f2937;
    }
    .guide-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 14px 18px;
      background: linear-gradient(135deg, #2d6a4f, #40916c);
      color: #fff;
    }
    .guide-top-title {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .guide-top h2 {
      margin: 0;
      font-size: 17px;
      font-weight: 800;
      letter-spacing: 0.02em;
    }
    .guide-top-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .guide-tts-btn {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      border: 1px solid rgba(255, 255, 255, 0.45);
      background: rgba(255, 255, 255, 0.16);
      color: #fff;
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s;
    }
    .guide-tts-btn:hover { background: rgba(255, 255, 255, 0.28); }
    .guide-tts-btn.speaking { background: #f4a261; border-color: #f4a261; color: #1f2937; }
    .guide-top .close-btn {
      background: rgba(255, 255, 255, 0.18);
      color: #fff;
      border: none;
    }
    .guide-top .close-btn:hover { background: rgba(255, 255, 255, 0.3); }

    .guide-mascot-bar {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 18px;
      background: var(--guide-bg, #eef6f2);
      border-bottom: 1px solid rgba(0, 0, 0, 0.06);
    }
    .guide-avatar-wrap {
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
    }
    .guide-avatar {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      object-fit: cover;
      object-position: top;
      border: 3px solid var(--guide-accent, #2d6a4f);
      background: #fff;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
    }
    .guide-switch-char {
      border: 1px solid var(--guide-accent, #2d6a4f);
      background: #fff;
      color: var(--guide-accent, #2d6a4f);
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 999px;
      cursor: pointer;
      white-space: nowrap;
    }
    .guide-switch-char:hover {
      background: var(--guide-accent, #2d6a4f);
      color: #fff;
    }
    .guide-bubble {
      position: relative;
      flex: 1;
      background: #fff;
      border: 1.5px solid var(--guide-accent, #2d6a4f);
      border-radius: 14px;
      padding: 10px 14px;
      font-size: 14px;
      line-height: 1.55;
      color: #1f2937;
      box-shadow: 0 3px 10px rgba(0, 0, 0, 0.04);
    }
    .guide-speaker {
      display: inline-block;
      font-size: 12px;
      font-weight: 800;
      color: var(--guide-accent, #2d6a4f);
      margin-bottom: 3px;
    }

    .guide-body {
      padding: 16px 20px 12px;
      min-height: 235px;
      max-height: 50vh;
      overflow-y: auto;
    }
    .guide-badge {
      display: inline-block;
      font-size: 11.5px;
      font-weight: 700;
      color: #2d6a4f;
      background: #e6f4ec;
      padding: 3px 10px;
      border-radius: 999px;
      margin-bottom: 6px;
    }
    .guide-step-title {
      margin: 0 0 10px;
      font-size: 18px;
      font-weight: 800;
      color: #1b4332;
    }
    .guide-lead {
      margin: 0 0 10px;
      font-size: 14.5px;
      line-height: 1.6;
    }
    .guide-list {
      margin: 0;
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 14.5px;
      line-height: 1.6;
    }
    .guide-sub {
      font-size: 13px;
      color: #6b7280;
    }
    .guide-note {
      margin: 12px 0 0;
      padding: 10px 12px;
      background: #f8faf9;
      border-left: 3px solid #2d6a4f;
      border-radius: 6px;
      font-size: 13.5px;
      line-height: 1.6;
    }
    .guide-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
      margin-top: 4px;
    }
    .guide-table th, .guide-table td {
      border: 1px solid #e5e7eb;
      padding: 7px 9px;
      text-align: left;
      vertical-align: top;
      line-height: 1.5;
    }
    .guide-table th {
      background: #eef6f2;
      color: #1b4332;
      font-weight: 800;
      white-space: nowrap;
    }
    .guide-body code {
      background: #eef2f5;
      padding: 1px 6px;
      border-radius: 4px;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 12.5px;
      font-weight: 700;
      color: #1b4332;
    }
    .guide-stations {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 10px;
    }
    .guide-stations span {
      background: #f1f5f3;
      border: 1px solid #d8e5de;
      color: #1b4332;
      font-size: 12.5px;
      font-weight: 700;
      padding: 4px 9px;
      border-radius: 999px;
    }

    .guide-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      padding: 12px 18px 14px;
      background: #f9fafb;
      border-top: 1px solid #e5e7eb;
    }
    .guide-hide-label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #4b5563;
      cursor: pointer;
      user-select: none;
    }
    .guide-nav {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-left: auto;
    }
    .guide-dots {
      display: flex;
      align-items: center;
      gap: 5px;
      margin-right: 6px;
    }
    .guide-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      border: none;
      padding: 0;
      background: #cbd5e1;
      cursor: pointer;
      transition: all 0.15s;
    }
    .guide-dot.active {
      width: 20px;
      border-radius: 999px;
      background: #2d6a4f;
    }
    .guide-btn {
      border: 1px solid #d1d5db;
      background: #fff;
      color: #1f2937;
      padding: 7px 14px;
      border-radius: 999px;
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s;
    }
    .guide-btn:hover:not(:disabled) { background: #f3f4f6; }
    .guide-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .guide-btn.primary {
      background: #2d6a4f;
      border-color: #2d6a4f;
      color: #fff;
    }
    .guide-btn.primary:hover { background: #1b4332; }

    @media (max-width: 560px) {
      .guide-mascot-bar { flex-direction: column; align-items: flex-start; gap: 10px; }
      .guide-avatar-wrap { flex-direction: row; }
      .guide-avatar { width: 48px; height: 48px; }
      .guide-footer { flex-direction: column; align-items: stretch; }
      .guide-nav { justify-content: space-between; margin-left: 0; }
    }
  `;
  document.head.appendChild(style);
}

export class GuideController {
  constructor(app) {
    this.app = app;
    this.dialog = document.getElementById('guide-dialog');
    this.pageIndex = 0;
    this.isSpeaking = false;
    this.audio = null;
    if (!this.dialog) return;
    injectStyles();
    this.buildShell();
    this.bindEvents();
  }

  getCurrentMascot() {
    return this.app?.viewController?.mascot?.type === 'rose' ? 'rose' : 'luodong';
  }

  buildShell() {
    this.dialog.innerHTML = `
      <div class="guide-shell">
        <div class="guide-top">
          <div class="guide-top-title">
            <h2>羅東國小 3D 校園導覽使用說明</h2>
          </div>
          <div class="guide-top-actions">
            <button type="button" class="guide-tts-btn" id="guide-tts-btn">🔊 聽我唸</button>
            <button type="button" class="close-btn" id="guide-close-x" title="關閉">✕</button>
          </div>
        </div>
        <div class="guide-mascot-bar" id="guide-mascot-bar">
          <div class="guide-avatar-wrap">
            <img class="guide-avatar" id="guide-avatar" src="assets/mascot/羅小東.jpg" alt="解說主角頭像">
            <button type="button" class="guide-switch-char" id="guide-switch-char">換蘿絲講解</button>
          </div>
          <div class="guide-bubble">
            <div class="guide-speaker" id="guide-speaker">羅小東說：</div>
            <div id="guide-greeting"></div>
          </div>
        </div>
        <div class="guide-body">
          <span class="guide-badge" id="guide-badge"></span>
          <h3 class="guide-step-title" id="guide-step-title"></h3>
          <div id="guide-step-content"></div>
        </div>
        <div class="guide-footer">
          <label class="guide-hide-label">
            <input type="checkbox" id="guide-hide-auto">
            <span>下次不再自動顯示</span>
          </label>
          <div class="guide-nav">
            <div class="guide-dots" id="guide-dots"></div>
            <button type="button" class="guide-btn" id="guide-prev">上一頁</button>
            <button type="button" class="guide-btn primary" id="guide-next">下一頁</button>
          </div>
        </div>
      </div>
    `;

    const dotsWrap = this.dialog.querySelector('#guide-dots');
    PAGES.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'guide-dot';
      dot.title = `第 ${idx + 1} 頁`;
      dot.addEventListener('click', () => {
        this.stopSpeech();
        this.pageIndex = idx;
        this.render();
      });
      dotsWrap.appendChild(dot);
    });
  }

  bindEvents() {
    document.getElementById('guide-btn')?.addEventListener('click', () => this.open(0));
    this.dialog.querySelector('#guide-close-x')?.addEventListener('click', () => this.close());
    this.dialog.addEventListener('close', () => this.stopSpeech());
    this.dialog.addEventListener('click', (e) => {
      if (e.target === this.dialog) this.close();
    });

    this.dialog.querySelector('#guide-prev')?.addEventListener('click', () => {
      if (this.pageIndex > 0) {
        this.stopSpeech();
        this.pageIndex--;
        this.render();
      }
    });

    this.dialog.querySelector('#guide-next')?.addEventListener('click', () => {
      this.stopSpeech();
      if (this.pageIndex < PAGES.length - 1) {
        this.pageIndex++;
        this.render();
      } else {
        this.close();
      }
    });

    this.dialog.querySelector('#guide-switch-char')?.addEventListener('click', () => {
      this.stopSpeech();
      // 同步切換 3D 主角與上方頭像按鈕
      const btn = document.getElementById('switch-mascot-btn');
      if (btn) {
        btn.click();
      } else {
        this.app?.viewController?.toggleMascot?.();
      }
      this.render();
    });

    const hideCheck = this.dialog.querySelector('#guide-hide-auto');
    if (hideCheck) {
      hideCheck.checked = this.isAutoHidden();
      hideCheck.addEventListener('change', () => {
        try {
          if (hideCheck.checked) localStorage.setItem(STORAGE_KEY, '1');
          else localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
      });
    }

    this.dialog.querySelector('#guide-tts-btn')?.addEventListener('click', () => {
      if (this.isSpeaking) this.stopSpeech();
      else this.speakCurrentPage();
    });
  }

  isAutoHidden() {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1';
    } catch (_) {
      return false;
    }
  }

  maybeAutoOpen() {
    if (!this.dialog || this.isAutoHidden()) return;
    setTimeout(() => {
      if (!this.dialog.open) this.open(0);
    }, 650);
  }

  open(startPage = 0) {
    if (!this.dialog) return;
    this.pageIndex = startPage;
    const hideCheck = this.dialog.querySelector('#guide-hide-auto');
    if (hideCheck) hideCheck.checked = this.isAutoHidden();
    this.render();
    if (!this.dialog.open) this.dialog.showModal();
  }

  close() {
    this.stopSpeech();
    if (this.dialog?.open) this.dialog.close();
  }

  render() {
    const key = this.getCurrentMascot();
    const meta = MASCOT_META[key];
    const page = PAGES[this.pageIndex];

    const bar = this.dialog.querySelector('#guide-mascot-bar');
    bar.style.setProperty('--guide-accent', meta.color);
    bar.style.setProperty('--guide-bg', meta.bg);

    this.dialog.querySelector('#guide-avatar').src = meta.avatar;
    this.dialog.querySelector('#guide-switch-char').textContent = meta.switchLabel;
    this.dialog.querySelector('#guide-speaker').textContent = `${meta.name}說：`;
    this.dialog.querySelector('#guide-greeting').textContent = meta.greetings[this.pageIndex];

    this.dialog.querySelector('#guide-badge').textContent = `${page.badge} · 第 ${this.pageIndex + 1} / ${PAGES.length} 頁`;
    this.dialog.querySelector('#guide-step-title').textContent = page.title;
    this.dialog.querySelector('#guide-step-content').innerHTML = page.bodyHtml;

    this.dialog.querySelectorAll('.guide-dot').forEach((d, idx) => {
      d.classList.toggle('active', idx === this.pageIndex);
    });

    const prevBtn = this.dialog.querySelector('#guide-prev');
    const nextBtn = this.dialog.querySelector('#guide-next');
    prevBtn.disabled = this.pageIndex === 0;
    nextBtn.textContent = this.pageIndex === PAGES.length - 1 ? '開始探索！' : '下一頁';
  }

  setSpeakingUI(active) {
    this.isSpeaking = active;
    const ttsBtn = this.dialog?.querySelector('#guide-tts-btn');
    if (ttsBtn) {
      ttsBtn.textContent = active ? '⏹ 停止唸' : '🔊 聽我唸';
      ttsBtn.classList.toggle('speaking', active);
    }
  }

  speakCurrentPage() {
    this.stopSpeech();
    const key = this.getCurrentMascot();
    const src = `assets/audio/guide/${key}_${this.pageIndex + 1}.mp3${AUDIO_VERSION}`;
    const audio = new Audio(src);
    this.audio = audio;
    audio.onplay = () => this.setSpeakingUI(true);
    audio.onended = () => {
      if (this.audio === audio) {
        this.audio = null;
        this.setSpeakingUI(false);
      }
    };
    audio.onerror = () => {
      if (this.audio === audio) this.audio = null;
      this.speakFallback();
    };
    audio.play().catch(() => {
      if (this.audio === audio) this.audio = null;
      this.speakFallback();
    });
  }

  speakFallback() {
    if (!('speechSynthesis' in window)) {
      this.setSpeakingUI(false);
      return;
    }
    const key = this.getCurrentMascot();
    const meta = MASCOT_META[key];
    const page = PAGES[this.pageIndex];
    const utter = new SpeechSynthesisUtterance(`${meta.greetings[this.pageIndex]} ${page.speech}`);
    utter.lang = 'zh-TW';
    utter.rate = 1.05;
    utter.pitch = key === 'rose' ? 1.38 : 1.3;
    utter.onstart = () => this.setSpeakingUI(true);
    utter.onend = utter.onerror = () => this.setSpeakingUI(false);
    window.speechSynthesis.speak(utter);
  }

  stopSpeech() {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    this.setSpeakingUI(false);
  }
}
