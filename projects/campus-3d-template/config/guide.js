// 3D 校園互動使用說明文案（會自動帶入 config/school.js 的校名與吉祥物名字）
import { SCHOOL_CONFIG } from './school.js?v=1';
import { BUILDINGS, TOUR_STATIONS } from './buildings.js?v=1';

export function buildGuideData() {
  const schoolName = SCHOOL_CONFIG.name;
  const boy = SCHOOL_CONFIG.mascots.luodong;
  const girl = SCHOOL_CONFIG.mascots.rose;
  const stationNames = TOUR_STATIONS
    .map(id => BUILDINGS.find(b => b.id === id)?.name)
    .filter(Boolean);

  const mascots = {
    luodong: {
      ...boy,
      switchLabel: `換${girl.name}講解`,
      greetings: [
        `嗨！我是${boy.name}！打開這個網頁，你可以像坐直升機一樣看整個${schoolName}，跟我一起出發吧！`,
        `右上角有三種看法可以切換，選「地面漫遊」就能帶著我或${girl.name}在校園裡到處走喔！`,
        '想知道哪一棟有哪些教室？直接點建築物，或用左邊的清單搜尋最快啦！',
        `懶得自己找路的話，按下面的「精選校園巡航」，我帶你一次逛完 ${stationNames.length} 個重點地點！`,
        '右邊工具列和最上面一排還有很多好用按鈕，手機平板也能看喔！',
        `這一頁是給老師和同事的課堂使用建議，歡迎在課堂上帶小朋友一起探索${schoolName}！`
      ]
    },
    rose: {
      ...girl,
      switchLabel: `換${boy.name}講解`,
      greetings: [
        `哈囉！我是${girl.name}！歡迎來到${schoolName} 3D 校園，讓我一步一步教你怎麼玩吧！`,
        '想從高空看地圖，還是跟我一起在校園裡散步？按右上角就能隨時切換視角喔！',
        '點一下任何一棟建築就會亮成金黃色，介紹卡裡寫滿了各樓層的處室和教室喔！',
        '按「精選校園巡航」會每 7 秒自動飛到下一站，坐著就能輕鬆逛完整座校園！',
        '這裡有指北針、切換日夜、全螢幕，還有處室與教室配置表，通通都在畫面上喔！',
        '老師們可以在新生認識校園、社會課、防災演練或資訊課搭配這個 3D 校園一起用！'
      ]
    }
  };

  const pages = [
    {
      title: '1. 轉一轉、看全校',
      badge: '學生操作 · 基礎視角',
      bodyHtml: `
        <p class="guide-lead">網頁打開時是「<strong>3D 鳥瞰</strong>」，像坐直升機從天上斜斜往下看整個${schoolName}。</p>
        <ul class="guide-list">
          <li><strong>滑鼠左鍵按住拖曳</strong>：轉動校園</li>
          <li><strong>滑鼠滾輪</strong>：放大、縮小</li>
          <li><strong>滑鼠右鍵按住拖曳</strong>：把畫面往旁邊移</li>
          <li><strong>看到迷路了</strong>：按右邊工具列的「<strong>回到校園全景</strong>」，畫面就會回到一開始的樣子</li>
        </ul>
      `,
      speech: `第一招，轉一轉、看全校。網頁打開時是 3D 鳥瞰，像坐直升機從天上斜斜往下看整個${schoolName}。滑鼠左鍵按住拖曳可以轉動校園，滾輪放大縮小，右鍵按住拖曳把畫面往旁邊移。如果看到迷路了，按右邊工具列的回到校園全景，畫面就會回到一開始的樣子。`
    },
    {
      title: '2. 三種看法，按右上角切換',
      badge: '學生操作 · 視角與走路',
      bodyHtml: `
        <table class="guide-table">
          <thead><tr><th>按鈕</th><th>看到什麼</th><th>怎麼操作</th></tr></thead>
          <tbody>
            <tr><td><strong>3D 鳥瞰</strong></td><td>從天上斜斜看全校</td><td>拖曳轉動、滾輪縮放</td></tr>
            <tr><td><strong>俯視</strong></td><td>從正上方往下看，像一張地圖</td><td>拖曳轉動、滾輪縮放</td></tr>
            <tr><td><strong>地面漫遊</strong></td><td>跟在主角後面，在校園裡走路</td><td>鍵盤 <code>W</code> 往前、<code>S</code> 往後、<code>A</code> 往左、<code>D</code> 往右（方向鍵也可以）；按住滑鼠左右拖曳改變方向；按 <code>Esc</code> 回到鳥瞰</td></tr>
          </tbody>
        </table>
        <p class="guide-note">走路時會被牆擋住，但可以穿過一樓川堂，走到石階也會自己爬上去。想換主角，按右上角的頭像，就能在<strong>${boy.name}</strong>和<strong>${girl.name}</strong>之間切換。</p>
      `,
      speech: `第二招，三種看法，按右上角切換。3D 鳥瞰是從天上斜斜看全校。俯視是從正上方往下看，像一張地圖。地面漫遊則是跟在主角後面在校園裡走路，用鍵盤 W A S D 或方向鍵移動，按住滑鼠左右拖曳改變方向，按左上角離開鍵回到鳥瞰。走路時可以穿過一樓川堂，走到石階也會自己爬上去。按右上角頭像就能切換${boy.name}和${girl.name}。`
    },
    {
      title: '3. 認識每一棟建築',
      badge: '學生操作 · 探索與搜尋',
      bodyHtml: `
        <ul class="guide-list">
          <li><strong>點一下建築</strong>：在「3D 鳥瞰」或「俯視」時點建築，它會亮成金黃色，畫面飛過去，右下角跳出介紹卡。<br><span class="guide-sub">（地面漫遊時點建築沒有反應，要先換回鳥瞰喔！）</span></li>
          <li><strong>關掉介紹卡</strong>：按卡片上的 <strong>X</strong>，或點畫面空白的地方。</li>
          <li><strong>用左邊清單找地點</strong>：在搜尋框打字，就能找到教室或處室在哪一棟；也可以按分類標籤只看同一類。</li>
        </ul>
      `,
      speech: '第三招，認識每一棟建築。在 3D 鳥瞰或俯視時點一下建築，它會亮成金黃色，畫面飛過去，右下角會跳出介紹卡。要注意地面漫遊時點建築沒有反應，要先換回鳥瞰。按卡片上的叉叉或空白處就能關掉。也可以用左邊清單搜尋地點或按分類篩選。'
    },
    {
      title: `4. 精選校園巡航（${stationNames.length} 站）`,
      badge: '學生操作 · 自動導覽',
      bodyHtml: `
        <p class="guide-lead">按畫面下方的「<strong>精選校園巡航</strong>」，畫面會每 <strong>7 秒</strong>自動飛到下一站。按上一站、下一站的按鈕可以自己控制，按 <strong>X</strong> 結束。</p>
        <div class="guide-stations">
          ${stationNames.map((n, i) => `<span>${i + 1}. ${n}</span>`).join('')}
        </div>
      `,
      speech: `第四招，精選校園巡航共 ${stationNames.length} 站。按畫面下方的精選校園巡航，畫面會每 7 秒自動飛到下一站，也可以按上一站、下一站自己控制，按叉叉結束。依序是${stationNames.join('、')}。`
    },
    {
      title: '5. 其他好用的按鈕',
      badge: '學生操作 · 小工具',
      bodyHtml: `
        <ul class="guide-list">
          <li><strong>右邊工具列</strong>：指北針（告訴你哪邊是北方）、回到校園全景、自動環繞旋轉、切換日夜、全螢幕</li>
          <li><strong>最上面一排</strong>：使用說明、處室配置、年級教室、學校官網</li>
          <li><strong>用手機或平板</strong>：左邊清單會先收起來，按「<strong>地點清單</strong>」打開；上面那排按鈕藏在右上角的<strong>三個點</strong>裡</li>
          <li><strong>畫面一直沒出來</strong>：按 <code>Ctrl + F5</code> 強制重新整理</li>
        </ul>
      `,
      speech: '第五招，其他好用的按鈕。右邊工具列有指北針、回到校園全景、自動環繞旋轉、切換日夜和全螢幕。最上面一排有使用說明、處室配置、年級教室和學校官網。用手機或平板時，左邊清單會先收起來，按地點清單打開，上方按鈕藏在右上角三個點裡。畫面一直沒出來就按 Control 加 F5 強制重新整理。'
    },
    {
      title: '6. 給老師與同事的課堂應用',
      badge: '教師與同事參考',
      bodyHtml: `
        <p class="guide-lead">${schoolName} 3D 校園導覽是一個用瀏覽器打開就能用的卡通風格 3D 校園，學生可以在網頁上對照真實校園。</p>
        <ul class="guide-list">
          <li><strong>課堂上可以這樣用</strong>：新生或轉學生認識校園、社會課介紹學校與社區、防災演練前認識避難路線、資訊課練習鍵盤與滑鼠操作。</li>
          <li><strong>行動裝置提醒</strong>：地面漫遊要用鍵盤走路，手機和平板只能看、點建築和跑巡航，沒辦法走動。</li>
          <li><strong>嵌入網站提醒</strong>：如果網頁嵌在其他網站裡，按全螢幕可能會改成另開一個分頁。</li>
        </ul>
      `,
      speech: `最後一頁是給同事的介紹。${schoolName} 3D 校園導覽用瀏覽器打開就能使用，適合新生認識校園、社會課介紹學校與社區、防災演練與資訊課滑鼠鍵盤練習。使用前留意，手機和平板無法用鍵盤漫遊走路，嵌入其他網站時按全螢幕可能會改為另開分頁。`
    }
  ];

  return { mascots, pages };
}
