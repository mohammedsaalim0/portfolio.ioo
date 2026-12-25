(() => {
  const canvas = document.getElementById('snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const isMobile = window.innerWidth < 768;
  const BIN_SIZE = 5;
  const MAX_DRIFT = isMobile ? 22 : 34;
  const FLAKE_COUNT = isMobile ? 52 : 95;

  let w = 0;
  let h = 0;
  let bins = [];
  let flakes = [];

  function initGrid() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const numBins = Math.ceil(w / BIN_SIZE) + 3;
    const prev = bins;
    bins = new Array(numBins).fill(0);
    for (let i = 0; i < numBins; i++) {
      if (i < prev.length && prev[i] > 0) {
        bins[i] = prev[i];
      } else {
        // Seed a subtle, natural uneven base snow layer so bottom gathering is visible immediately
        const wave = Math.sin(i * 0.11) * 1.8 + Math.cos(i * 0.27) * 1.1;
        bins[i] = Math.max(2.5, 4.5 + wave);
      }
    }
  }

  function makeFlake(randomY = false) {
    // 3 depth layers of fine, tiny realistic snowflakes
    const layer = Math.random();
    const r = layer < 0.55 ? 0.65 + Math.random() * 0.45 : layer < 0.88 ? 1.0 + Math.random() * 0.45 : 1.35 + Math.random() * 0.5;
    const vy = layer < 0.55 ? 0.1 + Math.random() * 0.1 : layer < 0.88 ? 0.16 + Math.random() * 0.12 : 0.22 + Math.random() * 0.12;
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -8 - Math.random() * 45,
      r,
      vy,
      vx: (Math.random() - 0.5) * 0.1,
      phase: Math.random() * Math.PI * 2,
      sway: 0.08 + Math.random() * 0.18,
      alpha: layer < 0.55 ? 0.3 + Math.random() * 0.22 : 0.5 + Math.random() * 0.35,
    };
  }

  function initFlakes() {
    flakes = [];
    for (let i = 0; i < FLAKE_COUNT; i++) {
      flakes.push(makeFlake(true));
    }
  }

  function depositSnow(x, radius) {
    const idx = Math.max(2, Math.min(bins.length - 3, Math.floor(x / BIN_SIZE)));
    const amount = radius * 0.95;
    const spread = [0.25, 0.65, 1.0, 0.65, 0.25];
    for (let k = -2; k <= 2; k++) {
      bins[idx + k] = Math.min(MAX_DRIFT, bins[idx + k] + amount * spread[k + 2]);
    }
  }

  function settleBins() {
    // Gentle local settling only when steep, preserving pillowy mounds
    for (let i = 1; i < bins.length - 1; i++) {
      const avg = (bins[i - 1] + bins[i] * 6 + bins[i + 1]) / 8;
      bins[i] += (avg - bins[i]) * 0.04;
    }
  }

  function drawSnowbank() {
    if (bins.length < 3) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h - bins[0]);

    for (let i = 0; i < bins.length - 1; i++) {
      const x1 = i * BIN_SIZE;
      const y1 = h - bins[i];
      const x2 = (i + 1) * BIN_SIZE;
      const y2 = h - bins[i + 1];
      const cx = (x1 + x2) * 0.5;
      const cy = (y1 + y2) * 0.5;
      ctx.quadraticCurveTo(x1, y1, cx, cy);
    }

    ctx.lineTo(w, h - bins[bins.length - 1]);
    ctx.lineTo(w, h);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, h - MAX_DRIFT, 0, h);
    grad.addColorStop(0, 'rgba(248, 250, 252, 0.9)');
    grad.addColorStop(0.55, 'rgba(226, 232, 240, 0.72)');
    grad.addColorStop(1, 'rgba(203, 213, 225, 0.58)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Soft top frost rim
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  initGrid();
  initFlakes();
  window.addEventListener('resize', initGrid);

  let tick = 0;
  function frame() {
    if (!document.hidden) {
      tick += 0.012;
      ctx.clearRect(0, 0, w, h);

      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(tick * 0.9 + f.phase) * f.sway;
        if (f.x < -8) f.x = w + 8;
        if (f.x > w + 8) f.x = -8;

        const binIdx = Math.max(0, Math.min(bins.length - 1, Math.floor(f.x / BIN_SIZE)));
        const floorY = h - (bins[binIdx] || 0);

        if (f.y >= floorY) {
          depositSnow(f.x, f.r);
          Object.assign(f, makeFlake(false));
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(244, 248, 255, ${f.alpha})`;
          ctx.fill();
        }
      }

      settleBins();
      drawSnowbank();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
