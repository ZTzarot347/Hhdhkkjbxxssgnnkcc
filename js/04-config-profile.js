/* 1. Profil, penyedia AI, papan layar, skala, emoji staf */
    /* =========================================================================
       1. KONFIGURASI PROFIL, PENYEDIA AI, PAPAN LAYAR & SKALA
       ========================================================================= */
    const PROFILE_PREF_KEY = 'ai_agent_cecep_profile_v4';
    const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
    const DEFAULT_PROVIDER_MODELS = {
      gemini: DEFAULT_GEMINI_MODEL,
      claude: 'claude-sonnet-4-6',
      openai: 'gpt-4o-mini',
      groq: 'llama-3.3-70b-versatile',
      deepseek: 'deepseek-chat',
      openrouter: 'openrouter/free'
    };
    function getDefaultModelForProvider(provider) {
      return DEFAULT_PROVIDER_MODELS[provider] || DEFAULT_PROVIDER_MODELS.openai;
    }
    const DEFAULT_ROBOT_SVG = `<svg viewBox="0 0 36 36" class="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="16.5" y="2" width="3" height="5" rx="1.5" fill="#818cf8"/><circle cx="18" cy="2.5" r="2.2" fill="#fbbf24"/><rect x="6" y="8" width="24" height="20" rx="6" fill="#0f172a" stroke="#818cf8" stroke-width="2.2"/><rect x="2.5" y="14" width="3.5" height="8" rx="1.7" fill="#818cf8"/><rect x="30" y="14" width="3.5" height="8" rx="1.7" fill="#818cf8"/><circle cx="13" cy="17" r="2.6" fill="#818cf8"/><circle cx="23" cy="17" r="2.6" fill="#818cf8"/><rect x="12.5" y="22.5" width="11" height="2.4" rx="1.2" fill="#fbbf24"/></svg>`;

    let runtimeConfig = {
      powerOn: true,
      aiProvider: 'gemini',
      aiModel: '',
      aiApiKey: '',
      geminiMemory: true,
      makeQuota: 98,
      workplaceName: 'AI AGENT -CECEP',
      workplaceTagline: 'Bekerja cerdas • berkreasi tanpa batas',
      boardLine1: 'AI AGENT - CECEP',
      boardLine2: 'Bekerja Cerdas,',
      boardLine3: 'Berkreasi Tanpa Batas',
      boardScale: 1.0,
      deskBadgeScale: 1.0,
      adminModalTitle: 'Menu Admin — Paket Data & Webhook 8 Staf',
      adminModalSub: 'Kartu lipat per staf · Peran terkunci · Multi-URL folder/tugas · Uji koneksi',
      profileName: 'Cecep',
      profileRole: 'Manager Utama',
      logoDataUrl: '',
      profileDataUrl: '',
      backendLocked: true,
      labelsVisible: true,
      statusIconsVisible: true,
      siklus: { suasana: 0, kecepatan: 1, suara: false },
      staffEmoji: {}
    };

    try {
      const savedPref = JSON.parse(localStorage.getItem(PROFILE_PREF_KEY) || '{}');
      // API key lama mungkin tersimpan di localStorage. Jangan pulihkan ke runtime.
      if (savedPref && Object.prototype.hasOwnProperty.call(savedPref, 'aiApiKey')) {
        delete savedPref.aiApiKey;
        try { localStorage.setItem(PROFILE_PREF_KEY, JSON.stringify(savedPref)); } catch (e) {}
      }
      Object.assign(runtimeConfig, savedPref);
      runtimeConfig.aiApiKey = '';
    } catch (e) {
      runtimeConfig.aiApiKey = '';
    }

    // Migrasi otomatis dari model lama yang sudah deprecated ke Gemini 3.5 Flash Lite
    if (runtimeConfig.aiModel === 'gemini-3.5-flash') {
      runtimeConfig.aiModel = DEFAULT_GEMINI_MODEL;
    }

    (function normalizeSiklus() {
      const sk = (runtimeConfig.siklus && typeof runtimeConfig.siklus === 'object') ? runtimeConfig.siklus : {};
      const idx = parseInt(sk.suasana, 10);
      runtimeConfig.siklus = {
        suasana: (idx >= 0 && idx <= 3) ? idx : 0,
        kecepatan: Number(sk.kecepatan) === 2 ? 2 : 1,
        suara: sk.suara === true
      };
    })();

    function persistProfilePrefs() {
      // API key hanya hidup di memori tab ini; jangan simpan ke localStorage.
      const safePrefs = { ...runtimeConfig };
      delete safePrefs.aiApiKey;
      try { localStorage.setItem(PROFILE_PREF_KEY, JSON.stringify(safePrefs)); } catch (e) {}
    }

    function askConfirmDialog({ title, message, okText = 'Ya', danger = false }) {
      return new Promise((resolve) => {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'position:fixed;inset:0;z-index:85;background:rgba(2,6,23,.8);display:flex;align-items:center;justify-content:center;padding:20px';
        wrap.innerHTML = `
          <div role="alertdialog" aria-modal="true" style="width:100%;max-width:320px;border-radius:18px;background:#0f172a;border:1px solid rgba(56,189,248,.4);color:#fff;padding:16px;box-shadow:0 24px 48px rgba(0,0,0,.6)">
            <div style="font-weight:800;font-size:15px;margin-bottom:6px">${escapeHtml(title)}</div>
            <div style="font-size:12px;color:#cbd5e1;line-height:1.5;margin-bottom:14px">${escapeHtml(message)}</div>
            <div style="display:flex;justify-content:flex-end;gap:8px">
              <button type="button" data-c="no" style="padding:7px 14px;border-radius:10px;background:#334155;color:#fff;font-weight:700;font-size:12px">Batal</button>
              <button type="button" data-c="yes" style="padding:7px 14px;border-radius:10px;background:${danger ? '#e11d48' : '#1a73e8'};color:#fff;font-weight:800;font-size:12px">${escapeHtml(okText)}</button>
            </div>
          </div>`;
        const done = (v) => { wrap.remove(); resolve(v); };
        wrap.querySelector('[data-c="no"]').onclick = () => done(false);
        wrap.querySelector('[data-c="yes"]').onclick = () => done(true);
        wrap.addEventListener('click', (e) => { if (e.target === wrap) done(false); });
        document.body.appendChild(wrap);
      });
    }

    function sanitizeStaffEmoji(raw) {
      const t = String(raw || '').trim();
      if (!t) return '';
      let first = '';
      try { first = [...new Intl.Segmenter('id', { granularity: 'grapheme' }).segment(t)][0]?.segment || ''; }
      catch (e) { first = Array.from(t)[0] || ''; }
      return /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(first) ? first : '';
    }
    function getStaffIcon(code) {
      const chosen = runtimeConfig.staffEmoji && runtimeConfig.staffEmoji[code];
      if (typeof chosen === 'string' && chosen) return chosen;
      try { return (STAFF_CONFIG.find((x) => x.code === code) || {}).statusIcon || '•'; }
      catch (e) { return '•'; }
    }
    function applyStaffEmoji(code, raw) {
      const clean = sanitizeStaffEmoji(raw);
      if (!clean) {
        if (String(raw || '').trim()) showToast('Isi harus satu emoji.');
        return false;
      }
      runtimeConfig.staffEmoji = { ...(runtimeConfig.staffEmoji || {}), [code]: clean };
      persistProfilePrefs();
      if (typeof refreshStaffEmojiVisuals === 'function') refreshStaffEmojiVisuals(code);
      showToast(`Emoji ${code} diganti menjadi ${clean}`);
      return true;
    }
    function resetStaffEmoji(code) {
      const map = { ...(runtimeConfig.staffEmoji || {}) };
      delete map[code];
      runtimeConfig.staffEmoji = map;
      persistProfilePrefs();
      if (typeof refreshStaffEmojiVisuals === 'function') refreshStaffEmojiVisuals(code);
      showToast(`Emoji ${code} dikembalikan ke bawaan.`);
    }

    function applyBrandAndProfileImages() {
      const logoDisp = document.getElementById('logoAiDisplay');
      const modalLogoPrev = document.getElementById('modalLogoPreview');
      if (runtimeConfig.logoDataUrl && /^data:image\//i.test(runtimeConfig.logoDataUrl)) {
        logoDisp.innerHTML = `<img src="${runtimeConfig.logoDataUrl}" alt="Logo AI" />`;
        if (modalLogoPrev) modalLogoPrev.innerHTML = `<img src="${runtimeConfig.logoDataUrl}" alt="Logo AI" class="w-full h-full object-cover" />`;
      } else {
        logoDisp.innerHTML = DEFAULT_ROBOT_SVG;
        if (modalLogoPrev) modalLogoPrev.innerHTML = DEFAULT_ROBOT_SVG;
      }

      const avBox = document.getElementById('hdrAvatarBox');
      const avTop = document.getElementById('hdrAvatarTop');
      const modalAvPrev = document.getElementById('modalAvatarPreview');
      const initial = (runtimeConfig.profileName || 'C').charAt(0).toUpperCase();
      if (runtimeConfig.profileDataUrl && /^data:image\//i.test(runtimeConfig.profileDataUrl)) {
        if (avBox) avBox.innerHTML = `<img src="${runtimeConfig.profileDataUrl}" alt="Foto Profil" />`;
        if (avTop) avTop.innerHTML = `<img src="${runtimeConfig.profileDataUrl}" alt="Foto Profil" />`;
        if (modalAvPrev) modalAvPrev.innerHTML = `<img src="${runtimeConfig.profileDataUrl}" alt="Foto Profil" class="w-full h-full object-cover" />`;
      } else {
        if (avBox) avBox.textContent = initial;
        if (avTop) avTop.textContent = initial;
        if (modalAvPrev) modalAvPrev.textContent = initial;
      }
    }

    function staffActiveLabel() {
      try { return `${countActiveStaff()}/${STAFF_CONFIG.length} aktif`; } catch (e) { return 'staf —'; }
    }
    function syncProfileHeaderUI() {
      const wpTitle = document.getElementById('hdrWorkplaceTitle');
      const wpTag = document.getElementById('hdrWorkplaceTagline');
      const nameEl = document.getElementById('hdrProfileName');
      const roleEl = document.getElementById('hdrProfileRole');
      const dot = document.getElementById('hdrStatusDot');
      const txt = document.getElementById('hdrStatusText');
      if (wpTitle) wpTitle.textContent = runtimeConfig.workplaceName;
      if (wpTag) wpTag.innerHTML = escapeHtml(runtimeConfig.workplaceTagline).replace('•', '<span>•</span>');
      if (nameEl) nameEl.textContent = runtimeConfig.profileName;
      if (roleEl) roleEl.textContent = runtimeConfig.profileRole;
      if (dot && txt) {
        if (runtimeConfig.powerOn) {
          dot.className = 'cecep-status-dot pulse-soft';
          txt.textContent = 'Online';
        } else {
          dot.className = 'w-2 h-2 rounded-full bg-rose-400';
          txt.textContent = `Offline · ${staffActiveLabel()}`;
        }
      }
      window.setNetOff(!runtimeConfig.powerOn);
      const pBtn = document.getElementById('masterPowerToggleBtn');
      if (pBtn) {
        pBtn.textContent = runtimeConfig.powerOn ? 'ON' : 'OFF';
        pBtn.className = runtimeConfig.powerOn
          ? 'px-4 py-2 rounded-full font-extrabold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shrink-0'
          : 'px-4 py-2 rounded-full font-extrabold text-xs bg-rose-600 hover:bg-rose-500 text-white shrink-0';
      }
      applyBrandAndProfileImages();
    }

    function compressImageFileToDataUrl(file, maxDim, callback, mime = 'image/webp', quality = 0.85) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          try { callback(c.toDataURL(mime, quality)); }
          catch (_) { callback(c.toDataURL('image/png')); }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    }

    document.getElementById('logoAiBtn').addEventListener('click', () => document.getElementById('logoAiFileInput').click());
    document.getElementById('btnPickAiLogo').addEventListener('click', () => document.getElementById('logoAiFileInput').click());
    document.getElementById('btnResetAiLogo').addEventListener('click', () => {
      runtimeConfig.logoDataUrl = '';
      persistProfilePrefs();
      applyBrandAndProfileImages();
      showToast('Logo AI dikembalikan ke ikon robot default.');
    });
    document.getElementById('logoAiFileInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      compressImageFileToDataUrl(file, 256, (dataUrl) => {
        runtimeConfig.logoDataUrl = dataUrl;
        persistProfilePrefs();
        applyBrandAndProfileImages();
        showToast('Logo AI berhasil diperbarui.');
      });
    });

    document.getElementById('hdrProfileBtn').addEventListener('click', () => document.getElementById('profilePhotoFileInput').click());
    document.getElementById('btnPickProfilePhoto').addEventListener('click', () => document.getElementById('profilePhotoFileInput').click());
    document.getElementById('btnResetProfilePhoto').addEventListener('click', () => {
      runtimeConfig.profileDataUrl = '';
      persistProfilePrefs();
      applyBrandAndProfileImages();
      showToast('Foto profil direset ke inisial.');
    });
    document.getElementById('profilePhotoFileInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      compressImageFileToDataUrl(file, 256, (dataUrl) => {
        runtimeConfig.profileDataUrl = dataUrl;
        persistProfilePrefs();
        applyBrandAndProfileImages();
        showToast('Foto profil berhasil diperbarui.');
      });
    });
