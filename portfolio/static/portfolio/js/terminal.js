(() => {
  const screen = document.getElementById('terminal-screen');
  const input = document.getElementById('terminal-input');
  if (!screen || !input) return;

  const data = window.PORTFOLIO_DATA || {};
  const history = [];
  let histIdx = -1;

  const COMMANDS = [
    'help', 'whoami', 'neofetch', 'ls', 'cat about.txt', 'skills',
    'projects', 'open saalim-auth', 'open lifeos', 'open agrosense',
    'open keyspace', 'open aegis', 'hackathons', 'certs', 'memories',
    'contact', 'resume', 'game', 'call', 'ai ', 'theme', 'zine',
    'layout grid', 'layout stream', 'sudo hire salim', 'clear',
  ];

  function printLine(text, cls = 'term-out') {
    const div = document.createElement('div');
    div.className = `term-line ${cls}`;
    div.textContent = text;
    screen.appendChild(div);
    screen.scrollTop = screen.scrollHeight;
  }

  function printCommand(cmd) {
    const div = document.createElement('div');
    div.className = 'term-line';
    const prompt = document.createElement('span');
    prompt.className = 'term-prompt';
    prompt.textContent = 'salim@ssit-kgs:~$ ';
    const span = document.createElement('span');
    span.className = 'term-cmd';
    span.textContent = cmd;
    div.appendChild(prompt);
    div.appendChild(span);
    screen.appendChild(div);
  }

  printLine('SALIM.OS v4.0 // Interactive Developer Shell (type `help` or click a chip below)', 'term-accent');

  async function exec(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    history.unshift(cmd);
    histIdx = -1;
    printCommand(cmd);

    const lower = cmd.toLowerCase();

    if (lower === 'clear') {
      screen.innerHTML = '';
      return;
    }

    if (lower === 'help') {
      printLine(
        [
          'Available commands:',
          '  whoami            - Quick identity & placement summary',
          '  neofetch          - System & engineering telemetry card',
          '  ls / cat about.txt- View portfolio files & bio',
          '  skills            - Technical stack breakdown',
          '  projects          - List all 5 live deployed projects',
          '  open <project>    - Open live URL (keyspace, agrosense, aegis, lifeos, saalim-auth)',
          '  hackathons        - Technodia, Thinkathon & 5+ hackathons',
          '  certs             - NPTEL & Spiders Academy certifications',
          '  contact / resume  - Direct phone, email, social & resume links',
          '  ai <question>     - Ask SAALIM.AI (Ollama Cloud + Neural Fallback)',
          '  call              - Launch Web AI Voice Call HUD',
          '  game / memories   - Jump to Arcade Game or Goa Memories Gallery',
          '  shades / zine     - Toggle 3D Code Sunglasses or Monochrome Zine Bust',
          '  theme             - Trigger Black-Hole LIGHT <-> DARK transition',
          '  layout <grid|stream>  - Switch project card layout',
          '  sudo hire salim   - Execute recruiter fast-track',
        ].join('\n')
      );
      return;
    }

    if (lower === 'whoami') {
      const p = data.profile || {};
      printLine(`${p.name} (${p.handle}) — ${p.year}`);
      printLine('Placements: Besant Technologies (3rd Yr / 6th Sem) -> KPMG Global Services KGS (Stipend Intern + 7 LPA [5+2])', 'term-accent');
      return;
    }

    if (lower === 'neofetch') {
      printLine(
        [
          '   _____       ___             ',
          '  / ___/____ _/ (_)___ ___     HOST     : Sri Siddharth Institute of Technologies',
          '  \\__ \\/ __ `/ / / __ `__ \\    OFFER    : KPMG Global Services (7 LPA = 5+2)',
          ' ___/ / /_/ / / / / / / / /    INTERN   : Besant Technologies (6th Sem) + KGS',
          '/____/\\__,_/_/_/_/ /_/ /_/     WINS     : 2x Hackathon (Technodia, Thinkathon)',
          '                               STACK    : Django, Node.js, JS, MySQL, NoSQL, IoT',
        ].join('\n'),
        'term-accent'
      );
      return;
    }

    if (lower === 'ls') {
      printLine('about.txt   projects/   skills.json   certs.md   memories_goa/   aegis_game.exe');
      return;
    }

    if (lower === 'cat about.txt') {
      printLine(
        'Mohammed Saalim — Final-year engineering student at Sri Siddharth Institute of Technologies.\n'
        + 'Cracked Besant Technologies internship in 3rd year (6th sem) and cleared KPMG Global Services (KGS) '
        + 'stipend internship + 7 LPA (5+2) package. Won Technodia & Thinkathon, competed in 5+ hackathons.'
      );
      return;
    }

    if (lower === 'skills') {
      (data.skill_groups || []).forEach((g) => {
        printLine(`[${g.name}] ${g.items.map((i) => i.name).join(', ')}`);
      });
      return;
    }

    if (lower === 'projects') {
      (data.projects || []).forEach((p) => {
        printLine(`[${p.number}] ${p.name} — ${p.subtitle}\n    URL: ${p.url}`);
      });
      return;
    }

    if (lower.startsWith('open ')) {
      const target = lower.replace('open ', '').trim();
      const found = (data.projects || []).find(
        (p) => p.id.includes(target) || p.name.toLowerCase().includes(target)
      );
      if (found) {
        printLine(`Opening ${found.name} -> ${found.url}`, 'term-accent');
        window.open(found.url, '_blank', 'noopener');
      } else {
        printLine(`Project "${target}" not found. Try: saalim-auth, lifeos, agrosense, keyspace, aegis`);
      }
      return;
    }

    if (lower === 'hackathons') {
      printLine('2x Hackathon Champion: Technodia (Winner) & Thinkathon (Winner) at SSIT.\nParticipated in 5+ hackathons building IoT, security & WebRTC apps.', 'term-accent');
      return;
    }

    if (lower === 'certs') {
      (data.certifications || []).forEach((c) => printLine(`- ${c.title} (${c.issuer})`));
      printLine(`Portal: ${data.profile?.links?.certifications || ''}`, 'term-accent');
      return;
    }

    if (lower === 'contact' || lower === 'resume') {
      const p = data.profile || {};
      printLine(`Phone/WhatsApp: ${p.phone}\nEmail: ${p.email}\nResume: ${p.links?.resume}\nGitHub: ${p.links?.github}`, 'term-accent');
      if (lower === 'resume' && p.links?.resume) window.open(p.links.resume, '_blank', 'noopener');
      return;
    }

    if (lower === 'game') {
      document.getElementById('interactive-deck')?.scrollIntoView({ behavior: 'smooth' });
      printLine('Focused AEGIS Cyber Defender arcade.', 'term-accent');
      return;
    }

    if (lower === 'memories') {
      document.getElementById('memories')?.scrollIntoView({ behavior: 'smooth' });
      printLine('Jumped to Memories Gallery (27 Goa & squad captures).', 'term-accent');
      return;
    }

    if (lower === 'call') {
      window.openVoiceCall?.();
      printLine('Initiating Web AI Voice Call...', 'term-accent');
      return;
    }

    if (lower === 'theme') {
      window.triggerBlackHoleTheme?.();
      printLine('Feeding page to the Black Hole -> toggling PAPER <-> CHARCOAL theme...', 'term-accent');
      return;
    }

    if (lower === 'zine' || lower === 'wave') {
      document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
      window.toggleHeroZine?.();
      printLine('Toggled Zine Monochrome / Studio Color portrait.', 'term-accent');
      return;
    }

    if (lower.startsWith('layout ')) {
      const l = lower.split(' ')[1];
      window.setPortfolioLayout?.(l);
      printLine(`Layout switched to ${l}.`, 'term-accent');
      return;
    }

    if (lower === 'sudo hire salim') {
      printLine('[SUDO] Access granted! Opening KGS-grade engineering profile & contact links...', 'term-accent');
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    if (lower.startsWith('ai ')) {
      const q = cmd.slice(3).trim();
      printLine('Querying SAALIM.AI...', 'term-accent');
      try {
        const res = await fetch('/api/chat/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': window.getCookie('csrftoken'),
          },
          body: JSON.stringify({ message: q, mode: 'chat' }),
        });
        const payload = await res.json();
        printLine(`[${payload.engine || 'AI'}] ${payload.reply || payload.error}`);
      } catch {
        printLine('Unable to reach AI endpoint right now.');
      }
      return;
    }

    printLine(`Command not found: "${cmd}". Type "help" for available commands.`);
  }

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const val = input.value;
      input.value = '';
      exec(val);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx + 1 < history.length) {
        histIdx++;
        input.value = history[histIdx];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        histIdx--;
        input.value = history[histIdx];
      } else {
        histIdx = -1;
        input.value = '';
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const v = input.value.toLowerCase();
      const match = COMMANDS.find((c) => c.startsWith(v));
      if (match) input.value = match;
    }
  });

  document.querySelectorAll('.term-chip').forEach((chip) => {
    chip.addEventListener('click', () => exec(chip.dataset.termCmd || chip.textContent));
  });
})();
