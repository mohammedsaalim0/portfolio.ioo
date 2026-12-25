/* ==========================================================================
   NATURAL BLINK TIMING FOR THE STATIC HERO PORTRAIT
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
      blinkEnd = window.setTimeout(() => portrait.classList.remove('is-blinking'), 230);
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

/* ============================================================================
   HERO PORTRAIT CODE → RUN → BUILD CELEBRATION
   ============================================================================ */
function initPortraitCodeSequences() {
  const lines = [
    '// JavaScript + Python + SQL',
    'const stack = ["JS", "Python"];',
    'const query = "SELECT * FROM builds";',
    'async function runBuild() {',
    '  await ship("saalim.xyz");',
    '}',
    '# engineering student: READY'
  ];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  document.querySelectorAll('[data-portrait-sequence]').forEach((column) => {
    const output = column.querySelector('[data-code-output]');
    const run = column.querySelector('.hero-code-run');
    const rain = column.querySelector('.hero-code-rain');
    if (!output || !run || !rain) return;

    if (reducedMotion) {
      output.textContent = lines.join('\n');
      column.classList.add('is-sequence-complete');
      return;
    }

    let stopped = false;
    column.addEventListener('DOMNodeRemoved', () => { stopped = true; }, { once: true });

    const makeRain = () => {
      const tokens = ['JS', 'PY', 'SQL', '0101', '{}', '</>', 'RUN', 'SHIP', '&&', '1010'];
      const drops = document.createDocumentFragment();
      for (let i = 0; i < 34; i += 1) {
        const drop = document.createElement('span');
        drop.className = 'hero-code-drop';
        drop.textContent = tokens[Math.floor(Math.random() * tokens.length)];
        drop.style.left = `${Math.random() * 92 + 3}%`;
        drop.style.setProperty('--drop-time', `${0.72 + Math.random() * 0.72}s`);
        drop.style.setProperty('--drop-delay', `${Math.random() * 0.42}s`);
        drop.style.setProperty('--drop-distance', `${145 + Math.random() * 185}px`);
        drops.appendChild(drop);
      }
      rain.replaceChildren(drops);
    };

    const play = async () => {
      while (!stopped && column.isConnected) {
        if (document.hidden) {
          await wait(500);
          continue;
        }

        column.classList.remove('is-code-ready', 'is-code-running', 'is-sequence-complete');
        rain.replaceChildren();
        run.hidden = true;
        run.classList.remove('is-pressed');
        run.textContent = 'RUN';
        output.textContent = '';

        for (const line of lines) {
          for (const char of line) {
            if (stopped) return;
            output.textContent += char;
            await wait(19);
          }
          output.textContent += '\n';
          await wait(95);
        }

        run.hidden = false;
        column.classList.add('is-code-ready');
        await wait(850);
        column.classList.add('is-code-running');
        run.classList.add('is-pressed');
        run.textContent = 'RUNNING';
        await wait(420);
        run.classList.remove('is-pressed');
        run.textContent = 'DONE';
        makeRain();
        await wait(1500);
        rain.replaceChildren();
        column.classList.remove('is-code-ready', 'is-code-running');
        column.classList.add('is-sequence-complete');
        await wait(4300);
      }
    };

    play();
  });
}

initPortraitCodeSequences();
