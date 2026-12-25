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
   INTERACTIVE PHOTO PORTRAIT: cursor-following eyes, natural blinks, soft 3D tilt
   ============================================================================ */
function initInteractivePortraits() {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('[data-interactive-portrait]').forEach((stage) => {
    let blinkTimer = 0;
    let blinkEndTimer = 0;
    let disposed = false;

    const resetPose = () => {
      stage.style.setProperty('--eye-x', '0px');
      stage.style.setProperty('--eye-y', '0px');
      stage.style.setProperty('--portrait-tilt-x', '0deg');
      stage.style.setProperty('--portrait-tilt-y', '0deg');
    };

    const scheduleBlink = () => {
      window.clearTimeout(blinkTimer);
      if (disposed || document.hidden || prefersReducedMotion) return;
      blinkTimer = window.setTimeout(() => blink(), 2700 + Math.random() * 2500);
    };

    const blink = () => {
      if (disposed || stage.classList.contains('is-blinking')) return;
      stage.classList.add('is-blinking');
      window.clearTimeout(blinkEndTimer);
      blinkEndTimer = window.setTimeout(() => stage.classList.remove('is-blinking'), 125);
      scheduleBlink();
    };

    stage.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
      const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      const eyeRange = prefersReducedMotion ? 1.5 : 3.2;
      stage.style.setProperty('--eye-x', `${(x * eyeRange).toFixed(1)}px`);
      stage.style.setProperty('--eye-y', `${(y * eyeRange * 0.55).toFixed(1)}px`);
      stage.style.setProperty('--portrait-tilt-x', `${prefersReducedMotion ? 0 : (-y * 3.1).toFixed(2)}deg`);
      stage.style.setProperty('--portrait-tilt-y', `${prefersReducedMotion ? 0 : (x * 4.2).toFixed(2)}deg`);
    });

    stage.addEventListener('pointerleave', resetPose);
    stage.addEventListener('focus', () => scheduleBlink());
    stage.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        blink();
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) window.clearTimeout(blinkTimer);
      else scheduleBlink();
    });

    scheduleBlink();
    stage.addEventListener('DOMNodeRemoved', () => {
      disposed = true;
      window.clearTimeout(blinkTimer);
      window.clearTimeout(blinkEndTimer);
    }, { once: true });
  });
}

initInteractivePortraits();

