(() => {
  const mouseEnabled = matchMedia('(any-pointer: fine) and (forced-colors: none)');
  if (!mouseEnabled.matches) return;

  const root = document.documentElement;
  const mark = new Image(28, 28);
  mark.className = 'peony-pointer';
  mark.alt = '';
  mark.setAttribute('aria-hidden', 'true');
  mark.src = '/assets/peony-mark.svg?v=flower-only';

  function hidePointer() {
    root.classList.remove('peony-pointer-active');
  }

  mark.decode().then(() => {
    document.body.append(mark);
    window.addEventListener('pointermove', event => {
      if (!mouseEnabled.matches || event.pointerType !== 'mouse' ||
          document.fullscreenElement || event.target.closest?.('dialog[open], iframe')) {
        hidePointer();
        return;
      }

      mark.style.transform = `translate3d(${event.clientX - 14}px, ${event.clientY - 14}px, 0)`;
      root.classList.add('peony-pointer-active');
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', hidePointer);
    document.addEventListener('visibilitychange', hidePointer);
    document.addEventListener('fullscreenchange', hidePointer);
    mouseEnabled.addEventListener('change', hidePointer);
    window.addEventListener('blur', hidePointer);
  }).catch(() => {});
})();
