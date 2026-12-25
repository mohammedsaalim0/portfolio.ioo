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
    '// JavaScript : index.js',
    'const stack = ["JS", "Python", "SQL"];',
    'async function runBuild() {',
    '  await publish("saalim.xyz");',
    '}',
    '// Runtime',
    'const result = await fetch("/projects");',
    'if (result.ok) console.log("ready");',
    '// Python : app.py',
    'def engineer(name):',
    '  return {"name": name, "ready": True}',
    'for task in build_tasks:',
    '  print(task.status)',
    '# Django app is online',
    '-- SQL : projects.sql',
    'SELECT name, status FROM projects;',
    'WHERE status = "shipped";',
    'SELECT COUNT(*) FROM deployments;',
    '-- records synced successfully',
    '// JavaScript',
    'document.title = "Saalim";',
    '// Python',
    'portfolio.run()',
    '-- BUILD COMPLETE'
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

    const runPhysicsRain = () => new Promise((resolve) => {
      const rect = column.querySelector('.hero-portrait').getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      rain.width = Math.round(width * dpr);
      rain.height = Math.round(height * dpr);
      const ctx = rain.getContext('2d');
      if (!ctx || !width || !height) { resolve(); return; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const darkTheme = document.body.dataset.theme === 'dark';
      const palettes = darkTheme
        ? [
            { text: '#181818', card: 'rgba(255,255,255,.88)' },
            { text: '#fffaf0', card: 'rgba(18,18,19,.84)' },
            { text: '#171717', card: 'rgba(250,125,11,.92)' }
          ]
        : [
            { text: '#fffaf0', card: 'rgba(18,18,19,.86)' },
            { text: '#181818', card: 'rgba(255,255,255,.88)' },
            { text: '#171717', card: 'rgba(250,125,11,.92)' }
          ];
      const tokens = ['JS', 'PY', 'SQL', '01', '{}', '</>', 'RUN', '&&', '1010'];
      const drops = Array.from({ length: 38 }, (_, index) => ({
        label: tokens[Math.floor(Math.random() * tokens.length)],
        x: width * (.055 + Math.random() * .89),
        y: -24 - Math.random() * height * .2,
        vx: (Math.random() - .5) * 1.2,
        vy: .7 + Math.random() * 1.6,
        angle: (Math.random() - .5) * .28,
        spin: (Math.random() - .5) * .025,
        bounce: 0,
        passedHead: false,
        palette: palettes[index % palettes.length]
      }));
      const headSurface = (x) => {
        const radiusX = width * .235;
        const distance = (x - width * .5) / radiusX;
        if (Math.abs(distance) >= 1) return null;
        return height * .11 + height * .2 * (1 - Math.sqrt(1 - distance * distance));
      };
      const started = performance.now();
      const duration = 2100;

      const drawFrame = (now) => {
        ctx.clearRect(0, 0, width, height);
        for (const drop of drops) {
          const previousY = drop.y;
          drop.vy = Math.min(7.5, drop.vy + .22);
          drop.vx *= .997;
          drop.x += drop.vx;
          drop.y += drop.vy;
          drop.angle += drop.spin;

          const surface = headSurface(drop.x);
          if (!drop.passedHead && drop.vy > 0 && surface !== null && previousY < surface - 9 && drop.y >= surface - 9) {
            drop.y = surface - 9;
            if (drop.bounce === 0) {
              drop.vy = -drop.vy * .3;
              drop.vx += (drop.x < width * .5 ? -1 : 1) * (.35 + Math.random() * .5);
              drop.spin *= -1;
              drop.bounce = 1;
            } else {
              drop.vy = Math.max(1.6, drop.vy * .28);
              drop.passedHead = true;
            }
          }
          if (drop.x < 2 || drop.x > width - 2) drop.vx *= -1;

          ctx.save();
          ctx.translate(drop.x, drop.y);
          ctx.rotate(drop.angle);
          ctx.font = '700 11px JetBrains Mono, monospace';
          const textWidth = ctx.measureText(drop.label).width;
          const boxWidth = textWidth + 10;
          const boxHeight = 18;
          ctx.fillStyle = drop.palette.card;
          ctx.beginPath();
          ctx.roundRect(-boxWidth / 2, -boxHeight / 2, boxWidth, boxHeight, 4);
          ctx.fill();
          ctx.fillStyle = drop.palette.text;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(drop.label, 0, .5);
          ctx.restore();
        }
        if (now - started < duration) window.requestAnimationFrame(drawFrame);
        else { ctx.clearRect(0, 0, width, height); resolve(); }
      };
      window.requestAnimationFrame(drawFrame);
    });

    const play = async () => {
      while (!stopped && column.isConnected) {
        if (document.hidden) {
          await wait(500);
          continue;
        }

        column.classList.remove('is-code-ready', 'is-code-running', 'is-sequence-complete');
        rain.getContext('2d')?.clearRect(0, 0, rain.width, rain.height);
        run.hidden = true;
        run.classList.remove('is-pressed');
        run.textContent = 'RUN';
        output.replaceChildren();

        for (const line of lines) {
          const lineElement = document.createElement('span');
          lineElement.className = 'hero-code-line';
          if (line.startsWith('//') || line.startsWith('--')) lineElement.classList.add('is-comment');
          if (line.startsWith('def ') || line.startsWith('  return')) lineElement.classList.add('is-python');
          if (line.startsWith('SELECT ') || line.startsWith('WHERE ')) lineElement.classList.add('is-sql');
          output.appendChild(lineElement);
          for (const char of line) {
            if (stopped) return;
            lineElement.textContent += char;
            await wait(8);
          }
          output.appendChild(document.createTextNode('\n'));
          await wait(38);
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
        await runPhysicsRain();
        column.classList.remove('is-code-ready', 'is-code-running');
        column.classList.add('is-sequence-complete');
        await wait(4300);
      }
    };

    play();
  });
}

initPortraitCodeSequences();
