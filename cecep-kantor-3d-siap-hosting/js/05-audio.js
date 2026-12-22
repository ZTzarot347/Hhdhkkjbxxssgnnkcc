/* 2. Efek audio */
    /* =========================================================================
       2. AUDIO EFEK HALUS
       ========================================================================= */
    let soundEnabled = runtimeConfig.siklus.suara;
    let audioCtx = null;

    function playTone(freq = 520, duration = 0.08, type = 'sine', gainVal = 0.06) {
      if (!soundEnabled) return;
      try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
      } catch (e) {}
    }

    function playChime() {
      playTone(587.33, 0.12, 'sine', 0.07);
      setTimeout(() => playTone(880, 0.18, 'sine', 0.07), 90);
    }

    function renderSoundBtn() {
      const btn = document.getElementById('soundToggleBtn');
      btn.classList.toggle('text-slate-300', !soundEnabled);
      btn.classList.toggle('text-emerald-300', soundEnabled);
      btn.classList.toggle('bg-emerald-500/20', soundEnabled);
      btn.textContent = soundEnabled ? 'Suara ON' : 'Suara OFF';
    }
    renderSoundBtn();

    document.getElementById('soundToggleBtn').addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      runtimeConfig.siklus.suara = soundEnabled;
      persistProfilePrefs();
      renderSoundBtn();
      if (soundEnabled) { playChime(); showToast('Suara efek halus aktif.'); }
      else { showToast('Suara dinonaktifkan.'); }
    });
