/* 5. Menu admin: kartu lipat per staf, kuota Make, profil */
    /* =========================================================================
       5. MENU ADMIN: KARTU LIPAT PER STAF & PENGHITUNG OPERASI MAKE
       ========================================================================= */
    const agentUrlModal = document.getElementById('agentUrlModal');
    const agentUrlRows = document.getElementById('agentUrlRows');
    const agentUrlSavedState = document.getElementById('agentUrlSavedState');
    let expandedCardCode = 'SOS';

    function decrementMakeQuota() {
      runtimeConfig.makeQuota = Math.max(0, (Number(runtimeConfig.makeQuota) || 0) - 1);
      persistProfilePrefs();
      const qInp = document.getElementById('makeQuotaInput');
      if (qInp) qInp.value = runtimeConfig.makeQuota;
      if (runtimeConfig.makeQuota <= 15) {
        showToast(`Peringatan: Sisa kuota operasi Make tinggal ${runtimeConfig.makeQuota}.`);
      }
    }

    document.getElementById('makeQuotaInput').addEventListener('change', (e) => {
      runtimeConfig.makeQuota = Math.max(0, parseInt(e.target.value, 10) || 0);
      persistProfilePrefs();
    });

    document.getElementById('copyMakeGuideBtn').addEventListener('click', () => {
      const sample = JSON.stringify({
        status: 'berhasil',
        pesan: 'Postingan terkirim ke Halaman Facebook',
        id_postingan: '123456789012345',
        file: 'promo-kasir-01.jpg'
      }, null, 2);
      if (navigator.clipboard) navigator.clipboard.writeText(sample).catch(() => {});
      showToast('Contoh JSON balasan Webhook Response Make disalin ke clipboard!');
    });

    function setAgentUrlSaveState(message, isSaved = false) {
      agentUrlSavedState.textContent = message;
      agentUrlSavedState.className = 'text-[10px] ' + (isSaved ? 'text-emerald-300' : 'text-amber-300');
    }

    function syncBackendLockUI() {
      const badge = document.getElementById('backendLockBadge');
      const btn = document.getElementById('toggleBackendLockBtn');
      if (runtimeConfig.backendLocked) {
        badge.textContent = 'Terkunci';
        badge.className = 'text-emerald-300';
        btn.textContent = 'Buka Kunci Edit';
        btn.className = 'px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-[11px]';
      } else {
        badge.textContent = 'Terbuka (Mode Edit)';
        badge.className = 'text-amber-300';
        btn.textContent = 'Kunci Sekarang';
        btn.className = 'px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px]';
      }
    }

    function renderAgentUrlRows() {
      agentUrlRows.innerHTML = '';
      syncBackendLockUI();
      const locked = runtimeConfig.backendLocked;

      STAFF_CONFIG.forEach((staff) => {
        const pack = staffPacks[staff.code];
        const isOpen = expandedCardCode === staff.code;
        const card = document.createElement('div');
        card.className = 'agent-char-card';
        const canRemoveUrl = staff.hasWebhook && !staff.isSocialFolderAgent && pack.urls.length > 1;

        const urlRowsHtml = staff.hasWebhook
          ? pack.urls.map((u, idx) => `
              <div class="p-2.5 rounded-xl bg-slate-950/90 border border-slate-700/90 space-y-1.5">
                <div class="flex flex-wrap items-center justify-between gap-1.5">
                  <span class="text-[11px] font-bold text-sky-300">${escapeHtml(u.label)}</span>
                  <div class="flex items-center gap-1.5">
                    <button type="button" data-action="test-url" data-code="${staff.code}" data-uidx="${idx}" class="px-2 py-0.5 rounded bg-sky-700 hover:bg-sky-600 text-white text-[10px] font-bold">Uji Koneksi</button>
                    <button type="button" data-action="toggle-url" data-code="${staff.code}" data-uidx="${idx}" ${locked ? 'disabled' : ''} class="${u.active ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'} disabled:opacity-60 px-2 py-0.5 rounded text-[10px] font-extrabold">${u.active ? 'ON' : 'OFF'}</button>
                    ${canRemoveUrl && idx > 0 ? `<button type="button" data-action="remove-url" data-code="${staff.code}" data-uidx="${idx}" ${locked ? 'disabled' : ''} class="px-2 py-0.5 rounded bg-rose-700 hover:bg-rose-600 disabled:opacity-50 text-white text-[10px] font-extrabold" title="Kurangi kolom URL ini">- URL</button>` : ''}
                  </div>
                </div>
                <input type="url" id="urlField_${staff.code}_${idx}" value="${escapeHtml(u.url)}" ${locked ? 'disabled' : ''} placeholder="https://hook.eu2.make.com/..." class="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-white disabled:opacity-60 focus:outline-none focus:border-sky-400" />
              </div>
            `).join('')
          : `<div class="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400">Peran ini menggunakan <b>API Key Penyedia AI</b> di Menu Profil (tidak memerlukan URL webhook Make).</div>`;

        card.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <button type="button" data-action="accordion" data-code="${staff.code}" class="flex items-center gap-2 text-left min-w-0 flex-1">
              <span class="text-base">${escapeHtml(getStaffIcon(staff.code))}</span>
              <div class="min-w-0">
                <div class="text-xs font-extrabold text-white truncate">${escapeHtml(pack.headName)} <span class="text-sky-300 font-semibold">(${escapeHtml(pack.deskDivision)})</span></div>
                <div class="text-[10px] text-slate-400 truncate">${escapeHtml(staff.lockedRole)}</div>
              </div>
            </button>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-action="locate" data-code="${staff.code}" class="rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 px-2 py-1 text-[10px] font-extrabold">Sorot</button>
              <button type="button" data-action="toggle-staff" data-code="${staff.code}" ${locked ? 'disabled' : ''} class="${pack.active ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'} disabled:opacity-60 rounded-lg px-2 py-1 text-[10px] font-extrabold">${pack.active ? 'Aktif' : 'Mati'}</button>
              <button type="button" data-action="accordion" data-code="${staff.code}" class="px-2 py-1 rounded-lg bg-slate-800 text-slate-200 text-[10px] font-bold">${isOpen ? '▲ Lipat' : '▼ Buka'}</button>
            </div>
          </div>

          <div class="${isOpen ? 'mt-3 pt-3 border-t border-slate-700/80 space-y-3' : 'hidden'}">
            <div>
              <label class="block text-[10px] font-bold text-amber-300 mb-1">Tugas / Peran Terkunci</label>
              <input type="text" readonly value="${escapeHtml(staff.lockedRole)}" class="w-full rounded-lg border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 text-[11px] text-slate-300 cursor-not-allowed" />
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label class="block text-[10px] text-slate-400 mb-1">Nama Tampil</label>
                <input type="text" id="nameInp_${staff.code}" maxlength="24" value="${escapeHtml(pack.headName)}" ${locked ? 'disabled' : ''} class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white disabled:opacity-60" />
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-1">Jabatan Tampil</label>
                <input type="text" id="roleInp_${staff.code}" maxlength="28" value="${escapeHtml(pack.deskDivision)}" ${locked ? 'disabled' : ''} class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white disabled:opacity-60" />
              </div>
            </div>
            <div>
              <label class="block text-[10px] text-sky-300 mb-1">Placeholder Belakang Komputer (Hitam-Putih Minimalis)</label>
              <textarea id="badgeInp_${staff.code}" rows="2" maxlength="90" ${locked ? 'disabled' : ''} placeholder="Ketik teks/emoji... Tekan Enter untuk baris baru" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white disabled:opacity-60 resize-y">${escapeHtml(pack.deskBadge || '')}</textarea>
            </div>
            <div>
              <label class="block text-[10px] text-slate-400 mb-1">Kata Kunci Pemicu (pisahkan dengan koma)</label>
              <input type="text" id="kwInp_${staff.code}" value="${escapeHtml(pack.keywords || '')}" ${locked ? 'disabled' : ''} placeholder="Contoh: fb:, ig:, tiktok:" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-mono text-sky-200 disabled:opacity-60" />
            </div>
            <div class="space-y-2">
              <div class="flex flex-wrap items-center justify-between gap-1.5">
                <span class="text-[10px] font-bold uppercase tracking-wider text-sky-300">Alamat Webhook Otomasi (Make / n8n / Zapier)</span>
                ${staff.hasWebhook && !staff.isSocialFolderAgent ? `
                  <div class="flex items-center gap-1.5">
                    ${pack.urls.length > 1 ? `<button type="button" data-action="remove-last-url" data-code="${staff.code}" ${locked ? 'disabled' : ''} class="px-2 py-0.5 rounded bg-rose-700/80 hover:bg-rose-600 text-white text-[10px] font-bold disabled:opacity-50">- Kurangi URL</button>` : ''}
                    <button type="button" data-action="add-url" data-code="${staff.code}" ${locked ? 'disabled' : ''} class="px-2 py-0.5 rounded bg-emerald-700/80 hover:bg-emerald-600 text-white text-[10px] font-bold disabled:opacity-50">+ Tambah Baris URL</button>
                  </div>` : ''}
              </div>
              ${urlRowsHtml}
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
              <div>
                <label class="block text-[10px] text-slate-400 mb-1">Nama Tombol Pintasan</label>
                <input type="text" id="scName_${staff.code}" value="${escapeHtml(pack.shortcutName || '')}" ${locked ? 'disabled' : ''} placeholder="Misal: CapCut / Canva" class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white disabled:opacity-60" />
              </div>
              <div>
                <label class="block text-[10px] text-slate-400 mb-1">Link Tujuan Pintasan</label>
                <input type="url" id="scUrl_${staff.code}" value="${escapeHtml(pack.shortcutUrl || '')}" ${locked ? 'disabled' : ''} placeholder="https://..." class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white disabled:opacity-60" />
              </div>
              <div>
                ${pack.shortcutUrl ? `<a href="${escapeHtml(pack.shortcutUrl)}" target="_blank" rel="noopener noreferrer" class="w-full py-1.5 px-3 rounded-lg bg-sky-700 hover:bg-sky-600 text-white font-bold text-xs flex items-center justify-center gap-1">${escapeHtml(pack.shortcutName || 'Buka Link')}</a>` : `<div class="py-1.5 px-2.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px] text-slate-500 text-center">Isi link pintasan</div>`}
              </div>
            </div>
            ${(() => {
              const matchingSkills = AGENT_SKILLS_L1.filter((sk) => sk.staffCode === staff.code);
              if (!matchingSkills.length) return '';
              const customL2 = getCustomSkillsL2Map();
              return matchingSkills.map((sk) => {
                const currentL2 = customL2[sk.id] || AGENT_SKILLS_L2[sk.id] || '';
                return `
                  <details class="rounded-xl bg-slate-950/80 border border-sky-500/30 p-2.5">
                    <summary class="cursor-pointer text-[11px] font-bold text-sky-300">Metadata Skill L2: ${escapeHtml(sk.agent)} (${escapeHtml(sk.id)})</summary>
                    <div class="mt-1.5 text-[10px] text-slate-400">Kata kunci L1: <span class="font-mono text-sky-200">${escapeHtml(sk.keywords.join(', '))}</span></div>
                    <textarea id="skillL2Inp_${sk.id}" rows="4" ${locked ? 'disabled' : ''} class="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-[11px] text-slate-100 disabled:opacity-60">${escapeHtml(currentL2)}</textarea>
                  </details>`;
              }).join('');
            })()}
            <details class="rounded-xl bg-slate-950/70 border border-slate-800 p-2.5">
              <summary class="cursor-pointer text-[11px] font-bold text-slate-300">Format Pesan JSON ke Webhook (Dapat Diedit)</summary>
              <textarea id="tplInp_${staff.code}" rows="5" ${locked ? 'disabled' : ''} class="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-[11px] font-mono text-emerald-200 disabled:opacity-60">${escapeHtml(pack.payloadTemplate || DEFAULT_PAYLOAD_TEMPLATE)}</textarea>
            </details>
            <div class="flex items-center justify-between pt-1">
              <button type="button" data-action="reset-staff" data-code="${staff.code}" ${locked ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-950/50 disabled:opacity-50 text-[11px] font-bold">Reset Staf Ini</button>
              <button type="button" data-action="save-staff" data-code="${staff.code}" ${locked ? 'disabled' : ''} class="px-4 py-1.5 rounded-lg bg-[#1a73e8] hover:bg-blue-600 disabled:opacity-50 text-white text-xs font-extrabold">Simpan Kartu ${escapeHtml(pack.headName)}</button>
            </div>
          </div>`;
        agentUrlRows.appendChild(card);
      });
    }

    function readCardInputsIntoPack(code) {
      const staff = STAFF_CONFIG.find((s) => s.code === code);
      const pack = staffPacks[code];
      if (!staff || !pack) return;
      const nm = document.getElementById(`nameInp_${code}`)?.value.trim();
      const rl = document.getElementById(`roleInp_${code}`)?.value.trim();
      const bg = document.getElementById(`badgeInp_${code}`)?.value;
      const kw = document.getElementById(`kwInp_${code}`)?.value.trim();
      const scN = document.getElementById(`scName_${code}`)?.value.trim();
      const scU = document.getElementById(`scUrl_${code}`)?.value.trim();
      const tpl = document.getElementById(`tplInp_${code}`)?.value.trim();

      if (nm) { pack.headName = nm.slice(0, 24); staff.headName = pack.headName; }
      if (rl) { pack.deskDivision = rl.slice(0, 28); staff.deskDivision = pack.deskDivision; }
      pack.deskBadge = (bg || '').trim().slice(0, 90);
      pack.keywords = kw || '';
      pack.shortcutName = scN || '';
      pack.shortcutUrl = scU || '';
      if (tpl) pack.payloadTemplate = tpl;

      if (staff.hasWebhook) {
        pack.urls.forEach((u, idx) => {
          const inp = document.getElementById(`urlField_${code}_${idx}`);
          if (inp) u.url = inp.value.trim();
        });
      }
      AGENT_SKILLS_L1.filter((sk) => sk.staffCode === code).forEach((sk) => {
        const l2El = document.getElementById(`skillL2Inp_${sk.id}`);
        if (l2El) saveCustomSkillL2(sk.id, l2El.value);
      });

      if (typeof applyStaffLabel === 'function') applyStaffLabel(staff);
      if (typeof updateDeskBackPlaceholder === 'function') updateDeskBackPlaceholder(staff.code, pack.deskBadge);
      saveStaffPack(code);
    }

    agentUrlRows.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const code = btn.dataset.code;
      const uidx = Number(btn.dataset.uidx);
      const staff = STAFF_CONFIG.find((s) => s.code === code);
      const pack = staffPacks[code];

      if (action === 'accordion') {
        expandedCardCode = (expandedCardCode === code) ? '' : code;
        renderAgentUrlRows();
      } else if (action === 'locate') {
        const ag = typeof agents !== 'undefined' ? agents.find((a) => a.staff.code === code) : null;
        if (ag) { closeAgentUrlSettings(); if (typeof focusOnAgent === 'function') focusOnAgent(ag); }
      } else if (action === 'toggle-staff') {
        pack.active = !pack.active;
        if (!pack.active) abortStaffNet(code);
        if (countActiveStaff() === 0) abortAllNet();
        enforceWebhookModeOff();
        if (!pack.active && Array.isArray(pack.urls)) pack.urls.forEach(u => { u.active = false; });
        saveStaffPack(code);
        renderAgentUrlRows();
        updateStaffActiveBadge();
        updateFolderQuickStrip();
        const status = pack.active ? 'AKTIF' : 'OFF';
        setAgentUrlSaveState(`${pack.headName}: ${status}`, true);
        showToast(`${pack.headName} → ${status}${!pack.active ? ' (semua webhook ikut OFF)' : ''}`);
      } else if (action === 'toggle-url') {
        pack.urls[uidx].active = !pack.urls[uidx].active;
        saveStaffPack(code);
        renderAgentUrlRows();
      } else if (action === 'add-url') {
        readCardInputsIntoPack(code);
        const n = pack.urls.length + 1;
        pack.urls.push({ id: 'tugas_' + n, label: `Webhook Tugas #${n}`, keyword: '', url: '', active: true });
        saveStaffPack(code);
        renderAgentUrlRows();
      } else if (action === 'remove-url') {
        if (pack.urls.length > 1) {
          readCardInputsIntoPack(code); pack.urls.splice(uidx, 1); saveStaffPack(code); renderAgentUrlRows();
          showToast('Kolom URL dikurangi.');
        }
      } else if (action === 'remove-last-url') {
        if (pack.urls.length > 1) {
          readCardInputsIntoPack(code); pack.urls.pop(); saveStaffPack(code); renderAgentUrlRows();
          showToast('Kolom URL terakhir dihapus.');
        }
      } else if (action === 'save-staff') {
        readCardInputsIntoPack(code); renderAgentUrlRows();
        setAgentUrlSaveState(`Paket ${pack.headName} tersimpan`, true);
        showToast(`Paket data ${pack.headName} berhasil disimpan.`);
      } else if (action === 'reset-staff') {
        staffPacks[code] = createDefaultPackForStaff(staff);
        staff.headName = staffPacks[code].headName;
        staff.deskDivision = staffPacks[code].deskDivision;
        if (typeof applyStaffLabel === 'function') applyStaffLabel(staff);
        if (typeof updateDeskBackPlaceholder === 'function') updateDeskBackPlaceholder(code, '');
        saveStaffPack(code);
        renderAgentUrlRows();
        showToast(`Kartu ${staff.headName} direset ke bawaan.`);
      } else if (action === 'test-url') {
        const inp = document.getElementById(`urlField_${code}_${uidx}`);
        const testUrl = (inp ? inp.value.trim() : pack.urls[uidx]?.url) || '';
        if (!testUrl) return showToast('Isi kolom URL terlebih dahulu sebelum uji koneksi.');
        if (!pack.urls[uidx].active) return showToast(`Saklar ${pack.urls[uidx].label} sedang OFF.`);
        btn.textContent = 'Menguji...';
        btn.disabled = true;
        await testWebhookConnection(staff, pack.urls[uidx], testUrl);
        btn.textContent = 'Uji Koneksi';
        btn.disabled = false;
      }
    });

    document.getElementById('adminModalHeaderTitleInput').addEventListener('input', (e) => {
      runtimeConfig.adminModalTitle = e.target.value; persistProfilePrefs();
    });
    document.getElementById('adminModalHeaderSubInput').addEventListener('input', (e) => {
      runtimeConfig.adminModalSub = e.target.value; persistProfilePrefs();
    });

    document.getElementById('exportStaffPackBtn').addEventListener('click', () => {
      const exportData = {};
      STAFF_CONFIG.forEach((s) => {
        const clone = JSON.parse(JSON.stringify(staffPacks[s.code]));
        delete clone.apiKey;
        exportData[s.code] = clone;
      });
      exportData.__staffEmoji = { ...(runtimeConfig.staffEmoji || {}) };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `paket-staf-ai-cecep-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      showToast('Paket staf diekspor (tanpa API Key).');
    });

    document.getElementById('importStaffPackBtn').addEventListener('click', () => document.getElementById('importStaffPackInput').click());
    document.getElementById('importStaffPackInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target.result);
          STAFF_CONFIG.forEach((s) => {
            if (imported[s.code]) {
              const keepKey = staffPacks[s.code]?.apiKey || '';
              staffPacks[s.code] = Object.assign({}, createDefaultPackForStaff(s), imported[s.code], { apiKey: keepKey });
              s.headName = staffPacks[s.code].headName;
              s.deskDivision = staffPacks[s.code].deskDivision;
              if (typeof applyStaffLabel === 'function') applyStaffLabel(s);
              if (typeof updateDeskBackPlaceholder === 'function') updateDeskBackPlaceholder(s.code, staffPacks[s.code].deskBadge);
              saveStaffPack(s.code);
            }
          });
          if (imported.__staffEmoji && typeof imported.__staffEmoji === 'object') {
            const clean = {};
            Object.entries(imported.__staffEmoji).forEach(([k, v]) => {
              const em = sanitizeStaffEmoji(v);
              if (em && STAFF_CONFIG.some((x) => x.code === k)) clean[k] = em;
            });
            runtimeConfig.staffEmoji = clean;
            persistProfilePrefs();
            if (typeof refreshStaffEmojiVisuals === 'function') refreshStaffEmojiVisuals();
          }
          renderAgentUrlRows();
          showToast('Paket staf berhasil diimpor!');
        } catch (err) { showToast('File JSON paket staf tidak valid.'); }
      };
      reader.readAsText(file);
    });

    function openAgentUrlSettings() {
      if (typeof closeAllOverlaysExcept === 'function') closeAllOverlaysExcept('agentUrlModal');
      document.getElementById('adminModalHeaderTitleInput').value = runtimeConfig.adminModalTitle || '';
      document.getElementById('adminModalHeaderSubInput').value = runtimeConfig.adminModalSub || '';
      document.getElementById('makeQuotaInput').value = runtimeConfig.makeQuota ?? 98;
      renderAgentUrlRows();
      updateStaffActiveBadge();
      agentUrlModal.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }
    function closeAgentUrlSettings() { agentUrlModal.classList.add('hidden'); }

    document.getElementById('toggleBackendLockBtn').addEventListener('click', () => {
      runtimeConfig.backendLocked = !runtimeConfig.backendLocked;
      persistProfilePrefs();
      renderAgentUrlRows();
      showToast(runtimeConfig.backendLocked ? 'Konfigurasi dikunci.' : 'Kunci dibuka — silakan ubah data staf.');
    });

    document.getElementById('openAgentUrlSettings').addEventListener('click', openAgentUrlSettings);
    document.getElementById('focusOpenUrlCfgBtn').addEventListener('click', openAgentUrlSettings);
    document.getElementById('closeAgentUrlSettings').addEventListener('click', closeAgentUrlSettings);
    document.getElementById('closeAgentUrlSettingsBottom').addEventListener('click', closeAgentUrlSettings);

    document.getElementById('saveAllAgentUrls').addEventListener('click', () => {
      STAFF_CONFIG.forEach((s) => {
        if (expandedCardCode === s.code) readCardInputsIntoPack(s.code);
        else saveStaffPack(s.code);
      });
      runtimeConfig.backendLocked = true;
      persistProfilePrefs();
      renderAgentUrlRows();
      setAgentUrlSaveState('Semua paket staf tersimpan & dikunci', true);
      showToast('Semua konfigurasi staf disimpan & dikunci.');
    });

    document.getElementById('disableAllUrlsBtn').addEventListener('click', async () => {
      if (!(await askConfirmDialog({ title: 'Matikan semua 8 staf?', message: 'Tidak akan ada panggilan API atau Webhook sampai diaktifkan kembali.', okText: 'Matikan', danger: true }))) return;
      STAFF_CONFIG.forEach(s => {
        const pack = staffPacks[s.code];
        if (!pack) return;
        pack.active = false;
        if (Array.isArray(pack.urls)) pack.urls.forEach(u => { u.active = false; });
        saveStaffPack(s.code);
      });
      runtimeConfig.powerOn = false;
      abortAllNet();
      enforceWebhookModeOff();
      persistProfilePrefs();
      syncProfileHeaderUI();
      renderAgentUrlRows();
      updateFolderQuickStrip();
      updateStaffActiveBadge();
      setAgentUrlSaveState('Semua staf DIMATIKAN', true);
      showToast('Semua 8 staf OFF. Tidak ada panggilan jaringan keluar.');
    });

    /* Pengaturan Profil, Skala 3D & Model AI */
    const boardScaleRange = document.getElementById('boardScaleRange');
    const deskBadgeScaleRange = document.getElementById('deskBadgeScaleRange');

    function updateScaleLabels() {
      document.getElementById('boardScaleLabel').textContent = `Ukuran: ${Math.round((runtimeConfig.boardScale || 1) * 100)}%`;
      document.getElementById('deskBadgeScaleLabel').textContent = `Ukuran: ${Math.round((runtimeConfig.deskBadgeScale || 1) * 100)}%`;
    }

    boardScaleRange.addEventListener('input', (e) => {
      runtimeConfig.boardScale = parseFloat(e.target.value) || 1.0;
      updateScaleLabels();
      if (typeof applyBoardAndPlaceholderScales === 'function') applyBoardAndPlaceholderScales();
    });
    document.querySelectorAll('.bscale-preset').forEach((b) => {
      b.addEventListener('click', () => {
        runtimeConfig.boardScale = parseFloat(b.dataset.bscale) || 1.0;
        boardScaleRange.value = runtimeConfig.boardScale;
        updateScaleLabels();
        if (typeof applyBoardAndPlaceholderScales === 'function') applyBoardAndPlaceholderScales();
      });
    });

    deskBadgeScaleRange.addEventListener('input', (e) => {
      runtimeConfig.deskBadgeScale = parseFloat(e.target.value) || 1.0;
      updateScaleLabels();
      if (typeof applyBoardAndPlaceholderScales === 'function') applyBoardAndPlaceholderScales();
    });
    document.querySelectorAll('.dscale-preset').forEach((b) => {
      b.addEventListener('click', () => {
        runtimeConfig.deskBadgeScale = parseFloat(b.dataset.dscale) || 1.0;
        deskBadgeScaleRange.value = runtimeConfig.deskBadgeScale;
        updateScaleLabels();
        if (typeof applyBoardAndPlaceholderScales === 'function') applyBoardAndPlaceholderScales();
      });
    });

    function syncModelPreset() {
      const sel = document.getElementById('aiModelPreset');
      const inp = document.getElementById('aiModelInput');
      if (!sel || !inp) return;
      const v = inp.value.trim();
      sel.value = [...sel.options].some((o) => o.value === v) ? v : (v ? '__custom' : '');
    }
    function syncProviderModelUI(provider, clearIncompatible = false) {
      const prov = provider || 'gemini';
      const sel = document.getElementById('aiModelPreset');
      const inp = document.getElementById('aiModelInput');
      if (sel) sel.classList.toggle('hidden', prov !== 'gemini');
      if (!inp) return;
      inp.placeholder = getDefaultModelForProvider(prov);
      if (clearIncompatible) {
        const cur = inp.value.trim();
        const looksGemini = /^gemini/i.test(cur);
        if ((prov !== 'gemini' && looksGemini) || (prov === 'gemini' && cur && !looksGemini)) {
          inp.value = '';
        }
      }
      if (prov === 'gemini') syncModelPreset();
    }
    document.addEventListener('change', (e) => {
      if (!e.target) return;
      if (e.target.id === 'aiProviderSelect') {
        syncProviderModelUI(e.target.value, true);
        return;
      }
      if (e.target.id !== 'aiModelPreset') return;
      const inp = document.getElementById('aiModelInput');
      const v = e.target.value;
      if (v === '__custom') { inp.focus(); return; }
      inp.value = v;
      if (v.startsWith('gemini')) {
        document.getElementById('aiProviderSelect').value = 'gemini';
        syncProviderModelUI('gemini');
      }
    });
    document.addEventListener('input', (e) => { if (e.target && e.target.id === 'aiModelInput') syncModelPreset(); });

    function isiFormProfil() {
      const prov = runtimeConfig.aiProvider || 'gemini';
      document.getElementById('aiProviderSelect').value = prov;
      document.getElementById('aiModelInput').value = runtimeConfig.aiModel || '';
      syncProviderModelUI(prov);
      document.getElementById('aiGlobalApiKeyInput').value = runtimeConfig.aiApiKey || '';
      document.getElementById('geminiMemoryToggle').checked = runtimeConfig.geminiMemory !== false;
      document.getElementById('boardLine1Input').value = runtimeConfig.boardLine1 || 'AI AGENT - CECEP';
      document.getElementById('boardLine2Input').value = runtimeConfig.boardLine2 || 'Bekerja Cerdas,';
      document.getElementById('boardLine3Input').value = runtimeConfig.boardLine3 || 'Berkreasi Tanpa Batas';
      boardScaleRange.value = runtimeConfig.boardScale || 1.0;
      deskBadgeScaleRange.value = runtimeConfig.deskBadgeScale || 1.0;
      updateScaleLabels();
      document.getElementById('workplaceNameInput').value = runtimeConfig.workplaceName;
      document.getElementById('workplaceTaglineInput').value = runtimeConfig.workplaceTagline;
      document.getElementById('profileNameInput').value = runtimeConfig.profileName;
      document.getElementById('profileRoleInput').value = runtimeConfig.profileRole;
      syncProfileHeaderUI();
      if (window.lucide) lucide.createIcons();
    }
    function tutupKartuProfil() {
      document.getElementById('accProfile').classList.remove('open');
      document.getElementById('psProfileRow').classList.remove('open');
    }

    document.getElementById('toggleGlobalApiVisBtn').addEventListener('click', (e) => {
      const inp = document.getElementById('aiGlobalApiKeyInput');
      const isPwd = inp.type === 'password';
      inp.type = isPwd ? 'text' : 'password';
      e.target.textContent = isPwd ? 'Tutup' : 'Lihat';
    });

    document.getElementById('testGlobalApiBtn').addEventListener('click', async () => {
      const btn = document.getElementById('testGlobalApiBtn');
      const statusEl = document.getElementById('apiTestStatus');
      const prov = document.getElementById('aiProviderSelect').value;
      const mdl = document.getElementById('aiModelInput').value.trim();
      const key = document.getElementById('aiGlobalApiKeyInput').value.trim();

      if (!key) {
        statusEl.className = 'mt-1.5 text-[11px] font-semibold text-rose-400';
        statusEl.textContent = '❌ API Key masih kosong. Tempel API Key terlebih dahulu.';
        return;
      }

      runtimeConfig.aiProvider = prov;
      runtimeConfig.aiModel = mdl;
      // API key hanya disimpan di memori tab; persistProfilePrefs() sengaja tidak menyimpannya.
      runtimeConfig.aiApiKey = key;
      persistProfilePrefs();

      btn.disabled = true; btn.textContent = 'Menguji...';
      statusEl.className = 'mt-1.5 text-[11px] font-semibold text-sky-300';
      statusEl.textContent = `⏳ Menghubungi ${prov.toUpperCase()} (${mdl || getDefaultModelForProvider(prov)})...`;

      try {
        const reply = await callConfiguredAI(
          'Balas singkat dengan satu kalimat: Koneksi API berhasil.',
          'Kamu adalah penguji koneksi API.', 'CEC', { skipHistory: true }
        );
        statusEl.className = 'mt-1.5 text-[11px] font-semibold text-emerald-300';
        statusEl.textContent = `✅ Terhubung (${prov.toUpperCase()}): ${reply.slice(0, 90)}`;
        showToast(`API ${prov.toUpperCase()} berhasil terhubung!`);
      } catch (err) {
        statusEl.className = 'mt-1.5 text-[11px] font-semibold text-rose-400';
        statusEl.textContent = `❌ Gagal: ${err.message}`;
      } finally {
        btn.disabled = false; btn.textContent = 'Uji API';
      }
    });

    document.getElementById('masterPowerToggleBtn').addEventListener('click', () => {
      runtimeConfig.powerOn = !runtimeConfig.powerOn;
      if (!runtimeConfig.powerOn) abortAllNet();
      enforceWebhookModeOff();
      persistProfilePrefs();
      syncProfileHeaderUI();
      showToast(runtimeConfig.powerOn ? 'Koneksi sistem diaktifkan (ON).' : 'Koneksi sistem dimatikan (OFF).');
    });

    document.getElementById('saveProfileSettingsBtn').addEventListener('click', () => {
      runtimeConfig.aiProvider = document.getElementById('aiProviderSelect').value;
      runtimeConfig.aiModel = document.getElementById('aiModelInput').value.trim();
      // Kunci hanya berlaku pada sesi tab ini dan tidak dipersistenkan ke localStorage.
      runtimeConfig.aiApiKey = document.getElementById('aiGlobalApiKeyInput').value.trim();
      runtimeConfig.geminiMemory = document.getElementById('geminiMemoryToggle').checked;
      runtimeConfig.boardLine1 = document.getElementById('boardLine1Input').value.trim() || 'AI AGENT - CECEP';
      runtimeConfig.boardLine2 = document.getElementById('boardLine2Input').value.trim() || 'Bekerja Cerdas,';
      runtimeConfig.boardLine3 = document.getElementById('boardLine3Input').value.trim() || 'Berkreasi Tanpa Batas';
      const wn = document.getElementById('workplaceNameInput').value.trim();
      const wt = document.getElementById('workplaceTaglineInput').value.trim();
      const nm = document.getElementById('profileNameInput').value.trim();
      const rl = document.getElementById('profileRoleInput').value.trim();
      if (wn) runtimeConfig.workplaceName = wn;
      if (wt) runtimeConfig.workplaceTagline = wt;
      if (nm) runtimeConfig.profileName = nm;
      if (rl) runtimeConfig.profileRole = rl;
      persistProfilePrefs();
      syncProfileHeaderUI();
      if (typeof refreshCenterBoardTexture === 'function') refreshCenterBoardTexture();
      if (typeof applyBoardAndPlaceholderScales === 'function') applyBoardAndPlaceholderScales();
      showToast('Pengaturan API, profil & ukuran tampilan tersimpan.');
      tutupKartuProfil();
    });

    syncProfileHeaderUI();
