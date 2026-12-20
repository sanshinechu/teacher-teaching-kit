// 通用 3D 校園互動使用說明視窗（從 config/guide.js 讀取各校專屬文案與角色設定）
import { SCHOOL_CONFIG } from '../config/school.js?v=2';
import { buildGuideData } from '../config/guide.js?v=2';

const STORAGE_KEY = `campus_3d_guide_hide_${SCHOOL_CONFIG.name}`;

function injectStyles() {
  if (document.getElementById('guide-dialog-styles')) return;
  const style = document.createElement('style');
  style.id = 'guide-dialog-styles';
  style.textContent = `
    #guide-dialog {
      max-width: 680px; width: min(94vw, 680px); padding: 0; border-radius: 18px;
      overflow: hidden; border: 1px solid rgba(45, 106, 79, 0.16);
      box-shadow: 0 22px 55px rgba(15, 35, 25, 0.28);
    }
    #guide-dialog::backdrop { background: rgba(15, 30, 22, 0.45); backdrop-filter: blur(3px); }
    .guide-shell { display: flex; flex-direction: column; background: #fff; color: #1f2937; }
    .guide-top {
      display: flex; align-items: center; justify-content: space-between;
      padding: 14px 18px; background: linear-gradient(135deg, #2d6a4f, #40916c); color: #fff;
    }
    .guide-top h2 { margin: 0; font-size: 17px; font-weight: 800; }
    .guide-top-actions { display: flex; align-items: center; gap: 8px; }
    .guide-tts-btn {
      display: inline-flex; align-items: center; gap: 5px;
      border: 1px solid rgba(255,255,255,0.45); background: rgba(255,255,255,0.16);
      color: #fff; padding: 5px 11px; border-radius: 999px; font-size: 12.5px; font-weight: 700; cursor: pointer;
    }
    .guide-tts-btn.speaking { background: #f4a261; border-color: #f4a261; color: #1f2937; }
    .guide-top .close-btn { background: rgba(255,255,255,0.18); color: #fff; border: none; }
    .guide-mascot-bar {
      display: flex; align-items: center; gap: 14px; padding: 14px 18px;
      background: var(--guide-bg, #eef6f2); border-bottom: 1px solid rgba(0,0,0,0.06);
    }
    .guide-avatar-wrap { flex-shrink: 0; display: flex; flex-direction: column; align-items: center; gap: 5px; }
    .guide-avatar {
      width: 64px; height: 64px; border-radius: 50%; object-fit: cover; object-position: top;
      border: 3px solid var(--guide-accent, #2d6a4f); background: #fff;
    }
    .guide-switch-char {
      border: 1px solid var(--guide-accent, #2d6a4f); background: #fff; color: var(--guide-accent, #2d6a4f);
      font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; cursor: pointer;
    }
    .guide-bubble {
      flex: 1; background: #fff; border: 1.5px solid var(--guide-accent, #2d6a4f);
      border-radius: 14px; padding: 10px 14px; font-size: 14px; line-height: 1.55;
    }
    .guide-speaker { font-size: 12px; font-weight: 800; color: var(--guide-accent, #2d6a4f); margin-bottom: 3px; }
    .guide-body { padding: 16px 20px 12px; min-height: 235px; max-height: 50vh; overflow-y: auto; }
    .guide-badge { display: inline-block; font-size: 11.5px; font-weight: 700; color: #2d6a4f; background: #e6f4ec; padding: 3px 10px; border-radius: 999px; margin-bottom: 6px; }
    .guide-step-title { margin: 0 0 10px; font-size: 18px; font-weight: 800; color: #1b4332; }
    .guide-lead { margin: 0 0 10px; font-size: 14.5px; line-height: 1.6; }
    .guide-list { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 8px; font-size: 14.5px; line-height: 1.6; }
    .guide-sub { font-size: 13px; color: #6b7280; }
    .guide-note { margin: 12px 0 0; padding: 10px 12px; background: #f8faf9; border-left: 3px solid #2d6a4f; border-radius: 6px; font-size: 13.5px; line-height: 1.6; }
    .guide-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    .guide-table th, .guide-table td { border: 1px solid #e5e7eb; padding: 7px 9px; text-align: left; }
    .guide-table th { background: #eef6f2; color: #1b4332; font-weight: 800; }
    .guide-body code { background: #eef2f5; padding: 1px 6px; border-radius: 4px; font-size: 12.5px; font-weight: 700; color: #1b4332; }
    .guide-stations { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
    .guide-stations span { background: #f1f5f3; border: 1px solid #d8e5de; color: #1b4332; font-size: 12.5px; font-weight: 700; padding: 4px 9px; border-radius: 999px; }
    .guide-footer { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding: 12px 18px 14px; background: #f9fafb; border-top: 1px solid #e5e7eb; }
    .guide-hide-label { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: #4b5563; cursor: pointer; }
    .guide-nav { display: flex; align-items: center; gap: 8px; margin-left: auto; }
    .guide-dots { display: flex; align-items: center; gap: 5px; margin-right: 6px; }
    .guide-dot { width: 8px; height: 8px; border-radius: 50%; border: none; padding: 0; background: #cbd5e1; cursor: pointer; }
    .guide-dot.active { width: 20px; border-radius: 999px; background: #2d6a4f; }
    .guide-btn { border: 1px solid #d1d5db; background: #fff; color: #1f2937; padding: 7px 14px; border-radius: 999px; font-size: 13.5px; font-weight: 700; cursor: pointer; }
    .guide-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .guide-btn.primary { background: #2d6a4f; border-color: #2d6a4f; color: #fff; }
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
    this.data = buildGuideData();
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
          <h2>${SCHOOL_CONFIG.name} 3D 校園導覽使用說明</h2>
          <div class="guide-top-actions">
            <button type="button" class="guide-tts-btn" id="guide-tts-btn">🔊 聽我唸</button>
            <button type="button" class="close-btn" id="guide-close-x" title="關閉">✕</button>
          </div>
        </div>
        <div class="guide-mascot-bar" id="guide-mascot-bar">
          <div class="guide-avatar-wrap">
            <img class="guide-avatar" id="guide-avatar" alt="解說主角頭像">
            <button type="button" class="guide-switch-char" id="guide-switch-char"></button>
          </div>
          <div class="guide-bubble">
            <div class="guide-speaker" id="guide-speaker"></div>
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
    this.data.pages.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button'; dot.className = 'guide-dot';
      dot.addEventListener('click', () => { this.stopSpeech(); this.pageIndex = idx; this.render(); });
      dotsWrap.appendChild(dot);
    });
  }

  bindEvents() {
    document.getElementById('guide-btn')?.addEventListener('click', () => this.open(0));
    this.dialog.querySelector('#guide-close-x')?.addEventListener('click', () => this.close());
    this.dialog.addEventListener('close', () => this.stopSpeech());
    this.dialog.addEventListener('click', e => { if (e.target === this.dialog) this.close(); });
    this.dialog.querySelector('#guide-prev')?.addEventListener('click', () => {
      if (this.pageIndex > 0) { this.stopSpeech(); this.pageIndex--; this.render(); }
    });
    this.dialog.querySelector('#guide-next')?.addEventListener('click', () => {
      this.stopSpeech();
      if (this.pageIndex < this.data.pages.length - 1) { this.pageIndex++; this.render(); }
      else this.close();
    });
    this.dialog.querySelector('#guide-switch-char')?.addEventListener('click', () => {
      this.stopSpeech();
      document.getElementById('switch-mascot-btn')?.click();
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
    try { return localStorage.getItem(STORAGE_KEY) === '1'; } catch (_) { return false; }
  }

  maybeAutoOpen() {
    if (!this.dialog || this.isAutoHidden()) return;
    setTimeout(() => { if (!this.dialog.open) this.open(0); }, 650);
  }

  open(startPage = 0) {
    if (!this.dialog) return;
    this.pageIndex = startPage;
    this.render();
    if (!this.dialog.open) this.dialog.showModal();
  }

  close() { this.stopSpeech(); if (this.dialog?.open) this.dialog.close(); }

  render() {
    const key = this.getCurrentMascot();
    const meta = this.data.mascots[key];
    const page = this.data.pages[this.pageIndex];
    const bar = this.dialog.querySelector('#guide-mascot-bar');
    bar.style.setProperty('--guide-accent', meta.color);
    bar.style.setProperty('--guide-bg', meta.bg);
    this.dialog.querySelector('#guide-avatar').src = meta.avatar;
    this.dialog.querySelector('#guide-switch-char').textContent = meta.switchLabel;
    this.dialog.querySelector('#guide-speaker').textContent = `${meta.name}說：`;
    this.dialog.querySelector('#guide-greeting').textContent = meta.greetings[this.pageIndex];
    this.dialog.querySelector('#guide-badge').textContent = `${page.badge} · 第 ${this.pageIndex + 1} / ${this.data.pages.length} 頁`;
    this.dialog.querySelector('#guide-step-title').textContent = page.title;
    this.dialog.querySelector('#guide-step-content').innerHTML = page.bodyHtml;
    this.dialog.querySelectorAll('.guide-dot').forEach((d, i) => d.classList.toggle('active', i === this.pageIndex));
    this.dialog.querySelector('#guide-prev').disabled = this.pageIndex === 0;
    this.dialog.querySelector('#guide-next').textContent = this.pageIndex === this.data.pages.length - 1 ? '開始探索！' : '下一頁';
  }

  setSpeakingUI(active) {
    this.isSpeaking = active;
    const btn = this.dialog?.querySelector('#guide-tts-btn');
    if (btn) { btn.textContent = active ? '⏹ 停止唸' : '🔊 聽我唸'; btn.classList.toggle('speaking', active); }
  }

  speakCurrentPage() {
    this.stopSpeech();
    const key = this.getCurrentMascot();
    const audio = new Audio(`assets/audio/guide/${key}_${this.pageIndex + 1}.mp3`);
    this.audio = audio;
    audio.onplay = () => this.setSpeakingUI(true);
    audio.onended = () => { if (this.audio === audio) { this.audio = null; this.setSpeakingUI(false); } };
    audio.onerror = () => { if (this.audio === audio) this.audio = null; this.speakFallback(); };
    audio.play().catch(() => { if (this.audio === audio) this.audio = null; this.speakFallback(); });
  }

  speakFallback() {
    if (!('speechSynthesis' in window)) { this.setSpeakingUI(false); return; }
    const key = this.getCurrentMascot();
    const meta = this.data.mascots[key];
    const page = this.data.pages[this.pageIndex];
    const u = new SpeechSynthesisUtterance(`${meta.greetings[this.pageIndex]} ${page.speech}`);
    u.lang = 'zh-TW'; u.rate = 1.05; u.pitch = key === 'rose' ? 1.38 : 1.3;
    u.onstart = () => this.setSpeakingUI(true);
    u.onend = u.onerror = () => this.setSpeakingUI(false);
    window.speechSynthesis.speak(u);
  }

  stopSpeech() {
    if (this.audio) { this.audio.pause(); this.audio.currentTime = 0; this.audio = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    this.setSpeakingUI(false);
  }
}
