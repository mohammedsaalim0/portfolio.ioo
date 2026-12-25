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
      if (!width || !height) { resolve(); return; }
      const darkTheme = document.body.dataset.theme === 'dark';
      const palettes = darkTheme
        ? [
            { text: '#181818', card: 'rgba(255,255,255,.9)' },
            { text: '#fffaf0', card: 'rgba(18,18,19,.88)' },
            { text: '#171717', card: 'rgba(250,125,11,.94)' }
          ]
        : [
            { text: '#fffaf0', card: 'rgba(18,18,19,.88)' },
            { text: '#181818', card: 'rgba(255,255,255,.9)' },
            { text: '#171717', card: 'rgba(250,125,11,.94)' }
          ];
      const labels = ['JS', 'PY', 'SQL', '01', '{}', '</>', 'RUN', '&&', '1010'];
      const drops = Array.from({ length: 38 }, (_, index) => {
        const token = document.createElement('span');
        token.className = 'hero-physics-token';
        token.textContent = labels[Math.floor(Math.random() * labels.length)];
        token.style.color = palettes[index % palettes.length].text;
        token.style.background = palettes[index % palettes.length].card;
        rain.appendChild(token);
        return {
          element: token,
          x: width * (.055 + Math.random() * .89),
          y: -24 - Math.random() * height * .2,
          vx: (Math.random() - .5) * 1.2,
          vy: .7 + Math.random() * 1.6,
          angle: (Math.random() - .5) * .28,
          spin: (Math.random() - .5) * .025,
          bounce: 0,
          passedHead: false
        };
      });
      const scale = window.innerWidth <= 760 ? 1.02 : 1.12;
      const imageHeight = Math.min(height, width / (771 / 1024)) * scale;
      const imageTop = height - imageHeight;
      const headTop = imageTop + imageHeight * .078;
      const headRadiusX = width * .235 * scale;
      const headRadiusY = imageHeight * .2;
      const headSurface = (x) => {
        const distance = (x - width * .5) / headRadiusX;
        if (Math.abs(distance) >= 1) return null;
        return headTop + headRadiusY * (1 - Math.sqrt(1 - distance * distance));
      };
      const started = performance.now();
      const duration = 2300;

      const step = (now) => {
        for (const drop of drops) {
          const previousY = drop.y;
          drop.vy = Math.min(7.2, drop.vy + .34);
          drop.vx *= .998;
          drop.x += drop.vx;
          drop.y += drop.vy;
          drop.angle += drop.spin;

          const surface = headSurface(drop.x);
          if (!drop.passedHead && drop.vy > 0 && surface !== null && previousY < surface - 9 && drop.y >= surface - 9) {
            drop.y = surface - 9;
            if (drop.bounce === 0) {
              drop.vy = -drop.vy * .34;
              drop.vx += (drop.x < width * .5 ? -1 : 1) * (.35 + Math.random() * .55);
              drop.spin *= -1;
              drop.bounce = 1;
            } else {
              drop.vy = Math.max(1.8, drop.vy * .32);
              drop.passedHead = true;
            }
          }
          if (drop.x < 2 || drop.x > width - 2) drop.vx *= -1;
          drop.element.style.transform = `translate3d(${drop.x}px, ${drop.y}px, 0) rotate(${drop.angle}rad)`;
        }
        if (now - started < duration) window.requestAnimationFrame(step);
        else { rain.replaceChildren(); resolve(); }
      };
      window.requestAnimationFrame(step);
    });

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

/* ============================================================================
   SCATTER THE HERO NAME AS THE PAGE SCROLLS
   ============================================================================ */
function initScrollScatterTitle() {
  const title = document.querySelector('[data-scroll-scatter]');
  if (!title) return;
  const name = title.textContent.trim();
  const letters = [];
  title.replaceChildren();
  let letterIndex = 0;
  name.split(' ').forEach((word, wordIndex) => {
    const wordElement = document.createElement('span');
    wordElement.className = 'hero-title-word';
    wordElement.setAttribute('aria-hidden', 'true');
    [...word].forEach((character) => {
      const letter = document.createElement('span');
      letter.className = 'hero-title-letter';
      letter.textContent = character;
      letter.dataset.letterIndex = String(letterIndex);
      wordElement.appendChild(letter);
      letters.push({ letter, index: letterIndex });
      letterIndex += 1;
    });
    title.appendChild(wordElement);
    if (wordIndex < name.split(' ').length - 1) title.appendChild(document.createTextNode(' '));
  });

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let frame = 0;
  const updateScatter = () => {
    frame = 0;
    const scatterStart = 90;
    const scatterEnd = Math.max(scatterStart + 1, window.innerHeight * .58);
    const raw = Math.min(1, Math.max(0, (window.scrollY - scatterStart) / (scatterEnd - scatterStart)));
    const progress = raw * raw * (3 - 2 * raw);
    const midpoint = (letters.length - 1) / 2;
    letters.forEach(({ letter, index }) => {
      const seed = ((index * 9301 + 49297) % 233280) / 233280;
      const side = (index - midpoint) / Math.max(1, midpoint);
      const x = (side * 72 + (seed - .5) * 160) * progress;
      const y = ((seed - .5) * 210 + (side < 0 ? -24 : 24)) * progress;
      const rotation = ((seed - .5) * 150 + side * 30) * progress;
      letter.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg) scale(${1 - progress * .16})`;
      letter.style.opacity = String(1 - progress * .88);
    });
    title.classList.toggle('is-scattered', progress > .04);
  };
  const onScroll = () => {
    if (!frame) frame = window.requestAnimationFrame(updateScatter);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScatter();
}

initScrollScatterTitle();
