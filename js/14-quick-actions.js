/* 9. Tombol aksi cepat, drawer staf/analitik/riwayat/tampilan */
    /* =========================================================================
       9. TOMBOL AKSI CEPAT, DRAWER STAF / ANALITIK / RIWAYAT / TAMPILAN
       ========================================================================= */
    document.querySelectorAll('.quick-cmd-btn').forEach((btn) => btn.addEventListener('click', () => {
      const a = btn.dataset.quick;
      if (a === 'proyek') { openTopPanel('topWorkflowBanner'); startSequentialOfficeRoutine(); showToast('Simulasi alur kerja 5 tahap dimulai.'); }
      else if (a === 'kirim_data') { spawnDataPacket('ADM', 'CEC'); scheduleAction(600, () => spawnDataPacket('SOS', 'CEC')); addLog('Paket laporan dikirim bertahap ke Manager Cecep.'); }
      else if (a === 'rapat') triggerMeetingOneByOne();
      else if (a === 'qc') triggerQCPhase();
      else if (a === 'istirahat') triggerSitDownOneByOne();
    }));

    function renderSpeedBtn() {
      const btn = document.getElementById('speedBtn');
      btn.textContent = `${simSpeed}x`;
      btn.classList.toggle('bg-[#1a73e8]', simSpeed > 1);
      btn.classList.toggle('text-white', simSpeed > 1);
    }
    simSpeed = runtimeConfig.siklus.kecepatan;
    renderSpeedBtn();
    document.getElementById('speedBtn').addEventListener('click', () => {
      simSpeed = simSpeed === 1 ? 2 : 1; runtimeConfig.siklus.kecepatan = simSpeed; persistProfilePrefs(); renderSpeedBtn();
      showToast(`Kecepatan simulasi: ${simSpeed}x`);
    });
    document.getElementById('pauseBtn').addEventListener('click', () => {
      isPaused = !isPaused;
      document.getElementById('pauseBtn').textContent = isPaused ? 'Lanjut' : 'Jeda';
      document.getElementById('statusDot').className = isPaused ? 'w-2 h-2 rounded-full bg-amber-300' : 'w-2 h-2 rounded-full bg-emerald-300 pulse-soft';
      document.getElementById('statusOnlineText').textContent = isPaused ? 'Dijeda' : 'Online';
    });

    const manualSteps = [
      () => { setWorkflowStep('Tahap 1/5 · Arahan Cecep → Admin AI'); const adm = agents.find((a) => a.staff.code === 'ADM'); movePath(adm, buildCorridorPath(adm.root.position.x, adm.root.position.z, -5.8, -3.3), -1.2, 'meeting', 'Menghadap Cecep'); },
      () => { setWorkflowStep('Tahap 2/5 · Penulis (Siti) & Gambar (Maya)'); agents.forEach(sendToDesk); },
      () => { setWorkflowStep('Tahap 3/5 · Pemeriksaan Editor (Rina)'); const rina = agents.find((a) => a.staff.code === 'ANL'); movePath(rina, buildCorridorPath(rina.root.position.x, rina.root.position.z, -6.75, 2.0), 0, 'meeting', 'Audit Konten'); },
      () => { setWorkflowStep('Tahap 4/5 · Persetujuan Pemilik & Posting'); const sos = agents.find((a) => a.staff.code === 'SOS'); movePath(sos, buildCorridorPath(sos.root.position.x, sos.root.position.z, -5.8, -3.3), -1.2, 'meeting', 'Siap Posting'); },
      () => { setWorkflowStep('Standby · Menunggu Perintah'); agents.forEach(sendToDesk); }
    ];
    document.getElementById('nextStepBtn').addEventListener('click', () => {
      clearAllSequences(); manualSteps[manualStepIdx % manualSteps.length](); manualStepIdx++;
    });

    function closeAllOverlaysExcept(keepId) {
      ['inlineBoardPopover', 'topWorkflowBanner', 'staffFocusCard', 'infoDrawer', 'chatBubbleDrawer', 'quickSheet', 'agentUrlModal', 'glbModal'].forEach((id) => {
        if (id === keepId) return;
        const el = document.getElementById(id);
        if (el) { el.classList.add('hidden'); el.classList.remove('flex'); }
      });
      if (keepId !== 'phoneSettings') {
        const psEl = document.getElementById('phoneSettings');
        if (psEl) psEl.classList.remove('open');
        document.body.classList.remove('settings-sheet-open');
      }
      if (keepId !== 'infoDrawer') activePanel = null;
      if (keepId !== 'phoneSettings' && typeof setSettingsOpen === 'function') { try { setSettingsOpen(false); } catch (e) {} }
      if (keepId !== 'quickSheet' && typeof setCmdPanelOpen === 'function') { try { setCmdPanelOpen(false); } catch (e) {} }
    }

    function openPanel(panelKey) {
      const drawer = document.getElementById('infoDrawer');
      if (activePanel === panelKey && drawer && !drawer.classList.contains('hidden')) {
        activePanel = null; drawer.classList.add('hidden'); return;
      }
      closeAllOverlaysExcept('infoDrawer');
      activePanel = panelKey;
      if (drawer) drawer.classList.remove('hidden');
      renderDrawer();
    }
    document.querySelectorAll('.nav-icon-btn').forEach((btn) => btn.addEventListener('click', () => openPanel(btn.dataset.panel)));
    document.getElementById('closeDrawerBtn').addEventListener('click', () => { activePanel = null; document.getElementById('infoDrawer').classList.add('hidden'); });

    function renderDrawer() {
      const title = document.getElementById('drawerTitle'), body = document.getElementById('drawerBody');
      if (activePanel === 'workspace') {
        title.textContent = '8 Staf AI Agent Cecep (Klik untuk Fokus)';
        body.innerHTML = agents.map((a) => {
          const p = staffPacks[a.staff.code] || {};
          return `
            <div data-focus-id="${a.staff.code}" class="focus-row cursor-pointer p-2.5 rounded-xl bg-slate-100 hover:bg-blue-50 border border-slate-200 flex items-center justify-between gap-2 transition">
              <div class="flex items-center gap-2 min-w-0">
                <span class="text-base">${escapeHtml(getStaffIcon(a.staff.code))}</span>
                <div class="min-w-0">
                  <div class="font-bold text-slate-900 truncate">${escapeHtml(a.staff.headName)} <span class="text-[#1a73e8]">(${escapeHtml(a.staff.deskDivision)})</span></div>
                  <div class="text-[11px] text-slate-600 truncate">${escapeHtml(a.staff.lockedRole)}</div>
                </div>
              </div>
              <button type="button" data-toggle-staff="${a.staff.code}" aria-pressed="${p.active ? 'true' : 'false'}" class="staff-toggle-btn px-2.5 py-1 rounded-full ${p.active ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-slate-600 hover:bg-slate-500'} text-white text-[10px] font-extrabold shrink-0 cursor-pointer transition">${p.active ? 'ON' : 'OFF'}</button>
            </div>`;
        }).join('');
        body.querySelectorAll('.staff-toggle-btn').forEach((btn) => btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const code = btn.dataset.toggleStaff, pack = staffPacks[code];
          if (!pack) return;
          const nextActive = !pack.active;
          pack.active = nextActive;
          if (!nextActive) abortStaffNet(code);
          if (!nextActive && Array.isArray(pack.urls)) pack.urls.forEach((u) => { u.active = false; });
          saveStaffPack(code); updateStaffActiveBadge(); updateFolderQuickStrip();
          if (!nextActive) {
            if (!STAFF_CONFIG.some((s) => isStaffActive(s.code))) { runtimeConfig.powerOn = false; persistProfilePrefs(); syncProfileHeaderUI(); }
            addLog(`Jaringan ${pack.headName} (${code}) diputus (OFF).`); showToast(`${pack.headName} OFF — jaringan diputus.`);
          } else {
            runtimeConfig.powerOn = true; persistProfilePrefs(); syncProfileHeaderUI();
            addLog(`${pack.headName} (${code}) diaktifkan (ON).`); showToast(`${pack.headName} ON.`);
          }
          if (!agentUrlModal.classList.contains('hidden')) renderAgentUrlRows();
          renderDrawer();
        }));
        body.querySelectorAll('.focus-row').forEach((el) => el.addEventListener('click', () => {
          const ag = agents.find((x) => x.staff.code === el.dataset.focusId);
          if (ag) focusOnAgent(ag);
        }));
      } else if (activePanel === 'analytics') {
        title.textContent = 'Analitik & Kuota Operasi';
        body.innerHTML = `
          <div class="grid grid-cols-2 gap-2">
            <div class="p-2.5 rounded-xl bg-blue-50 border border-blue-200"><div class="text-[10px] text-slate-600">Sisa Operasi Make</div><div class="text-lg font-extrabold text-[#1a73e8]">${runtimeConfig.makeQuota ?? 98}</div></div>
            <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200"><div class="text-[10px] text-slate-600">Tercatat Riwayat</div><div class="text-lg font-extrabold text-emerald-700">${commandHistory.length}</div></div>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-100 border border-slate-200 space-y-1 text-[11px] text-slate-700">
            <div>Penyedia AI Aktif: <b>${escapeHtml((runtimeConfig.aiProvider || 'gemini').toUpperCase())}</b> (${escapeHtml(runtimeConfig.aiModel || getDefaultModelForProvider(runtimeConfig.aiProvider || 'gemini'))})</div>
            <div>Memori Konteks AI: <b>${runtimeConfig.geminiMemory !== false ? `Aktif (${aiChatMemory.length}/10 giliran)` : 'Nonaktif'}</b></div>
            <div>API Key Tersimpan: <b>${runtimeConfig.aiApiKey ? 'Ya (di browser)' : 'Belum diisi'}</b></div>
          </div>`;
      } else if (activePanel === 'projects') {
        title.textContent = 'Catatan Riwayat Perintah';
        body.innerHTML = commandHistory.length === 0
          ? '<div class="text-slate-500 italic py-2">Belum ada perintah yang dijalankan.</div>'
          : commandHistory.map((h) => `
              <div class="p-2 rounded-lg bg-slate-100 border border-slate-200 space-y-0.5">
                <div class="flex items-center justify-between text-[10px] font-bold">
                  <span class="text-[#1a73e8]">#${escapeHtml(h.id)} · ${escapeHtml(h.staf)} (${escapeHtml(h.tugas)})</span>
                  <span class="uppercase ${h.status === 'berhasil' ? 'text-emerald-700' : 'text-rose-700'}">${escapeHtml(h.status)} · ${escapeHtml(h.time)}</span>
                </div>
                <div class="text-slate-800 text-[11px]">${escapeHtml(h.pesan)}</div>
              </div>`).join('');
      } else if (activePanel === 'settings') {
        title.textContent = 'Pengaturan Tampilan 3D';
        body.innerHTML = `
          <label class="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 border border-slate-200 cursor-pointer"><span class="font-semibold text-slate-800">Tampilkan Label Nama</span><input type="checkbox" id="toggleLabelsChk" ${labelsVisible ? 'checked' : ''} class="w-4 h-4 accent-[#1a73e8]" /></label>
          <label class="flex items-center justify-between p-2.5 rounded-xl bg-slate-100 border border-slate-200 cursor-pointer"><span class="font-semibold text-slate-800">Tampilkan Ikon Status</span><input type="checkbox" id="toggleStatusChk" ${statusIconsVisible ? 'checked' : ''} class="w-4 h-4 accent-[#1a73e8]" /></label>
          ${staffEmojiSectionHtml()}`;
        bindStaffEmojiUI();
        document.getElementById('toggleLabelsChk').addEventListener('change', (e) => { labelsVisible = e.target.checked; runtimeConfig.labelsVisible = labelsVisible; persistProfilePrefs(); allLabels.forEach((s) => (s.visible = labelsVisible)); });
        document.getElementById('toggleStatusChk').addEventListener('change', (e) => { statusIconsVisible = e.target.checked; runtimeConfig.statusIconsVisible = statusIconsVisible; persistProfilePrefs(); allStatusSprites.forEach((s) => (s.visible = statusIconsVisible)); });
      }
    }

    function handleResize() {
      const w = container.clientWidth, h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
        if (camAutoFit) camState.goalRadius = getMainRadius();
      }
    }
    window.addEventListener('resize', handleResize);

    document.getElementById('cleanModeBtn').addEventListener('click', () => {
      document.body.classList.add('clean-mode'); document.getElementById('cleanControls').classList.remove('hidden');
      autoPanActive = true; document.getElementById('autoPanLabel').textContent = 'Auto-Pan: Aktif';
    });
    document.getElementById('toggleAutoPanBtn').addEventListener('click', () => {
      autoPanActive = !autoPanActive; document.getElementById('autoPanLabel').textContent = autoPanActive ? 'Auto-Pan: Aktif' : 'Auto-Pan: Mati';
    });
    document.getElementById('exitCleanBtn').addEventListener('click', () => {
      document.body.classList.remove('clean-mode'); document.getElementById('cleanControls').classList.add('hidden');
    });
    document.getElementById('winCompactBtn').addEventListener('click', () => { document.body.classList.add('win-compact'); setTimeout(handleResize, 320); });
    document.getElementById('winMaxBtn').addEventListener('click', () => {
      document.body.classList.remove('win-compact');
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      setTimeout(handleResize, 320);
    });

    const recActive = { screen: false, canvas: false };
    let recStartedAt = 0, recTimerId = null;
    function setRecState(kind, on) {
      recActive[kind] = on;
      const lamp = document.getElementById(kind === 'screen' ? 'recScreenLamp' : 'recCanvasLamp');
      if (lamp) lamp.classList.toggle('on', on);
      const any = recActive.screen || recActive.canvas, chip = document.getElementById('hdrRecChip');
      if (any && !recTimerId) {
        recStartedAt = Date.now();
        const tick = () => {
          const sec = Math.floor((Date.now() - recStartedAt) / 1000);
          document.getElementById('hdrRecText').textContent = `REC ${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
        };
        tick(); recTimerId = setInterval(tick, 1000);
      } else if (!any && recTimerId) { clearInterval(recTimerId); recTimerId = null; }
      if (chip) chip.style.display = any ? 'flex' : 'none';
    }

    let screenRecorder = null, screenChunks = [], canvasRecorder = null, canvasChunks = [];
    document.getElementById('recordScreenBtn').addEventListener('click', async () => {
      if (screenRecorder && screenRecorder.state === 'recording') return screenRecorder.stop();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) return showToast('Browser tidak mendukung rekam layar langsung.');
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false });
        screenChunks = []; screenRecorder = new MediaRecorder(stream);
        screenRecorder.ondataavailable = (e) => { if (e.data.size > 0) screenChunks.push(e.data); };
        screenRecorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(screenChunks, { type: 'video/webm' }));
          a.download = 'Rekaman-AI-Agent-Cecep.webm'; a.click();
          document.getElementById('recScreenText').textContent = 'Rekam Layar'; setRecState('screen', false);
          showToast('Video rekaman layar berhasil diunduh.');
        };
        screenRecorder.start(); document.getElementById('recScreenText').textContent = 'Stop Rekam'; setRecState('screen', true);
      } catch (err) { showToast('Rekam layar dibatalkan.'); }
    });

    document.getElementById('recordCanvasBtn').addEventListener('click', () => {
      if (canvasRecorder && canvasRecorder.state === 'recording') return canvasRecorder.stop();
      try {
        const stream = canvas.captureStream(30);
        canvasChunks = []; canvasRecorder = new MediaRecorder(stream);
        canvasRecorder.ondataavailable = (e) => { if (e.data.size > 0) canvasChunks.push(e.data); };
        canvasRecorder.onstop = () => {
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(canvasChunks, { type: 'video/webm' }));
          a.download = 'Kanvas-3D-AI-Agent-Cecep.webm'; a.click();
          document.getElementById('recCanvasText').textContent = 'Rekam Kanvas'; setRecState('canvas', false);
          showToast('Video kanvas 3D berhasil diunduh.');
        };
        canvasRecorder.start(); document.getElementById('recCanvasText').textContent = 'Stop Kanvas'; setRecState('canvas', true);
      } catch (err) { showToast('Rekam kanvas tidak didukung browser ini.'); }
    });

    function updateClock() {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':') + ' WIB';
      document.getElementById('officeClock').textContent = timeStr;
      document.getElementById('officeDate').textContent = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
      const hc = document.getElementById('hdrClock'), hd = document.getElementById('hdrDate');
      if (hc) hc.textContent = timeStr;
      if (hd) hd.textContent = now.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    }
    updateClock(); setInterval(updateClock, 1000);
