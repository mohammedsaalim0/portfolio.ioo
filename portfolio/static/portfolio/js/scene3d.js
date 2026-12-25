/* ==========================================================================
   PAPER CRAFT LAYERED 3D ROTATING PHOTO PORTRAIT
   - Uses actual portrait photograph + extracted real eyes + natural blinking
   - Multi-plane CSS 3D preserve-3d depth + drag-to-rotate + cursor eye-tracking
   ========================================================================== */

/* ==========================================================================
   PROCEDURAL TACTILE PAPER GRAIN CANVASES
   ========================================================================== */
function initPaperFields() {
  document.querySelectorAll('.paper-field-canvas').forEach((c) => {
    const parent = c.parentElement;
    if (!parent) return;
    const isDark = parent.classList.contains('inv');
    const w = 320;
    const h = 320;
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    const imgData = ctx.createImageData(w, h);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const grain = (Math.random() - 0.5) * 26;
      const base = isDark ? 18 : 238;
      data[i] = Math.max(0, Math.min(255, base + grain));
      data[i + 1] = Math.max(0, Math.min(255, base - (isDark ? 0 : 4) + grain));
      data[i + 2] = Math.max(0, Math.min(255, base - (isDark ? 0 : 12) + grain));
      data[i + 3] = isDark ? 24 : 30;
    }
    ctx.putImageData(imgData, 0, 0);
  });
}

initPaperFields();
/* ============================================================================
   BLINK-ONLY HERO PORTRAIT
   ============================================================================ */
function initBlinkPortraits() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-blink-portrait]').forEach((portrait) => {
    let nextBlink = 0;
    let blinkEnd = 0;
    let disposed = false;

    const scheduleBlink = () => {
      window.clearTimeout(nextBlink);
      if (disposed || document.hidden || prefersReducedMotion) return;
      nextBlink = window.setTimeout(blink, 3200 + Math.random() * 2500);
    };

    const blink = () => {
      if (disposed || portrait.classList.contains('is-blinking')) return;
      portrait.classList.add('is-blinking');
      window.clearTimeout(blinkEnd);
      blinkEnd = window.setTimeout(() => portrait.classList.remove('is-blinking'), 125);
      scheduleBlink();
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearTimeout(nextBlink);
      else scheduleBlink();
    });

    scheduleBlink();
    portrait.addEventListener('DOMNodeRemoved', () => {
      disposed = true;
      window.clearTimeout(nextBlink);
      window.clearTimeout(blinkEnd);
    }, { once: true });
  });
}

initBlinkPortraits();