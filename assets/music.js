/* Dreamy Piano Soft Sound Ambient Background — WinkingFoxMusic (Pixabay Content License). */
(() => {
  'use strict';

  const preferenceKey = 'yexinai-music-v2';
  const positionKey = 'yexinai-music-position';
  const source = '/assets/audio/dreamy-piano-loop.mp3';
  let wanted = false;
  let audio, attempt;
  let awaitingInteraction = false;
  let savedTime = 0;
  // 默认开启：新键没有存过设置就算开着（旧版存下的“关”不再沿用），
  // 浏览器拦自动播放时，第一次点击或按键就出声。
  function readPreference() {
    try {
      const stored = localStorage.getItem(preferenceKey);
      return stored ? stored === 'on' : true;
    } catch { return true; }
  }
  try {
    wanted = readPreference();
    savedTime = Number(sessionStorage.getItem(positionKey)) || 0;
  } catch {}

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'bgm-toggle';
  const style = document.createElement('style');
  style.textContent = `
    .bgm-toggle{position:fixed;left:24px;bottom:24px;z-index:60;font:500 11px/1.4 system-ui,sans-serif;letter-spacing:.08em;
      color:#49433e;background:rgba(245,243,238,.88);backdrop-filter:blur(6px);
      border:1px solid #d8d3ca;border-radius:99px;padding:9px 15px;cursor:pointer}
    .bgm-toggle:hover,.bgm-toggle[aria-pressed="true"]{border-color:#a89b8a}
    .bgm-toggle.needs-tap{border-color:#a89b8a;box-shadow:0 0 0 0 rgba(168,155,138,.55);animation:bgm-tap 2.2s ease-out infinite}
    @keyframes bgm-tap{0%{box-shadow:0 0 0 0 rgba(168,155,138,.5)}70%{box-shadow:0 0 0 9px rgba(168,155,138,0)}100%{box-shadow:0 0 0 0 rgba(168,155,138,0)}}
    @media(prefers-reduced-motion:reduce){.bgm-toggle.needs-tap{animation:none}}
    .bgm-toggle span{display:inline-block;width:14px}
    @media(max-width:850px){.bgm-toggle{left:16px;bottom:16px;padding:8px 13px}}
    @media print{.bgm-toggle{display:none}}
  `;

  function render() {
    const playing = !!audio && !audio.paused;
    const label = playing ? '背景音乐 · 开' : awaitingInteraction ? '继续播放音乐' : wanted ? '继续播放音乐' : '背景音乐 · 关';
    button.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', playing ? '关闭背景音乐' : '播放背景音乐');
    button.classList.toggle('needs-tap', !playing && awaitingInteraction);
    button.innerHTML = '<span aria-hidden="true">♪</span>' + label;
  }

  function savePosition() {
    if (!audio?.readyState) return;
    savedTime = audio.currentTime;
    try { sessionStorage.setItem(positionKey, String(savedTime)); } catch {}
  }

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio(source);
    audio.loop = true;
    audio.volume = .32;
    audio.addEventListener('loadedmetadata', () => {
      if (savedTime && Number.isFinite(audio.duration)) audio.currentTime = savedTime % audio.duration;
    }, { once: true });
    audio.addEventListener('pause', render);
    audio.addEventListener('playing', render);
    return audio;
  }

  function play() {
    if (!wanted || document.hidden) return;
    const el = ensureAudio();
    if (attempt || !el.paused) return;
    awaitingInteraction = false;
    attempt = el.play().catch(() => {
      awaitingInteraction = wanted;
    }).finally(() => {
      attempt = null;
      render();
    });
  }

  function changePreference(enabled) {
    wanted = enabled;
    try { localStorage.setItem(preferenceKey, enabled ? 'on' : 'off'); } catch {}
    if (enabled) play();
    else {
      awaitingInteraction = false;
      savePosition();
      audio?.pause();
    }
    render();
  }

  button.addEventListener('click', () => changePreference(!(audio && !audio.paused)));
  for (const type of ['pointerdown', 'keydown', 'touchend', 'click']) {
    window.addEventListener(type, event => {
      if (awaitingInteraction && !button.contains(event.target)) play();
    }, { capture: true });
  }

  function pauseForNavigation() {
    savePosition();
    audio?.pause();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseForNavigation();
    else play();
  });
  window.addEventListener('pagehide', pauseForNavigation);
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try {
      wanted = readPreference();
      savedTime = Number(sessionStorage.getItem(positionKey)) || 0;
    } catch {}
    if (audio?.readyState && Number.isFinite(audio.duration)) audio.currentTime = savedTime % audio.duration;
    render();
    play();
  });

  document.head.append(style);
  document.body.append(button);
  render();
  // 首屏视频优先用带宽：等它能播了再开始放音乐，最多等 6 秒。
  (function startMusic(){
    const film = document.getElementById('film');
    if (!film || film.readyState >= 2) { play(); return; }
    let started = false;
    const go = () => { if (started) return; started = true; play(); };
    film.addEventListener('loadeddata', go, { once: true });
    film.addEventListener('error', go, { once: true });
    setTimeout(go, 6000);
  })();
})();
