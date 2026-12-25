(() => {
  const canvas = document.getElementById('cyber-game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('game-overlay');
  const overlayTitle = document.getElementById('game-overlay-title');
  const overlaySub = document.getElementById('game-overlay-sub');
  const startBtn = document.getElementById('game-start-btn');
  const muteBtn = document.getElementById('game-mute-btn');
  const scoreEl = document.getElementById('game-score');
  const waveEl = document.getElementById('game-wave');
  const shieldEl = document.getElementById('game-shield');
  const lbStrip = document.getElementById('game-leaderboard');
  const playerInput = document.getElementById('game-player-name');

  let muted = false;
  let audioCtx = null;
  function beep(freq, dur = 0.07, type = 'triangle', gain = 0.06) {
    if (muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch {}
  }

  muteBtn?.addEventListener('click', () => {
    muted = !muted;
    muteBtn.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
  });

  function renderLeaderboard(scores) {
    if (!lbStrip) return;
    lbStrip.innerHTML = '<span style="font-size:0.74rem;color:var(--text-2);font-family:var(--font-mono)">TOP SCORES:</span>';
    (scores || []).slice(0, 5).forEach((s, i) => {
      const chip = document.createElement('span');
      chip.className = 'lb-chip';
      chip.textContent = `#${i + 1} ${s.player_name} · ${s.score}`;
      lbStrip.appendChild(chip);
    });
  }
  renderLeaderboard(window.INITIAL_LEADERBOARD || []);

  const W = 720, H = 450;
  canvas.width = W;
  canvas.height = H;

  const state = {
    running: false,
    score: 0,
    wave: 1,
    shields: 3,
    overdrive: 0,
    ship: { x: W / 2, y: H - 56, w: 32, h: 32, vx: 0, vy: 0 },
    bullets: [],
    enemies: [],
    powerups: [],
    particles: [],
    keys: {},
    fireTick: 0,
    spawnTick: 0,
  };

  function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = Math.random() * 3.4 + 1;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 1,
        color,
      });
    }
  }

  function resetGame() {
    state.running = true;
    state.score = 0;
    state.wave = 1;
    state.shields = 3;
    state.overdrive = 0;
    state.ship = { x: W / 2, y: H - 56, w: 32, h: 32, vx: 0, vy: 0 };
    state.bullets = [];
    state.enemies = [];
    state.powerups = [];
    state.particles = [];
    state.fireTick = 0;
    state.spawnTick = 0;
    overlay.classList.add('hidden');
    syncHud();
    beep(540, 0.1);
  }

  function syncHud() {
    if (scoreEl) scoreEl.textContent = state.score;
    if (waveEl) waveEl.textContent = state.wave;
    if (shieldEl) shieldEl.textContent = '♥'.repeat(Math.max(0, state.shields)) || '0';
  }

  async function endGame() {
    state.running = false;
    beep(150, 0.35, 'sawtooth', 0.08);
    overlayTitle.textContent = `CORE BREACHED · SCORE ${state.score}`;
    overlaySub.textContent = `Reached Wave ${state.wave}. Score saved to Salim's Django Leaderboard!`;
    startBtn.textContent = 'PLAY AGAIN';
    overlay.classList.remove('hidden');

    const name = (playerInput?.value || 'GUEST').trim() || 'GUEST';
    try {
      const res = await fetch('/api/leaderboard/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': window.getCookie('csrftoken'),
        },
        body: JSON.stringify({ player_name: name, score: state.score, wave: state.wave }),
      });
      if (res.ok) {
        const data = await res.json();
        renderLeaderboard(data.scores || []);
      }
    } catch {}
  }

  // Controls: keyboard + pointer + mobile pad
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) && state.running) {
      if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
      }
    }
    state.keys[e.key.toLowerCase()] = true;
  });
  window.addEventListener('keyup', (e) => {
    state.keys[e.key.toLowerCase()] = false;
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!state.running || e.buttons === 0 && e.pointerType === 'mouse') return;
    const rect = canvas.getBoundingClientRect();
    state.ship.x = ((e.clientX - rect.left) / rect.width) * W;
    state.ship.y = ((e.clientY - rect.top) / rect.height) * H;
  });

  document.querySelectorAll('[data-pad]').forEach((btn) => {
    const dir = btn.dataset.pad;
    const set = (v) => { state.keys[dir] = v; };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); set(true); });
    btn.addEventListener('pointerup', () => set(false));
    btn.addEventListener('pointerleave', () => set(false));
  });

  startBtn?.addEventListener('click', resetGame);

  const THREATS = [
    { label: 'DDoS', color: '#f43f5e', r: 17, hp: 1, speed: 2.0 },
    { label: 'XSS', color: '#f59e0b', r: 15, hp: 1, speed: 2.5 },
    { label: 'SQLi', color: '#a855f7', r: 22, hp: 2, speed: 1.55 },
  ];

  function loop() {
    ctx.fillStyle = '#02050c';
    ctx.fillRect(0, 0, W, H);

    // Subtle radar rings
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let r = 80; r <= 320; r += 80) {
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (state.running) {
      const spd = 5.4;
      if (state.keys['arrowleft'] || state.keys['a'] || state.keys['left']) state.ship.x -= spd;
      if (state.keys['arrowright'] || state.keys['d'] || state.keys['right']) state.ship.x += spd;
      if (state.keys['arrowup'] || state.keys['w'] || state.keys['up']) state.ship.y -= spd;
      if (state.keys['arrowdown'] || state.keys['s'] || state.keys['down']) state.ship.y += spd;

      state.ship.x = Math.max(24, Math.min(W - 24, state.ship.x));
      state.ship.y = Math.max(40, Math.min(H - 26, state.ship.y));

      if (state.overdrive > 0) state.overdrive--;

      state.fireTick++;
      const fireRate = state.overdrive > 0 ? 6 : 11;
      if (state.fireTick >= fireRate) {
        state.fireTick = 0;
        if (state.overdrive > 0) {
          state.bullets.push({ x: state.ship.x - 10, y: state.ship.y - 16, vy: -9 });
          state.bullets.push({ x: state.ship.x + 10, y: state.ship.y - 16, vy: -9 });
        } else {
          state.bullets.push({ x: state.ship.x, y: state.ship.y - 18, vy: -8.5 });
        }
        beep(720, 0.03, 'sine', 0.025);
      }

      state.spawnTick++;
      const spawnInterval = Math.max(16, 44 - state.wave * 3);
      if (state.spawnTick >= spawnInterval) {
        state.spawnTick = 0;
        const t = THREATS[Math.floor(Math.random() * THREATS.length)];
        state.enemies.push({
          x: 28 + Math.random() * (W - 56),
          y: -24,
          r: t.r,
          hp: t.hp + Math.floor(state.wave / 4),
          vy: t.speed + state.wave * 0.18,
          color: t.color,
          label: t.label,
        });
        if (Math.random() < 0.11) {
          state.powerups.push({
            x: 36 + Math.random() * (W - 72),
            y: -20,
            vy: 2.1,
            type: Math.random() < 0.55 ? 'MQTT' : 'AES',
          });
        }
      }

      // Bullets
      state.bullets = state.bullets.filter((b) => {
        b.y += b.vy;
        ctx.fillStyle = '#00f0ff';
        ctx.fillRect(b.x - 2, b.y - 8, 4, 13);
        return b.y > -20;
      });

      // Powerups
      state.powerups = state.powerups.filter((p) => {
        p.y += p.vy;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 13, 0, Math.PI * 2);
        ctx.fillStyle = p.type === 'AES' ? 'rgba(16,185,129,0.25)' : 'rgba(0,240,255,0.25)';
        ctx.fill();
        ctx.strokeStyle = p.type === 'AES' ? '#10b981' : '#00f0ff';
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.type, p.x, p.y + 3);

        if (Math.hypot(p.x - state.ship.x, p.y - state.ship.y) < 28) {
          if (p.type === 'AES') state.shields = Math.min(5, state.shields + 1);
          else state.overdrive = 260;
          state.score += 75;
          beep(920, 0.1, 'sine', 0.06);
          syncHud();
          return false;
        }
        return p.y < H + 20;
      });

      // Enemies
      for (let ei = state.enemies.length - 1; ei >= 0; ei--) {
        const en = state.enemies[ei];
        en.y += en.vy;

        ctx.beginPath();
        ctx.arc(en.x, en.y, en.r, 0, Math.PI * 2);
        ctx.fillStyle = `${en.color}33`;
        ctx.fill();
        ctx.strokeStyle = en.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(en.label, en.x, en.y + 3);

        // Hit by bullet
        let destroyed = false;
        for (let bi = state.bullets.length - 1; bi >= 0; bi--) {
          const b = state.bullets[bi];
          if (Math.hypot(b.x - en.x, b.y - en.y) < en.r + 5) {
            state.bullets.splice(bi, 1);
            en.hp--;
            if (en.hp <= 0) {
              spawnParticles(en.x, en.y, en.color, 14);
              state.enemies.splice(ei, 1);
              state.score += 50 * state.wave;
              const nextWave = Math.floor(state.score / 650) + 1;
              if (nextWave > state.wave) state.wave = nextWave;
              syncHud();
              beep(320, 0.06, 'square', 0.04);
              destroyed = true;
              break;
            }
          }
        }
        if (destroyed) continue;

        // Collision with ship or bottom breach
        if (Math.hypot(en.x - state.ship.x, en.y - state.ship.y) < en.r + 14 || en.y > H + 12) {
          spawnParticles(en.x, Math.min(H - 12, en.y), '#ef4444', 18);
          state.enemies.splice(ei, 1);
          state.shields--;
          syncHud();
          beep(180, 0.14, 'sawtooth', 0.06);
          if (state.shields <= 0) {
            endGame();
            break;
          }
        }
      }

      // Draw Ship (AEGIS-01)
      ctx.save();
      ctx.translate(state.ship.x, state.ship.y);
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(16, 14);
      ctx.lineTo(0, 7);
      ctx.lineTo(-16, 14);
      ctx.closePath();
      ctx.fillStyle = state.overdrive > 0 ? '#10b981' : '#00f0ff';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    state.particles = state.particles.filter((pt) => {
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= 0.03;
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x, pt.y, 3, 3);
      ctx.globalAlpha = 1;
      return pt.life > 0;
    });

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
