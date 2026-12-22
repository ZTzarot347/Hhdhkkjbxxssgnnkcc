/* 3. Data 8 staf & paket data per staf */
    /* =========================================================================
       3. DATA 8 STAF & PAKET DATA PER STAF
       ========================================================================= */
    const STORAGE_KEY = 'ai_agent_cecep_todos_v2';
    const DEFAULT_TODOS = {
      CEC: [{ text: 'Setujui draf postingan promo template kasir', done: false }],
      ADM: [{ text: 'Koordinasi pemilihan staf & rangkuman hasil', done: true }],
      SOS: [{ text: 'Siapkan posting Halaman Facebook Folder A/B/C', done: false }],
      TLS: [{ text: 'Catat ide & naskah konten ke Google Sheets', done: false }],
      ANL: [{ text: 'Periksa tren & edit teks/gambar/video', done: false }],
      GBR: [{ text: 'Buat aset gambar promosi produk digital', done: false }],
      PRD: [{ text: 'Rakit naskah, gambar & suara menjadi konten jadi', done: false }],
      LN1: []
    };

    let staffTodos = {};
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      staffTodos = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_TODOS));
    } catch (e) {
      staffTodos = JSON.parse(JSON.stringify(DEFAULT_TODOS));
    }
    function saveTodos() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(staffTodos)); } catch (e) {}
    }

    const DEFAULT_PAYLOAD_TEMPLATE = JSON.stringify({
      staf: '{staf}',
      tugas: '{tugas}',
      folder: '{folder}',
      caption: '{caption}',
      id_perintah: '{id_perintah}'
    }, null, 2);

    const STAFF_CONFIG = [
      {
        code: 'CEC', id: 'CEC', headName: 'Cecep', deskDivision: 'PEMILIK / MANAGER',
        lockedRole: 'Pemilik & Manager Utama (Pengambil keputusan & pemberi persetujuan akhir, tanpa webhook)',
        defaultKeywords: '', hasWebhook: false, defaultActive: true, statusIcon: '👑',
        screenType: 'dash', shirtColor: 0x1a73e8, tieColor: 0xdc2626, hasTie: true, hasGlasses: true,
        pantsColor: 0x0f172a, skinColor: 0xdba988, hairColor: 0x18181b, deskPos: { x: -7.5, z: -4.0 }
      },
      {
        code: 'ADM', id: 'ADM', headName: 'Admin', deskDivision: 'KOORDINATOR AI',
        lockedRole: 'Koordinator: memilih staf jika tidak ada kata kunci, merangkum hasil (memakai API key)',
        defaultKeywords: '', hasWebhook: false, defaultActive: true, statusIcon: '🧠',
        screenType: 'list', shirtColor: 0xdc2626, tieColor: 0x0f172a, hasTie: true, hasGlasses: false,
        pantsColor: 0x1e293b, skinColor: 0xe6b89c, hairColor: 0x1c1917, deskPos: { x: -2.4, z: -1.6 }
      },
      {
        code: 'SOS', id: 'SOS', headName: 'Ainun', deskDivision: 'MEDIA SOSIAL',
        lockedRole: 'Media sosial: posting ke Facebook, Instagram, dan sejenisnya (Tahap 1 Aktif)',
        defaultKeywords: 'fb:, ig:, tiktok:, posting', hasWebhook: true, isSocialFolderAgent: true, defaultActive: true, statusIcon: '📣',
        screenType: 'dash', shirtColor: 0x0284c7, tieColor: 0x1a73e8, hasTie: false, hasGlasses: false,
        pantsColor: 0x1e293b, skinColor: 0xedd0be, hairColor: 0x292524, deskPos: { x: -6.75, z: 3.25 }
      },
      {
        code: 'TLS', id: 'TLS', headName: 'Siti', deskDivision: 'PENULIS & SHEETS',
        lockedRole: 'Penulis: mencari dan merancang ide, menulis naskah dan keterangan, mencatat ke Google Sheets',
        defaultKeywords: 'ide:, tulis:, catat:', hasWebhook: true, defaultActive: true, statusIcon: '✍️',
        screenType: 'list', shirtColor: 0x4f46e5, tieColor: 0x881337, hasTie: false, hasGlasses: true,
        pantsColor: 0x334155, skinColor: 0xedd0be, hairColor: 0x271c19, deskPos: { x: -9.45, z: 3.25 }
      },
      {
        code: 'ANL', id: 'ANL', headName: 'Rina', deskDivision: 'ANALISA & EDITOR',
        lockedRole: 'Analisa dan pemeriksa: tren naik dan turun, editor, quality control sebelum diserahkan ke pemilik',
        defaultKeywords: 'tren:, edit teks:, edit gambar:, edit video:, edit:, cek:', hasWebhook: true, defaultActive: true, statusIcon: '🔍',
        screenType: 'check', shirtColor: 0x9333ea, tieColor: 0x064e3b, hasTie: false, hasGlasses: true,
        pantsColor: 0x1e293b, skinColor: 0xdfb18c, hairColor: 0x1c1917, deskPos: { x: -9.45, z: 0.45 }
      },
      {
        code: 'GBR', id: 'GBR', headName: 'Maya', displayLabel: 'MAYA (PEMBUAT GAMBAR)', roleTitle: 'Maya — Pembuat Gambar', deskDivision: 'PEMBUAT GAMBAR',
        lockedRole: 'Membuat gambar & aset visual promosi',
        defaultKeywords: 'gambar:', hasWebhook: true, defaultActive: true, statusIcon: '🎨',
        screenType: 'art', shirtColor: 0xeab308, tieColor: 0x38bdf8, hasTie: false, hasGlasses: false,
        pantsColor: 0x0f172a, skinColor: 0xe0b18c, hairColor: 0x18181b, deskPos: { x: -6.75, z: 0.45 }
      },
      {
        code: 'PRD', id: 'PRD', headName: 'Budi', deskDivision: 'PRODUKSI',
        lockedRole: 'Produksi: merakit naskah, gambar, dan suara menjadi konten jadi (video manual di CapCut)',
        defaultKeywords: 'produksi:', hasWebhook: true, defaultActive: true, statusIcon: '🎬',
        screenType: 'chart', shirtColor: 0x16a34a, tieColor: 0xf59e0b, hasTie: true, hasGlasses: true,
        pantsColor: 0x1e293b, skinColor: 0xd4a373, hairColor: 0x18181b, deskPos: { x: -4.05, z: 3.25 }
      },
      {
        code: 'LN1', id: 'LN1', headName: 'Staf Cadangan', deskDivision: 'DIISI NANTI',
        lockedRole: 'Staf cadangan tambahan (diisi nanti sesuai kebutuhan)',
        defaultKeywords: '', hasWebhook: true, defaultActive: false, statusIcon: '🧩',
        screenType: 'list', shirtColor: 0xf97316, tieColor: 0x1e293b, hasTie: true, hasGlasses: false,
        pantsColor: 0x1e293b, skinColor: 0xedd0be, hairColor: 0x292524, deskPos: { x: -1.35, z: 3.25 }
      }
    ];

    const STAFF_PACK_KEY_PREFIX = 'ai_agent_cecep_pack_';
    let staffPacks = {};

    function createDefaultPackForStaff(staff) {
      const urls = staff.isSocialFolderAgent
        ? [
            { id: 'folder_a', label: 'Folder A (Facebook Page)', keyword: 'folder a', url: '', active: true },
            { id: 'folder_b', label: 'Folder B (Facebook Page)', keyword: 'folder b', url: '', active: true },
            { id: 'folder_c', label: 'Folder C (Facebook Page)', keyword: 'folder c', url: '', active: false }
          ]
        : [{ id: 'utama', label: 'Webhook Utama (' + staff.headName + ')', keyword: '', url: '', active: staff.defaultActive }];
      return {
        code: staff.code, headName: staff.headName, deskDivision: staff.deskDivision, deskBadge: '',
        keywords: staff.defaultKeywords, active: staff.defaultActive, apiKey: '',
        shortcutName: staff.code === 'PRD' ? 'Buka CapCut' : (staff.code === 'TLS' ? 'Buka Google Sheets' : ''),
        shortcutUrl: staff.code === 'PRD' ? 'https://www.capcut.com' : (staff.code === 'TLS' ? 'https://docs.google.com/spreadsheets' : ''),
        payloadTemplate: DEFAULT_PAYLOAD_TEMPLATE, urls
      };
    }

    function isStaffActive(code) {
      const pack = staffPacks[code];
      return Boolean(pack && pack.active !== false);
    }
    function countActiveStaff() {
      return STAFF_CONFIG.filter(s => isStaffActive(s.code)).length;
    }
    function canStaffCallNetwork(code) {
      return Boolean(runtimeConfig.powerOn && isStaffActive(code));
    }
    function updateStaffActiveBadge() {
      let el = document.getElementById('staffActiveStrip');
      if (!el) {
        const anchor = document.getElementById('folderQuickStrip');
        if (!anchor || !anchor.parentElement) return;
        el = document.createElement('span');
        el.id = 'staffActiveStrip';
        anchor.parentElement.insertBefore(el, anchor);
      }
      const n = countActiveStaff();
      const total = STAFF_CONFIG.length;
      el.textContent = `${n}/${total} ON`;
      el.className = 'bg-slate-900/70 border';
      if (n === 0) el.classList.add('text-rose-200', 'border-rose-700/60', 'bg-rose-900/70');
      else if (n < total) el.classList.add('text-amber-200', 'border-amber-700/50', 'bg-amber-900/60');
      else el.classList.add('text-emerald-200', 'border-emerald-700/50', 'bg-emerald-900/60');
    }

    function updateFolderQuickStrip() {
      const strip = document.getElementById('folderQuickStrip');
      if (!strip) return;
      const sosPack = staffPacks['SOS'];
      if (!sosPack || !Array.isArray(sosPack.urls)) return;
      strip.textContent = sosPack.urls.map((u, i) => `${String.fromCharCode(65 + i)}:${u.active ? 'ON' : 'OFF'}`).join(' · ');
    }

    function loadAllStaffPacks() {
      STAFF_CONFIG.forEach((staff) => {
        const def = createDefaultPackForStaff(staff);
        try {
          const raw = localStorage.getItem(STAFF_PACK_KEY_PREFIX + staff.code);
          if (raw) {
            const parsed = JSON.parse(raw);
            staffPacks[staff.code] = Object.assign({}, def, parsed);
            if (!Array.isArray(staffPacks[staff.code].urls) || staffPacks[staff.code].urls.length === 0) {
              staffPacks[staff.code].urls = def.urls;
            }
          } else {
            staffPacks[staff.code] = def;
          }
        } catch (e) {
          staffPacks[staff.code] = def;
        }
        if (staff.code === 'GBR') {
          staffPacks.GBR.headName = 'Maya';
          staffPacks.GBR.deskDivision = 'PEMBUAT GAMBAR';
        }
        staff.headName = staffPacks[staff.code].headName || staff.headName;
        staff.deskDivision = staffPacks[staff.code].deskDivision || staff.deskDivision;
      });
      updateFolderQuickStrip();
    }

    const PC_DOCK_STAFF_CODES = ['CEC', 'ADM', 'SOS', 'TLS', 'GBR', 'ANL', 'PRD', 'LN1'];

    function renderPcStaffDock() {
      const list = document.getElementById('pcStaffList');
      if (!list) return;
      list.innerHTML = PC_DOCK_STAFF_CODES.map((code) => {
        const staff = STAFF_CONFIG.find((item) => item.code === code);
        const pack = staffPacks[code] || {};
        if (!staff) return '';
        const active = pack.active !== false;
        const name = pack.headName || staff.headName;
        return `
          <div class="pc-staff-item" data-pc-focus="${code}">
            <div class="pc-staff-head">
              <button type="button" class="pc-staff-profile" data-pc-focus-btn="${code}" title="Pilih ${escapeHtml(name)}">
                <span class="pc-staff-name">${escapeHtml(name)}</span>
              </button>
              <button type="button" class="pc-staff-power ${active ? 'is-on' : 'is-off'}" data-pc-toggle="${code}" aria-pressed="${active ? 'true' : 'false'}" aria-label="${active ? 'Matikan' : 'Hidupkan'} ${escapeHtml(name)}">${active ? 'ON' : 'OFF'}</button>
            </div>
            <button type="button" class="pc-staff-avatar" data-pc-focus-btn="${code}" title="Pilih ${escapeHtml(name)}" aria-label="Pilih ${escapeHtml(name)}">
              ${pack.photoDataUrl && /^data:image\//i.test(pack.photoDataUrl)
                ? `<img src="${pack.photoDataUrl}" alt="Foto ${escapeHtml(name)}" />`
                : `<span aria-hidden="true">${escapeHtml(getStaffIcon(code))}</span>`}
            </button>
          </div>`;
      }).join('');
      renderStaffPhotoSettings();
    }

    /* Foto profil staf diatur dari Pengaturan (bukan dari tombol + di dock). */
    function renderStaffPhotoSettings() {
      const box = document.getElementById('psStaffPhotoCard');
      if (!box) return;
      box.innerHTML = PC_DOCK_STAFF_CODES.map((code) => {
        const staff = STAFF_CONFIG.find((item) => item.code === code);
        const pack = staffPacks[code] || {};
        if (!staff) return '';
        const name = pack.headName || staff.headName;
        const has = pack.photoDataUrl && /^data:image\//i.test(pack.photoDataUrl);
        return `<div class="ps-photo-row">
          <span class="ps-photo-thumb" aria-hidden="true">${has ? `<img src="${pack.photoDataUrl}" alt="" />` : escapeHtml(getStaffIcon(code))}</span>
          <span>${escapeHtml(name)}</span>
          <button type="button" class="ps-photo-btn" data-ps-photo="${code}">${has ? 'Ganti' : 'Pilih foto'}</button>
          ${has ? `<button type="button" class="ps-photo-btn" data-ps-photo-del="${code}">Hapus</button>` : ''}
        </div>`;
      }).join('');
    }

    function togglePcDockStaff(code) {
      const pack = staffPacks[code];
      if (!pack) return;
      const nextActive = !isStaffActive(code);
      pack.active = nextActive;
      if (!nextActive) {
        abortStaffNet(code);
        if (Array.isArray(pack.urls)) pack.urls.forEach((u) => { u.active = false; });
      }
      saveStaffPack(code);
      updateStaffActiveBadge();
      updateFolderQuickStrip();
      if (!nextActive) {
        if (!STAFF_CONFIG.some((staff) => isStaffActive(staff.code))) {
          runtimeConfig.powerOn = false; persistProfilePrefs(); syncProfileHeaderUI();
        }
        addLog(`Jaringan ${pack.headName} (${code}) diputus (OFF) dari panel bawah.`);
        showToast(`${pack.headName} OFF — jaringan staf diputus.`);
      } else {
        runtimeConfig.powerOn = true; persistProfilePrefs(); syncProfileHeaderUI();
        addLog(`${pack.headName} (${code}) diaktifkan (ON) dari panel bawah.`);
        showToast(`${pack.headName} ON.`);
      }
      if (typeof agentUrlModal !== 'undefined' && agentUrlModal && !agentUrlModal.classList.contains('hidden')) renderAgentUrlRows();
      renderPcStaffDock();
      if (typeof activePanel !== 'undefined' && activePanel === 'workspace') renderDrawer();
    }

    function saveStaffPack(code) {
      try { localStorage.setItem(STAFF_PACK_KEY_PREFIX + code, JSON.stringify(staffPacks[code])); } catch (e) {}
      if (code === 'SOS') updateFolderQuickStrip();
      renderPcStaffDock();
    }

    loadAllStaffPacks();
    if (staffPacks.ADM && staffPacks.ADM.headName === 'Admin AI') { staffPacks.ADM.headName = 'Admin'; saveStaffPack('ADM'); }
    updateStaffActiveBadge();
    renderPcStaffDock();
    const pcStaffPhotoInput = document.getElementById('pcStaffPhotoInput');
    let pcStaffPhotoTarget = null;
    document.getElementById('pcStaffList')?.addEventListener('click', (event) => {
      const toggle = event.target.closest('[data-pc-toggle]');
      if (toggle) {
        event.stopPropagation();
        togglePcDockStaff(toggle.dataset.pcToggle);
        return;
      }
      const photo = event.target.closest('[data-pc-photo]');
      if (photo) {
        event.stopPropagation();
        pcStaffPhotoTarget = photo.dataset.pcPhoto;
        if (pcStaffPhotoInput) {
          pcStaffPhotoInput.value = '';
          pcStaffPhotoInput.click();
        }
        return;
      }
      const profile = event.target.closest('[data-pc-focus-btn]');
      if (profile) {
        const ag = agents.find((item) => item.staff.code === profile.dataset.pcFocusBtn);
        if (ag && typeof focusOnAgent === 'function') focusOnAgent(ag);
      }
    });
    document.getElementById('psStaffPhotoCard')?.addEventListener('click', (event) => {
      const del = event.target.closest('[data-ps-photo-del]');
      if (del) {
        const code = del.dataset.psPhotoDel;
        const pack = staffPacks[code];
        if (!pack) return;
        pack.photoDataUrl = '';
        saveStaffPack(code);
        renderPcStaffDock();
        showToast(`Foto ${pack.headName || code} dihapus.`);
        return;
      }
      const pick = event.target.closest('[data-ps-photo]');
      if (pick) {
        pcStaffPhotoTarget = pick.dataset.psPhoto;
        if (pcStaffPhotoInput) { pcStaffPhotoInput.value = ''; pcStaffPhotoInput.click(); }
      }
    });
    pcStaffPhotoInput?.addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      const code = pcStaffPhotoTarget;
      pcStaffPhotoTarget = null;
      if (!file || !code || !file.type || !file.type.startsWith('image/')) return;
      compressImageFileToDataUrl(file, 320, (dataUrl) => {
        const pack = staffPacks[code];
        if (!pack) return;
        pack.photoDataUrl = dataUrl;
        saveStaffPack(code);
        renderPcStaffDock();
        showToast(`Foto ${pack.headName || code} berhasil diperbarui.`);
      }, 'image/jpeg', 0.78);
    });
