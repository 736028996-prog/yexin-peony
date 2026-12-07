/* 背景音乐：默认关闭，点按钮才播放；选过「开」的访客在下次打开、第一次点击/滚动时自动开始。
   曲目：Dreamy Piano Soft Sound Ambient Background — WinkingFoxMusic（Pixabay Content License，免费可商用，无需署名）。
   66 秒循环段，96 kbps，约 774 KB，只在第一次点开时才下载。 */
(() => {
  'use strict';
  const KEY = 'yexinai-music';
  const SRC = '/assets/audio/dreamy-piano-loop.mp3';
  const VOLUME = 0.32;
  const FADE_MS = 700;
  let audio = null;
  let fadeTimer = null;
  let wanted = false;
  try { wanted = localStorage.getItem(KEY) === 'on'; } catch (e) {}

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'bgm-toggle';
  button.setAttribute('aria-pressed', 'false');
  const style = document.createElement('style');
  style.textContent = `
    .bgm-toggle{position:fixed;left:24px;bottom:24px;z-index:60;font:inherit;font-size:10px;letter-spacing:.14em;
      color:var(--muted,#89857d);background:rgba(245,243,238,.72);backdrop-filter:blur(6px);
      border:1px solid var(--line,#d8d3ca);border-radius:99px;padding:9px 15px;cursor:pointer;
      transition:color .2s,border-color .2s,opacity .2s}
    .bgm-toggle:hover{color:var(--ink,#48453f);border-color:#bcb5a8}
    .bgm-toggle[data-on="true"]{color:var(--ink,#48453f);border-color:#bcb5a8}
    .bgm-toggle span{display:inline-block;width:14px;letter-spacing:0;font-size:11px}
    @media(max-width:850px){.bgm-toggle{left:16px;bottom:16px;padding:8px 13px}}
    @media print{.bgm-toggle{display:none}}
  `;
  const label = () => {
    const on = button.dataset.on === 'true';
    button.setAttribute('aria-pressed', String(on));
    button.innerHTML = '<span aria-hidden="true">♪</span>' + (on ? '背景音乐 · 开' : '背景音乐 · 关');
    button.title = on ? '关闭背景音乐' : '播放背景音乐（约 0.8 MB，柔和钢琴）';
    button.setAttribute('aria-label', button.title);
  };
  const ensureAudio = () => {
    if (audio) return audio;
    audio = new Audio();
    audio.src = SRC;
    audio.loop = true;
    audio.preload = 'none';
    audio.volume = 0;
    // 浏览器切到后台时暂停，回来后接着放，免得占用资源。
    document.addEventListener('visibilitychange', () => {
      if (!audio) return;
      if (document.hidden) { audio.pause(); fadeTimer && clearInterval(fadeTimer); }
      else if (button.dataset.on === 'true') { audio.play().then(fadeTo(VOLUME), () => {}); }
    });
    return audio;
  };
  const fadeTo = target => {
    const el = ensureAudio();
    clearInterval(fadeTimer);
    const step = (target - el.volume) / (FADE_MS / 40);
    if (!step) return () => {};
    fadeTimer = setInterval(() => {
      const next = el.volume + step;
      if ((step > 0 && next >= target) || (step < 0 && next <= target)) {
        el.volume = Math.max(0, Math.min(1, target));
        clearInterval(fadeTimer);
      } else {
        el.volume = Math.max(0, Math.min(1, next));
      }
    }, 40);
  };
  const start = (remember = true) => {
    const el = ensureAudio();
    button.dataset.on = 'true';
    label();
    if (remember) { try { localStorage.setItem(KEY, 'on'); } catch (e) {} }
    el.play().then(() => fadeTo(VOLUME), error => {
      // 被自动播放策略拦住时静默退回关闭状态，不弹提示。
      button.dataset.on = 'false';
      label();
      if (error && error.name === 'NotAllowedError') return;
    });
  };
  const stop = () => {
    button.dataset.on = 'false';
    label();
    try { localStorage.setItem(KEY, 'off'); } catch (e) {}
    if (!audio) return;
    fadeTo(0);
    setTimeout(() => { if (button.dataset.on === 'false' && audio) audio.pause(); }, FADE_MS + 120);
  };

  button.addEventListener('click', event => {
    event.stopPropagation();
    if (button.dataset.on === 'true') stop(); else start();
  });

  const mount = () => {
    if (!style.isConnected) (document.head || document.documentElement).append(style);
    if (!button.isConnected) document.body.append(button);
  };
  button.dataset.on = 'false';
  label();
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  // 上次选过开：先直接试播；被浏览器的自动播放策略拦住时，等第一次点击/滚动再开始。
  if (wanted) {
    button.dataset.on = 'true'; label();
    const kick = () => {
      window.removeEventListener('pointerdown', kick, true);
      window.removeEventListener('keydown', kick, true);
      window.removeEventListener('touchstart', kick, true);
      window.removeEventListener('wheel', kick, true);
      if (button.dataset.on === 'true') start(false);
    };
    const arm = () => {
      window.addEventListener('pointerdown', kick, true);
      window.addEventListener('keydown', kick, true);
      window.addEventListener('touchstart', kick, true);
      window.addEventListener('wheel', kick, { capture: true, passive: true });
    };
    const el = ensureAudio();
    el.play().then(() => fadeTo(VOLUME), () => arm());
  }
})();
