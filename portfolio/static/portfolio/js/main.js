(() => {
  const data = window.PORTFOLIO_DATA || {};

  window.getCookie = function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return '';
  };

  /* ------------------------------------------------------------------
     1. Two-second editorial intro, skippable by click or key
     ------------------------------------------------------------------ */
  const bootEl = document.getElementById('boot-splash');
  const bootPct = document.getElementById('boot-pct');
  const bootFill = document.getElementById('boot-fill');
  if (bootEl) {
    const started = performance.now();
    let finished = false;
    let raf = 0;
    const finishBoot = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      bootEl.classList.add('done');
      document.body.classList.remove('booting');
    };
    const tick = (now) => {
      if (finished) return;
      const pct = Math.min(100, Math.round(((now - started) / 2000) * 100));
      if (bootPct) bootPct.textContent = `${String(pct).padStart(3, '0')}%`;
      if (bootFill) bootFill.style.width = `${pct}%`;
      if (pct >= 100) finishBoot();
      else raf = requestAnimationFrame(tick);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) finishBoot();
    else raf = requestAnimationFrame(tick);
    bootEl.addEventListener('click', finishBoot);
    window.addEventListener('keydown', finishBoot, { once: true });
  }

  /* ------------------------------------------------------------------
     2. Custom Targeting Reticle Cursor & Live IST Clock
     ------------------------------------------------------------------ */
  const reticle = document.getElementById('c-reticle');
  const reticleLabel = document.getElementById('c-reticle-label');
  if (reticle && window.matchMedia('(pointer: fine)').matches) {
    document.body.classList.add('custom-cursor-ready');
    window.addEventListener('pointermove', (e) => {
      reticle.style.left = `${e.clientX}px`;
      reticle.style.top = `${e.clientY}px`;
      const target = e.target.closest('[data-cursor], a, button');
      reticle.classList.toggle('active', Boolean(target));
      const label = target?.dataset?.cursor || '';
      if (label && reticleLabel) {
        reticleLabel.textContent = label;
        reticle.classList.add('has-label');
      } else {
        reticle.classList.remove('has-label');
      }
    }, { passive: true });
  }

  const clockEl = document.getElementById('nav-clock');
  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    const ist = now.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    clockEl.textContent = `TUMAKURU ${ist} IST`;
  }
  updateClock();
  setInterval(updateClock, 20000);

  /* ------------------------------------------------------------------
     3. Black-Hole Swirling Theme Transition (LIGHT // PAPER <-> DARK)
     ------------------------------------------------------------------ */
  const themeBtn = document.getElementById('theme-toggle-btn');
  const themeLabel = document.getElementById('theme-label');
  const bhCanvas = document.getElementById('blackhole-canvas');

  function applyTheme(next) {
    document.body.setAttribute('data-theme', next);
    if (themeLabel) themeLabel.textContent = next === 'dark' ? 'DARK // CHARCOAL' : 'LIGHT // PAPER';
    window.syncBustThemeRim?.(next);
    localStorage.setItem('salim_zine_theme', next);
  }
  const savedTheme = localStorage.getItem('salim_zine_theme');
  if (savedTheme === 'dark' || savedTheme === 'light') applyTheme(savedTheme);

  const mainWrap = document.getElementById('top');
  // 220 swirling Keplerian spiral-galaxy stars & filaments dragged into the Black Hole
  const galaxyStars = Array.from({ length: 220 }, (_, i) => {
    const arm = i % 4;
    const t = (i / 220);
    return {
      armAngle: (arm * Math.PI) / 2 + t * 5.4 + ((i * 37) % 100) * 0.006,
      dist: 0.08 + t * 1.12,
      speed: 2.2 + (1 - t) * 4.5,
      size: 1.0 + (i % 4) * 0.75,
      kind: i % 5 === 0 ? 'white' : (i % 2 === 0 ? 'orange' : 'amber'),
    };
  });

  window.triggerBlackHoleTheme = function triggerBlackHoleTheme() {
    const cur = document.body.getAttribute('data-theme') || 'light';
    const next = cur === 'light' ? 'dark' : 'light';
    if (!bhCanvas) { applyTheme(next); return; }

    bhCanvas.width = window.innerWidth;
    bhCanvas.height = window.innerHeight;
    bhCanvas.style.display = 'block';
    const ctx = bhCanvas.getContext('2d');

    const rect = themeBtn?.getBoundingClientRect();
    const ox = rect ? rect.left + rect.width / 2 : bhCanvas.width * 0.72;
    const oy = rect ? rect.top + rect.height / 2 : 36;
    const start = performance.now();
    const dur = 1280;
    let swapped = false;

    function frame(now) {
      const p = Math.min(1, (now - start) / dur);
      const w = bhCanvas.width;
      const h = bhCanvas.height;
      const maxR = Math.hypot(w, h);
      ctx.clearRect(0, 0, w, h);

      // Drag the entire webpage spirally into the Black-Hole singularity -> shockwave release!
      if (mainWrap) {
        mainWrap.style.transformOrigin = `${ox}px ${oy}px`;
        if (p < 0.56) {
          const pull = p / 0.56;
          const easeIn = pull * pull * (2.4 - 1.4 * pull);
          const sc = 1 - easeIn * 0.72;
          const rot = -easeIn * 16;
          const skX = easeIn * 8;
          mainWrap.style.transform = `perspective(900px) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(2)}deg) skewX(${skX.toFixed(2)}deg)`;
          mainWrap.style.filter = `brightness(${(1 - easeIn * 0.65).toFixed(2)}) blur(${(easeIn * 3).toFixed(1)}px)`;
        } else {
          const rel = (p - 0.56) / 0.44;
          const spring = Math.pow(1 - rel, 2.2);
          const sc = 0.85 + (1 - spring) * 0.15;
          const rot = spring * 7;
          mainWrap.style.transform = `perspective(900px) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
          mainWrap.style.filter = `brightness(${(0.55 + (1 - spring) * 0.45).toFixed(2)})`;
        }
      }

      const env = p < 0.56 ? (p / 0.56) : (1 - (p - 0.56) / 0.44);
      const eased = env * env * (3 - 2 * env);

      // Deep space gravitational backdrop sucking light inward
      const bgFade = ctx.createRadialGradient(ox, oy, 8, ox, oy, maxR * (0.4 + eased * 0.85));
      bgFade.addColorStop(0, `rgba(4, 4, 6, ${0.98 * eased})`);
      bgFade.addColorStop(0.45, `rgba(10, 11, 16, ${0.92 * eased})`);
      bgFade.addColorStop(1, `rgba(14, 15, 22, ${0.78 * eased})`);
      ctx.fillStyle = bgFade;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(ox, oy);

      // Radial spacetime web filaments bent spirally toward the singularity!
      ctx.strokeStyle = `rgba(250, 125, 11, ${0.34 * eased})`;
      ctx.lineWidth = 1.2;
      for (let spoke = 0; spoke < 16; spoke++) {
        const aBase = (spoke / 16) * Math.PI * 2 + p * 2.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(aBase) * 28, Math.sin(aBase) * 28);
        const midR = maxR * 0.42;
        const aMid = aBase + 0.55 + eased * 0.65;
        ctx.quadraticCurveTo(
          Math.cos(aMid) * midR,
          Math.sin(aMid) * midR,
          Math.cos(aBase + 1.2) * maxR,
          Math.sin(aBase + 1.2) * maxR
        );
        ctx.stroke();
      }

      // 4-Arm Logarithmic Spiral Galaxy being dragged into the Event Horizon
      ctx.globalCompositeOperation = 'lighter';
      galaxyStars.forEach((st) => {
        const dragDist = Math.max(0.03, st.dist * (p < 0.56 ? (1 - (p / 0.56) * 0.78) : (0.22 + ((p - 0.56) / 0.44) * 0.9)));
        const r = dragDist * maxR * 0.75;
        const shear = p * st.speed * Math.PI * 0.9;
        const ang = st.armAngle + shear + (1 / (dragDist + 0.12)) * 0.45;
        const lenAng = 0.14 + (1 - dragDist) * 0.35;

        ctx.beginPath();
        ctx.arc(0, 0, r, ang, ang + lenAng);
        if (st.kind === 'white') ctx.strokeStyle = `rgba(255, 250, 240, ${0.85 * eased})`;
        else if (st.kind === 'amber') ctx.strokeStyle = `rgba(251, 191, 36, ${0.72 * eased})`;
        else ctx.strokeStyle = `rgba(250, 125, 11, ${0.82 * eased})`;
        ctx.lineWidth = st.size * (1 + (1 - dragDist) * 0.9);
        ctx.stroke();
      });

      // Gargantua Relativistic Inclined Accretion Disk
      ctx.rotate(-0.38 + p * 0.55);
      const coreR = 28 + eased * 112;
      for (let ring = 0; ring < 7; ring++) {
        ctx.save();
        ctx.scale(2.1 + ring * 0.25, 0.5 + ring * 0.08);
        ctx.beginPath();
        ctx.arc(0, 0, coreR * (1.02 + ring * 0.14), 0, Math.PI * 2);
        ctx.strokeStyle = ring < 2
          ? `rgba(255, 252, 240, ${(0.95 - ring * 0.2) * eased})`
          : `rgba(250, 125, 11, ${(0.88 - ring * 0.11) * eased})`;
        ctx.lineWidth = ring === 0 ? 5 : 2.5;
        ctx.stroke();
        ctx.restore();
      }

      // Pure Black Singularity Core
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(0, 0, coreR * 0.86, 0, Math.PI * 2);
      ctx.fillStyle = '#030305';
      ctx.fill();
      ctx.restore();

      if (p >= 0.56 && !swapped) {
        swapped = true;
        applyTheme(next);
      }
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        bhCanvas.style.display = 'none';
        if (mainWrap) {
          mainWrap.style.transform = '';
          mainWrap.style.filter = '';
        }
      }
    }
    requestAnimationFrame(frame);
  };
  themeBtn?.addEventListener('click', window.triggerBlackHoleTheme);

  /* ------------------------------------------------------------------
     4. Scroll Progress Bar, About Scrub, Timeline Fill & Waffle Counter
     ------------------------------------------------------------------ */
  const navProg = document.getElementById('nav-progress');
  const aboutEl = document.getElementById('about-scrub');
  if (aboutEl) {
    const words = aboutEl.textContent.trim().split(/\s+/);
    aboutEl.innerHTML = '';
    words.forEach((w, idx) => {
      const span = document.createElement('span');
      span.className = 'scrub-word';
      span.textContent = (idx ? ' ' : '') + w;
      aboutEl.appendChild(span);
    });
  }
  const scrubSpans = Array.from(document.querySelectorAll('.scrub-word'));

  const waffleGrid = document.getElementById('waffle-grid');
  const waffleCount = document.getElementById('waffle-count');
  const TOTAL_TILES = 39;
  const tiles = [];
  if (waffleGrid) {
    for (let i = 0; i < TOTAL_TILES; i++) {
      const t = document.createElement('div');
      t.className = 'waffle-tile';
      waffleGrid.appendChild(t);
      tiles.push(t);
    }
  }
  let waffleAnimated = false;

  const tlShell = document.getElementById('timeline-shell');
  const tlFill = document.getElementById('timeline-fill');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));

  function onScroll() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if (navProg) navProg.style.width = `${pct}%`;

    // Scrub About paragraph word by word
    if (aboutEl && scrubSpans.length) {
      const rect = aboutEl.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, (window.innerHeight * 0.85 - rect.top) / (rect.height + window.innerHeight * 0.3)));
      const litCount = Math.floor(prog * scrubSpans.length);
      scrubSpans.forEach((s, i) => s.classList.toggle('lit', i <= litCount));
    }

    // Fill vertical orange timeline bar
    if (tlShell && tlFill) {
      const r = tlShell.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.72 - r.top) / r.height));
      tlFill.style.height = `${p * 100}%`;
    }

    // Highlight active section nav link
    let curId = '';
    document.querySelectorAll('main section[id]').forEach((sec) => {
      if (sec.getBoundingClientRect().top <= 180) curId = sec.id;
    });
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${curId}`);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        entry.target.querySelectorAll('.skill-fill').forEach((bar) => {
          bar.style.width = `${bar.dataset.level || 80}%`;
        });
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  const waffleSection = document.getElementById('waffle-section');
  if (waffleSection && tiles.length) {
    const wObs = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && !waffleAnimated) {
        waffleAnimated = true;
        let idx = 0;
        const iv = setInterval(() => {
          if (idx >= TOTAL_TILES) { clearInterval(iv); return; }
          const tile = tiles[idx];
          if (idx < 10) tile.classList.add('on-ink');
          else if (idx < 25) tile.classList.add('on-orange');
          else tile.classList.add('on-gray');
          if (waffleCount) waffleCount.textContent = String(idx + 1);
          idx++;
        }, 28);
      }
    }, { threshold: 0.25 });
    wObs.observe(waffleSection);
  }

  /* ------------------------------------------------------------------
     5. Capability Accordions, Email Copy, Radar & Token Sandboxes
     ------------------------------------------------------------------ */
  document.querySelectorAll('.cap-trigger').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.parentElement.classList.toggle('open');
    });
  });

  document.querySelectorAll('[data-copy-email]').forEach((el) => {
    el.addEventListener('click', async () => {
      const email = el.dataset.copyEmail || '';
      try { await navigator.clipboard.writeText(email); } catch {}
      const prev = el.textContent;
      if (el.tagName === 'BUTTON') {
        el.textContent = 'Copied Email ✓';
        setTimeout(() => { el.textContent = prev; }, 1600);
      }
    });
  });

  // AEGIS / AgroSense Radar Simulator Canvas
  const radarCanvas = document.getElementById('aegis-radar-canvas');
  const radarLabel = document.getElementById('radar-mode-label');
  let radarMode = 'nominal';
  document.querySelectorAll('[data-radar-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      radarMode = btn.dataset.radarMode;
      if (radarLabel) radarLabel.textContent = radarMode.toUpperCase();
    });
  });
  if (radarCanvas) {
    const rctx = radarCanvas.getContext('2d');
    radarCanvas.width = 480;
    radarCanvas.height = 180;
    let sweep = 0;
    function drawRadar() {
      const w = radarCanvas.width;
      const h = radarCanvas.height;
      const cx = w / 2;
      const cy = h / 2;
      rctx.fillStyle = 'rgba(7, 9, 13, 0.22)';
      rctx.fillRect(0, 0, w, h);

      const accent = radarMode === 'intrusion' ? '#ef4444' : radarMode === 'soil' ? '#10b981' : '#fa7d0b';
      rctx.strokeStyle = 'rgba(244, 241, 234, 0.14)';
      [30, 58, 82].forEach((r) => {
        rctx.beginPath();
        rctx.arc(cx, cy, r, 0, Math.PI * 2);
        rctx.stroke();
      });

      sweep += 0.045;
      rctx.beginPath();
      rctx.moveTo(cx, cy);
      rctx.lineTo(cx + Math.cos(sweep) * 82, cy + Math.sin(sweep) * 82);
      rctx.strokeStyle = accent;
      rctx.lineWidth = 2;
      rctx.stroke();

      // Echo blips
      [[42, -24], [-55, 22], [18, 46]].forEach(([bx, by], i) => {
        rctx.fillStyle = i === 0 && radarMode === 'intrusion' ? '#ef4444' : accent;
        rctx.beginPath();
        rctx.arc(cx + bx, cy + by, 4, 0, Math.PI * 2);
        rctx.fill();
      });

      requestAnimationFrame(drawRadar);
    }
    drawRadar();
  }

  // Saalim Auth / KeySpace Interactive Token & Room Stage
  const dsStage = document.getElementById('ds-stage');
  let dsItems = ['OTP:482910', 'KEY:KGS-07', 'AES-GCM'];
  function renderDs() {
    if (!dsStage) return;
    dsStage.innerHTML = '';
    dsItems.forEach((v) => {
      const d = document.createElement('div');
      d.className = 'ds-block';
      d.textContent = v;
      dsStage.appendChild(d);
    });
  }
  renderDs();
  document.getElementById('ds-push-btn')?.addEventListener('click', () => {
    const code = Math.floor(100000 + Math.random() * 899999);
    dsItems.push(`OTP:${code}`);
    if (dsItems.length > 5) dsItems.shift();
    renderDs();
  });
  document.getElementById('ds-pop-btn')?.addEventListener('click', () => {
    if (dsItems.length > 1) dsItems.pop();
    renderDs();
  });
  document.getElementById('ds-seal-btn')?.addEventListener('click', () => {
    dsItems = dsItems.map((x) => x.startsWith('0x') ? `OTP:${Math.floor(100000 + Math.random() * 899999)}` : `0x${Math.random().toString(16).slice(2, 8).toUpperCase()}`);
    renderDs();
  });

  /* ------------------------------------------------------------------
     6. Layout Switcher, Role Typewriter, Filters, Lightbox & Feedback
     ------------------------------------------------------------------ */
  window.setPortfolioLayout = function setPortfolioLayout(layout) {
    const allowed = ['grid', 'stream'];
    const target = allowed.includes(layout) ? layout : 'grid';
    document.body.setAttribute('data-layout', target);
    document.querySelectorAll('.layout-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setLayout === target);
    });
    localStorage.setItem('salim_clean_layout', target);
  };
  const savedLayout = localStorage.getItem('salim_clean_layout');
  if (savedLayout) window.setPortfolioLayout(savedLayout);
  document.querySelectorAll('.layout-btn').forEach((btn) => {
    btn.addEventListener('click', () => window.setPortfolioLayout(btn.dataset.setLayout));
  });

  const roleEl = document.getElementById('typing-role');
  if (roleEl) {
    const roles = [
      'Incoming KGS Engineer · 7 LPA',
      'Full-Stack · Django, Node.js, JS',
      'IoT & Real-Time · ESP32, WebRTC',
      '2× Hackathon Winner · SSIT',
    ];
    let ri = 0, ci = 0, deleting = false;
    function typeLoop() {
      const word = roles[ri];
      roleEl.textContent = word.slice(0, ci);
      if (!deleting && ci < word.length) {
        ci++;
        setTimeout(typeLoop, 42);
      } else if (!deleting && ci === word.length) {
        deleting = true;
        setTimeout(typeLoop, 1900);
      } else if (deleting && ci > 0) {
        ci--;
        setTimeout(typeLoop, 20);
      } else {
        deleting = false;
        ri = (ri + 1) % roles.length;
        setTimeout(typeLoop, 260);
      }
    }
    typeLoop();
  }

  document.querySelectorAll('[data-project-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.projectFilter;
      document.querySelectorAll('[data-project-filter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.project-card').forEach((card) => {
        const cardCat = card.dataset.category || '';
        card.style.display = (cat === 'all' || cardCat.includes(cat)) ? 'flex' : 'none';
      });
    });
  });

  const memories = data.memories || [];
  let activeMemoryIdx = 0;
  const lightbox = document.getElementById('memory-lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbTitle = document.getElementById('lb-title');
  const lbCaption = document.getElementById('lb-caption');

  function showLightboxAt(idx) {
    if (!memories.length || !lightbox) return;
    activeMemoryIdx = (idx + memories.length) % memories.length;
    const item = memories[activeMemoryIdx];
    lbImg.src = `/static/${item.file}`;
    lbTitle.textContent = `${item.title} (${activeMemoryIdx + 1}/${memories.length})`;
    lbCaption.textContent = item.caption;
    lightbox.classList.add('open');
  }
  document.querySelectorAll('.memory-card').forEach((card, idx) => {
    card.addEventListener('click', () => showLightboxAt(idx));
  });
  document.querySelectorAll('[data-memory-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.memoryFilter;
      document.querySelectorAll('[data-memory-filter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.memory-card').forEach((card) => {
        card.style.display = (f === 'all' || card.dataset.memoryCat === f) ? 'block' : 'none';
      });
    });
  });
  if (lightbox) {
    document.getElementById('lb-close')?.addEventListener('click', () => lightbox.classList.remove('open'));
    document.getElementById('lb-prev')?.addEventListener('click', () => showLightboxAt(activeMemoryIdx - 1));
    document.getElementById('lb-next')?.addEventListener('click', () => showLightboxAt(activeMemoryIdx + 1));
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.classList.remove('open');
    });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') lightbox.classList.remove('open');
      if (e.key === 'ArrowLeft') showLightboxAt(activeMemoryIdx - 1);
      if (e.key === 'ArrowRight') showLightboxAt(activeMemoryIdx + 1);
    });
  }

  const fbWall = document.getElementById('feedback-wall');
  const fbForm = document.getElementById('feedback-form');
  const fbStatus = document.getElementById('feedback-status');
  let selectedRating = 5;

  function renderFeedbackList(items) {
    if (!fbWall) return;
    fbWall.innerHTML = '';
    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'fb-card';
      const stars = '★'.repeat(item.rating || 5) + '☆'.repeat(5 - (item.rating || 5));
      card.innerHTML = `
        <div class="fb-head">
          <div>
            <strong style="font-size:0.92rem;"></strong>
            <div style="font-size:0.76rem;color:var(--text-muted)"></div>
          </div>
          <div class="fb-stars">${stars}</div>
        </div>
        <p style="margin:0;font-size:0.86rem;color:var(--text-muted)"></p>
        <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:var(--text-muted);font-family:var(--font-mono)">
          <span></span><span></span>
        </div>
      `;
      card.querySelector('strong').textContent = item.name;
      card.querySelector('.fb-head div div').textContent = item.role || 'Visitor';
      card.querySelector('p').textContent = item.message;
      const spans = card.querySelectorAll('span');
      spans[0].textContent = item.category || 'Overall';
      spans[1].textContent = item.created_at || 'Just now';
      fbWall.appendChild(card);
    });
  }
  renderFeedbackList(window.INITIAL_FEEDBACK || []);

  document.querySelectorAll('.star-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRating = Number(btn.dataset.rating || 5);
      document.querySelectorAll('.star-btn').forEach((s) => {
        s.classList.toggle('active', Number(s.dataset.rating) <= selectedRating);
      });
    });
  });

  if (fbForm) {
    fbForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('fb-name').value.trim();
      const role = document.getElementById('fb-role').value.trim();
      const category = document.getElementById('fb-category').value;
      const message = document.getElementById('fb-message').value.trim();
      fbStatus.textContent = 'Submitting...';
      try {
        const res = await fetch('/api/feedback/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': window.getCookie('csrftoken'),
          },
          body: JSON.stringify({ name, role, category, rating: selectedRating, message }),
        });
        const payload = await res.json();
        if (!res.ok) {
          fbStatus.textContent = payload.error || 'Could not submit feedback.';
          return;
        }
        fbForm.reset();
        fbStatus.textContent = 'Feedback published. Thank you!';
        const listRes = await fetch('/api/feedback/');
        const listData = await listRes.json();
        renderFeedbackList(listData.items || []);
      } catch {
        fbStatus.textContent = 'Network issue — please try again.';
      }
    });
  }

  /* ------------------------------------------------------------------
     9. Contact section code, error storm, and stop-bot sequence
     ------------------------------------------------------------------ */
  const contactSequence = document.querySelector('[data-contact-sequence]');
  if (contactSequence) {
    const codeOutput = contactSequence.querySelector('[data-contact-code]');
    const runButton = contactSequence.querySelector('[data-contact-run]');
    const stateLabel = contactSequence.querySelector('[data-contact-state]');
    const errorWall = contactSequence.querySelector('[data-contact-errors]');
    const robot = contactSequence.querySelector('[data-contact-robot]');
    const stopButton = contactSequence.querySelector('[data-contact-stop]');
    const successLabel = contactSequence.querySelector('[data-contact-success]');
    const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
    const logLines = [
      'ERROR 0x00: build process stalled', 'ERROR: runtime handshake failed',
      'ERROR 503: service unavailable', 'ERROR: retry limit exceeded',
      'ERROR 0x19: dependency timeout', 'ERROR: worker queue overflow',
      'ERROR: response checksum mismatch', 'ERROR 500: task failed',
      'ERROR: connection refused', 'ERROR 0xFF: unknown exception',
      'ERROR: process needs attention', 'ERROR: stopping runaway task',
    ];
    const paintLogs = (success = false) => {
      errorWall.replaceChildren();
      for (let i = 0; i < 36; i += 1) {
        const line = document.createElement('span');
        line.textContent = success
          ? `SUCCESS 0x${String(i + 16).padStart(2, '0')}: system recovered`
          : logLines[(i * 7 + Math.floor(i / 4)) % logLines.length];
        errorWall.appendChild(line);
      }
      errorWall.classList.toggle('is-cleared', success);
    };

    const runContactSequence = async () => {
      if (contactSequence.dataset.played === 'true') return;
      contactSequence.dataset.played = 'true';
      const source = [
        'async function buildPortfolio() {',
        '  await ship(python, javascript, sql);',
        '  return "ready";',
        '}',
      ].join('\n');
      contactSequence.classList.add('is-code');
      stateLabel.textContent = 'COMPILING';
      codeOutput.textContent = '';
      for (const character of source) {
        codeOutput.textContent += character;
        await wait(17);
      }
      runButton.hidden = false;
      stateLabel.textContent = 'READY';
      await wait(520);
      runButton.classList.add('is-running');
      runButton.textContent = 'RUNNING…';
      stateLabel.textContent = 'EXECUTING';
      await wait(520);
      runButton.classList.remove('is-running');
      runButton.textContent = '✓ RUN';
      paintLogs(false);
      contactSequence.classList.add('is-error');
      stateLabel.textContent = 'ERRORS DETECTED';
      await wait(1150);
      contactSequence.classList.add('is-bot-enter');
      await wait(720);
      robot.classList.add('is-pressing');
      stopButton.textContent = 'STOP';
      await wait(470);
      robot.classList.remove('is-pressing');
      robot.classList.add('is-happy');
      robot.querySelector('.robot-mouth').setAttribute('d', 'M47 57 Q60 69 73 57');
      paintLogs(true);
      contactSequence.classList.remove('is-error');
      contactSequence.classList.add('is-success');
      stateLabel.textContent = 'SUCCESS';
      successLabel.textContent = 'ALL SYSTEMS SUCCESSFUL ✓';
      runButton.textContent = '✓ SUCCESS';
      await wait(1250);
      robot.classList.add('is-leaving');
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          runContactSequence();
        }
      }, { threshold: .22 });
      observer.observe(contactSequence.parentElement);
    } else {
      runContactSequence();
    }
  }

  /* Scatter contact headline words as the user scrolls back up past it. */
  const contactTitle = document.querySelector('[data-contact-scatter]');
  if (contactTitle) {
    const titleText = contactTitle.textContent.trim().replace(/\s+/g, ' ');
    const titleWords = [];
    contactTitle.replaceChildren();
    titleText.split(' ').forEach((word, wordIndex, words) => {
      const group = document.createElement('span');
      group.className = 'contact-scatter-word';
      [...word].forEach((character, letterIndex) => {
        const letter = document.createElement('span');
        letter.className = 'contact-scatter-letter';
        letter.textContent = character;
        titleWords.push({ letter, seed: wordIndex * 19 + letterIndex * 7 + 3 });
        group.appendChild(letter);
      });
      contactTitle.appendChild(group);
      if (wordIndex < words.length - 1) contactTitle.appendChild(document.createTextNode(' '));
    });

    let lastScroll = window.scrollY;
    let scrollFrame = 0;
    const updateContactScatter = () => {
      scrollFrame = 0;
      const scrollingUp = window.scrollY < lastScroll;
      lastScroll = window.scrollY;
      const headingTop = contactTitle.getBoundingClientRect().top;
      const progress = scrollingUp
        ? Math.max(0, Math.min(1, (headingTop - window.innerHeight * .16) / (window.innerHeight * .5)))
        : 0;
      titleWords.forEach(({ letter, seed }, index) => {
        const noise = Math.sin(seed * 12.9898) * 43758.5453;
        const random = noise - Math.floor(noise);
        const side = index % 2 ? 1 : -1;
        letter.style.transform = `translate3d(${side * (35 + random * 125) * progress}px,${(-30 - random * 160) * progress}px,0) rotate(${(random - .5) * 150 * progress}deg) scale(${1 - progress * .2})`;
        letter.style.opacity = String(1 - progress * .94);
      });
      contactTitle.classList.toggle('is-scattering', progress > .03);
    };
    window.addEventListener('scroll', () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateContactScatter);
    }, { passive: true });
    updateContactScatter();
  }

  /* ------------------------------------------------------------------
     9. Hire Me word-fall transition into its destination
     ------------------------------------------------------------------ */
  document.querySelectorAll('[data-hire-scatter]').forEach((hireLink) => {
    let transitioning = false;
    hireLink.addEventListener('click', (event) => {
      if (transitioning || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const destination = new URL(hireLink.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      event.preventDefault();
      transitioning = true;

      const overlay = document.createElement('div');
      overlay.className = 'hire-dust-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      document.body.appendChild(overlay);

      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const sourceNodes = new Set();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const parent = node.parentElement;
        if (!parent || !node.nodeValue.trim() || parent.closest('.hire-dust-overlay,script,style,noscript')) continue;
        const style = window.getComputedStyle(parent);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) continue;
        textNodes.push(node);
      }

      textNodes.forEach((node) => {
        const parent = node.parentElement;
        if (!parent) return;
        const sourceText = node.nodeValue;
        const wordPattern = /\S+/g;
        let match;
        while ((match = wordPattern.exec(sourceText))) {
          const range = document.createRange();
          range.setStart(node, match.index);
          range.setEnd(node, match.index + match[0].length);
          const rect = range.getBoundingClientRect();
          if (!rect.width || !rect.height || rect.right < 0 || rect.left > viewportWidth || rect.bottom < 0 || rect.top > viewportHeight) continue;

          const computed = window.getComputedStyle(parent);
          const word = document.createElement('span');
          word.className = 'hire-word-particle';
          word.textContent = match[0];
          word.style.left = `${rect.left}px`;
          word.style.top = `${rect.top}px`;
          word.style.color = computed.color;
          word.style.fontFamily = computed.fontFamily;
          word.style.fontSize = computed.fontSize;
          word.style.fontWeight = computed.fontWeight;
          word.style.letterSpacing = computed.letterSpacing;
          word.style.setProperty('--fall-x', `${(Math.random() - .5) * 180}px`);
          word.style.setProperty('--fall-y', `${130 + Math.random() * 250}px`);
          word.style.setProperty('--fall-rotation', `${(Math.random() - .5) * 80}deg`);
          word.style.setProperty('--fall-delay', `${Math.random() * .16}s`);
          overlay.appendChild(word);
          sourceNodes.add(parent);

          const dustCount = Math.random() < .7 ? 2 : 3;
          for (let i = 0; i < dustCount; i += 1) {
            const dust = document.createElement('i');
            dust.className = 'hire-dust-particle';
            dust.style.left = `${rect.left + Math.random() * Math.max(4, rect.width)}px`;
            dust.style.top = `${rect.top + Math.random() * Math.max(4, rect.height)}px`;
            dust.style.setProperty('--dust-x', `${(Math.random() - .5) * 110}px`);
            dust.style.setProperty('--dust-y', `${90 + Math.random() * 190}px`);
            dust.style.setProperty('--fall-delay', `${Math.random() * .2}s`);
            dust.style.setProperty('--dust-color', Math.random() < .58 ? 'var(--accent)' : computed.color);
            overlay.appendChild(dust);
          }
        }
      });

      sourceNodes.forEach((source) => source.classList.add('hire-word-source-hidden'));
      document.body.classList.add('is-hire-scattering');
      window.setTimeout(() => {
        window.location.assign(destination.href);
        window.setTimeout(() => {
          sourceNodes.forEach((source) => source.classList.remove('hire-word-source-hidden'));
          overlay.remove();
          document.body.classList.remove('is-hire-scattering');
          transitioning = false;
        }, 320);
      }, 1850);
    });
  });
})();
