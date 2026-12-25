(() => {
  // AI Chatbot Drawer
  const drawer = document.getElementById('ai-drawer');
  const toggleBtn = document.getElementById('ai-chat-toggle');
  const closeBtn = document.getElementById('ai-close-btn');
  const messagesBox = document.getElementById('ai-messages');
  const chatForm = document.getElementById('ai-chat-form');
  const chatInput = document.getElementById('ai-chat-input');
  const engineBadge = document.getElementById('ai-engine-badge');
  const chatHistory = [];

  function appendMsg(role, text) {
    if (!messagesBox) return;
    const div = document.createElement('div');
    div.className = `ai-msg ${role}`;
    div.textContent = text;
    messagesBox.appendChild(div);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  toggleBtn?.addEventListener('click', () => {
    drawer?.classList.toggle('open');
    if (drawer?.classList.contains('open')) chatInput?.focus();
  });
  document.getElementById('mobile-ai-chat-btn')?.addEventListener('click', () => {
    drawer?.classList.toggle('open');
    if (drawer?.classList.contains('open')) chatInput?.focus();
  });
  closeBtn?.addEventListener('click', () => drawer?.classList.remove('open'));

  async function sendChat(text) {
    const q = text.trim();
    if (!q) return;
    appendMsg('user', q);
    chatHistory.push({ role: 'user', content: q });

    const loading = document.createElement('div');
    loading.className = 'ai-msg bot';
    loading.textContent = 'Thinking...';
    messagesBox.appendChild(loading);
    messagesBox.scrollTop = messagesBox.scrollHeight;

    try {
      const res = await fetch('/api/chat/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': window.getCookie('csrftoken'),
        },
        body: JSON.stringify({ message: q, history: chatHistory, mode: 'chat' }),
      });
      const data = await res.json();
      loading.remove();
      const reply = data.reply || data.error || 'No response received.';
      appendMsg('bot', reply);
      chatHistory.push({ role: 'assistant', content: reply });
      if (engineBadge && data.engine) {
        engineBadge.textContent = data.engine.startsWith('ollama')
          ? `LIVE · ${data.engine}`
          : 'SAALIM.AI NEURAL';
      }
    } catch {
      loading.textContent = 'Connection hiccup — please try again.';
    }
  }

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = chatInput.value;
    chatInput.value = '';
    sendChat(val);
  });

  document.querySelectorAll('[data-ai-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      drawer?.classList.add('open');
      sendChat(btn.dataset.aiPrompt);
    });
  });

  // Web AI Voice Calling Widget
  const voiceModal = document.getElementById('voice-modal');
  const voiceStatus = document.getElementById('voice-status');
  const voiceTimer = document.getElementById('voice-timer');
  const voiceOrbWrap = document.getElementById('voice-orb-wrap');
  const voiceTranscript = document.getElementById('voice-transcript');
  const voiceBars = document.querySelectorAll('.voice-bar');
  const voiceSpeakerBtn = document.getElementById('voice-speaker-btn');
  const voiceMicBtn = document.getElementById('voice-mic-btn');
  const voiceHangupBtn = document.getElementById('voice-hangup-btn');
  const voiceTextForm = document.getElementById('voice-text-form');
  const voiceTextInput = document.getElementById('voice-text-input');

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let callActive = false;
  let micMuted = false;
  let speakerOn = true;
  let seconds = 0;
  let timerId = null;
  let barTimerId = null;
  let speaking = false;
  let activeUtterance = null;
  let selectedVoice = null;
  let speakWatchdog = null;
  let lastAiReply = '';
  let lastSpokenEndedAt = 0;

  function pickBestVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;
    return (
      voices.find((v) => /^en/i.test(v.lang) && /natural|online|google|aria|guy|samantha|rishi|heera|zira|david/i.test(v.name)) ||
      voices.find((v) => /^en/i.test(v.lang)) ||
      voices[0]
    );
  }

  if ('speechSynthesis' in window) {
    selectedVoice = pickBestVoice();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      selectedVoice = pickBestVoice();
    });
  }

  function animateBars(intense) {
    voiceBars.forEach((bar) => {
      const h = intense ? 8 + Math.random() * 22 : 6 + Math.random() * 5;
      bar.style.height = `${h}px`;
    });
  }

  function logCall(who, text) {
    if (!voiceTranscript) return;
    const p = document.createElement('div');
    p.style.marginBottom = '6px';
    p.innerHTML = `<strong style="color:var(--accent);font-family:var(--font-mono)"></strong> <span></span>`;
    p.querySelector('strong').textContent = `${who}:`;
    p.querySelector('span').textContent = text;
    voiceTranscript.appendChild(p);
    voiceTranscript.scrollTop = voiceTranscript.scrollHeight;
  }

  function finishSpeaking() {
    clearTimeout(speakWatchdog);
    speaking = false;
    activeUtterance = null;
    lastSpokenEndedAt = Date.now();
    if (!callActive) return;
    if (!micMuted) {
      // Wait 400ms so room speaker echo never re-triggers mic recognition
      setTimeout(() => {
        if (callActive && !micMuted && !speaking) startListening();
      }, 400);
    } else {
      voiceStatus.textContent = 'Mic Muted — Type or Unmute';
    }
  }

  function speakText(text) {
    lastAiReply = (text || '').toLowerCase();
    // Always stop mic recognition before speaking to prevent self-hearing spam loop
    try { recognition?.abort(); } catch {}

    if (!speakerOn || !('speechSynthesis' in window)) {
      finishSpeaking();
      return;
    }

    const synth = window.speechSynthesis;
    clearTimeout(speakWatchdog);
    speaking = true;
    voiceStatus.textContent = 'SAALIM.AI Speaking...';
    voiceOrbWrap?.classList.add('active');

    const runSpeak = () => {
      if (!callActive) {
        speaking = false;
        return;
      }
      try {
        synth.resume();
        const utter = new SpeechSynthesisUtterance(text);
        if (!selectedVoice) selectedVoice = pickBestVoice();
        utter.lang = selectedVoice?.lang || 'en-US';
        utter.rate = 1.0;
        utter.pitch = 1.0;
        utter.volume = 1.0;
        if (selectedVoice) utter.voice = selectedVoice;

        activeUtterance = utter;
        utter.onend = () => finishSpeaking();
        utter.onerror = () => finishSpeaking();

        // Watchdog ensures call never locks if browser TTS skips onend
        speakWatchdog = setTimeout(finishSpeaking, Math.max(4500, text.length * 90));
        synth.speak(utter);
      } catch {
        finishSpeaking();
      }
    };

    // Avoid Chrome's synchronous cancel()+speak() silent-drop race
    if (synth.speaking || synth.pending) {
      synth.cancel();
      setTimeout(runSpeak, 70);
    } else {
      runSpeak();
    }
  }

  async function handleVoiceTurn(userText) {
    const clean = userText.trim();
    if (!clean || !callActive) return;
    logCall('You', clean);
    voiceStatus.textContent = 'Thinking...';
    try {
      const res = await fetch('/api/chat/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': window.getCookie('csrftoken'),
        },
        body: JSON.stringify({ message: clean, history: chatHistory, mode: 'voice' }),
      });
      const data = await res.json();
      const reply = data.reply || 'I can tell you about Salim and his projects.';
      chatHistory.push({ role: 'user', content: clean }, { role: 'assistant', content: reply });
      logCall('SAALIM.AI', reply);
      speakText(reply);
    } catch {
      const fallback = 'Connection error while reaching the AI service. Please try again.';
      logCall('SAALIM.AI', fallback);
      speakText(fallback);
    }
  }

  function startListening() {
    if (!callActive || micMuted || speaking) return;
    if (!SpeechRecognition) {
      voiceStatus.textContent = 'Mic speech unsupported here — type below & AI speaks!';
      return;
    }
    try {
      recognition?.abort();
      recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (speaking || !callActive || micMuted) {
          try { recognition?.abort(); } catch {}
          return;
        }
        voiceStatus.textContent = 'Listening to your voice...';
        voiceOrbWrap?.classList.add('active');
      };
      recognition.onresult = (event) => {
        if (speaking || !callActive || micMuted) return;
        const transcript = (event.results?.[0]?.[0]?.transcript || '').trim();
        if (!transcript) return;
        // Echo guard: ignore if mic picked up AI's own voice output
        const norm = transcript.toLowerCase();
        if (lastAiReply && (lastAiReply.includes(norm) || norm.includes('saalim ai voice assistant'))) {
          return;
        }
        handleVoiceTurn(transcript);
      };
      recognition.onerror = (ev) => {
        if (!callActive || speaking || micMuted) return;
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          voiceStatus.textContent = 'Mic blocked — type below & AI will speak!';
        } else if (ev.error === 'no-speech') {
          voiceStatus.textContent = 'Listening... (speak or type below)';
        } else {
          voiceStatus.textContent = 'Speak or type below to talk';
        }
      };
      recognition.onend = () => {
        if (callActive && !speaking && !micMuted) {
          setTimeout(() => {
            if (callActive && !speaking && !micMuted) {
              try { recognition.start(); } catch {}
            }
          }, 400);
        }
      };
      recognition.start();
    } catch {
      voiceStatus.textContent = 'Use the box below to talk with SAALIM.AI';
    }
  }

  window.openVoiceCall = function openVoiceCall() {
    if (!voiceModal) return;
    callActive = true;
    micMuted = false;
    seconds = 0;
    voiceTranscript.innerHTML = '';
    voiceModal.classList.add('open');
    voiceMicBtn.textContent = 'Mute Mic';
    if (voiceSpeakerBtn) voiceSpeakerBtn.textContent = speakerOn ? 'Speaker: ON' : 'Speaker: OFF';

    clearInterval(timerId);
    timerId = setInterval(() => {
      seconds++;
      const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
      const ss = String(seconds % 60).padStart(2, '0');
      voiceTimer.textContent = `${mm}:${ss}`;
    }, 1000);

    clearInterval(barTimerId);
    barTimerId = setInterval(() => animateBars(speaking || (!micMuted && callActive)), 130);

    const greeting =
      'Hey! You are connected to Saalim AI Voice Assistant. Ask me about Mohammed Saalim, his 7 LPA KGS offer, or any of his five live projects!';
    logCall('SAALIM.AI', greeting);
    speakText(greeting);
  };

  function endVoiceCall() {
    callActive = false;
    speaking = false;
    activeUtterance = null;
    clearTimeout(speakWatchdog);
    clearInterval(timerId);
    clearInterval(barTimerId);
    try { recognition?.abort(); } catch {}
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    voiceOrbWrap?.classList.remove('active');
    voiceModal?.classList.remove('open');
  }

  document.querySelectorAll('[data-open-voice-call]').forEach((btn) => {
    btn.addEventListener('click', window.openVoiceCall);
  });

  voiceHangupBtn?.addEventListener('click', endVoiceCall);
  voiceModal?.addEventListener('click', (e) => {
    if (e.target === voiceModal) endVoiceCall();
  });

  voiceSpeakerBtn?.addEventListener('click', () => {
    speakerOn = !speakerOn;
    voiceSpeakerBtn.textContent = speakerOn ? 'Speaker: ON' : 'Speaker: OFF';
    if (!speakerOn && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      finishSpeaking();
    }
  });

  voiceMicBtn?.addEventListener('click', () => {
    micMuted = !micMuted;
    voiceMicBtn.textContent = micMuted ? 'Unmute Mic' : 'Mute Mic';
    if (micMuted) {
      try { recognition?.abort(); } catch {}
      if (!speaking) voiceStatus.textContent = 'Mic Muted — Type below or Unmute';
    } else {
      startListening();
    }
  });

  voiceTextForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = voiceTextInput.value;
    voiceTextInput.value = '';
    try { recognition?.abort(); } catch {}
    // Unlock speech synthesis directly inside submit gesture
    if (speakerOn && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
    handleVoiceTurn(val);
  });
})();
