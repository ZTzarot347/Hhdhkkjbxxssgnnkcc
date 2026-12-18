/* 12. Dock navigasi, menu pengaturan HP, tema, lisensi */
    /* =========================================================================
       12. KONTROL DOCK NAVIGASI, MENU PENGATURAN 40% HP, TEMA & LISENSI
       ========================================================================= */
    (function () {
      var PUB = { kty: 'EC', crv: 'P-256', x: '3ZZkODlev-dxcWxOky_IrsB1PqmX_eBXxs0NDW4hLy4', y: 'I_7MdNRzqrY54KmhvCYfYv0UcW6fMnxFWrwPcMZCl-E' };
      var LK = 'ai_agent_cecep_lic_v2', IK = 'ai_agent_cecep_dev_v1', gate = document.getElementById('licenseGate');
      var errEl = document.getElementById('licErr'), inp = document.getElementById('licInput');
      function devId() {
        var id = ''; try { id = localStorage.getItem(IK) || ''; } catch (e) {}
        if (!/^[0-9A-F]{12}$/.test(id)) {
          id = Array.from(crypto.getRandomValues(new Uint8Array(6)), function (v) { return ('0' + v.toString(16)).slice(-2); }).join('').toUpperCase();
          try { localStorage.setItem(IK, id); } catch (e) {}
        }
        return id;
      }
      var ID = devId();
      function verify(code) {
        if (!window.crypto || !crypto.subtle) return Promise.reject(new Error('insecure'));
        var raw; try { raw = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), function (x) { return x.charCodeAt(0); }); } catch (e) { return Promise.resolve(false); }
        return crypto.subtle.importKey('jwk', PUB, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']).then(function (key) {
          return crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, raw, new TextEncoder().encode(ID));
        });
      }
      function show(ok) { gate.style.display = ok ? 'none' : 'flex'; var l = document.getElementById('psLic'); if (l) l.textContent = ok ? 'Aktif' : 'Belum aktif'; }
      var NOHTTPS = 'Lisensi hanya bisa diperiksa lewat alamat HTTPS.';
      function refreshLic() {
        var c = ''; try { c = localStorage.getItem(LK) || ''; } catch (e) {}
        show(false);
        if (c) verify(c).then(show, function () { errEl.textContent = NOHTTPS; });
      }
      var info = document.createElement('div');
      info.style.cssText = 'margin:0 0 10px;color:#e2e8f0;font-size:13px;user-select:all';
      info.textContent = 'ID Perangkat: ' + ID;
      inp.parentNode.insertBefore(info, inp);
      document.getElementById('licBtn').onclick = function () {
        var code = inp.value.replace(/\s+/g, '');
        if (!code) { errEl.textContent = 'Masukkan kode lisensi terlebih dahulu.'; return; }
        verify(code).then(function (ok) {
          if (!ok) { errEl.textContent = 'Kode tidak cocok untuk perangkat ini.'; return; }
          try { localStorage.setItem(LK, code); } catch (e) {}
          errEl.textContent = ''; inp.value = ''; show(true);
        }, function () { errEl.textContent = NOHTTPS; });
      };
      document.getElementById('licClearCacheBtn').onclick = function () {
        try { localStorage.removeItem(LK); } catch (e) {}
        inp.value = ''; errEl.textContent = 'Cache lisensi dibersihkan.'; show(false);
      };
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') document.getElementById('licBtn').click(); });

      /* Tema Warna */
      var TK = 'ai_agent_cecep_theme_v1', root = document.documentElement;
      var TH = { rainbow: '#4f46e5', corp: '#0b3d91', mono: '#475569' };
      function applyTheme(t) {
        var c = TH[t] || t; if (t === 'reset') { c = TH.rainbow; t = 'rainbow'; }
        root.style.setProperty('--accent', c);
        document.getElementById('psColor').value = /^#[0-9a-f]{6}$/i.test(c) ? c : '#4f46e5';
        try { localStorage.setItem(TK, TH[t] ? t : c); } catch (e) {}
        document.querySelectorAll('[data-th]').forEach(function (b) { b.style.outline = (b.dataset.th === t) ? '2px solid ' + c : 'none'; });
      }
      document.querySelectorAll('[data-th]').forEach(function (b) { b.onclick = function () { applyTheme(b.dataset.th); }; });
      document.getElementById('psColor').oninput = function (e) { applyTheme(e.target.value); };
      var saved = 'rainbow'; try { saved = localStorage.getItem(TK) || 'rainbow'; } catch (e) {} applyTheme(saved);

      /* Kontrol Menu Bawah & Pengaturan 40% */
      var ps = document.getElementById('phoneSettings'), qs = document.getElementById('quickSheet'), chatDrawer = document.getElementById('chatBubbleDrawer');

      window.setCmdPanelOpen = function (open) {
        if (open) { var d = document.getElementById('infoDrawer'); if (d) d.classList.add('hidden'); activePanel = null; }
        if (!qs) return;
        qs.classList.toggle('hidden', !open);
        var cmdBtn = document.querySelector('[data-dk="cmd"]');
        if (cmdBtn) cmdBtn.classList.toggle('dock-active', !!open);
        if (!open && chatDrawer) {
          chatDrawer.classList.add('hidden');
          if (bubbleCounter > 0) setLampState('red_medium');
        }
      };

      window.setSettingsOpen = function (open) {
        ps.classList.toggle('open', !!open);
        document.body.classList.toggle('settings-sheet-open', !!open);
        var setBtn = document.querySelector('[data-dk="set"]');
        if (setBtn) setBtn.classList.toggle('dock-active', !!open);
      };

      function tutupKartuLipatanPengaturan() {
        ps.querySelectorAll('.ps-acc.open').forEach(function (el) { el.classList.remove('open'); });
        ps.querySelectorAll('.ps-row.open').forEach(function (btn) { btn.classList.remove('open'); });
      }
      function tutupKartuLipatanStaf() {
        if (expandedCardCode) { expandedCardCode = ''; renderAgentUrlRows(); }
        var rows = document.getElementById('agentUrlRows');
        if (rows) rows.querySelectorAll('details[open]').forEach(function (d) { d.removeAttribute('open'); });
      }
      function tutupSemuaKartuLipatan(tutupPanelUtama) {
        tutupKartuLipatanPengaturan();
        if (typeof setSheet === 'function') setSheet(false);
        if (tutupPanelUtama) {
          setSettingsOpen(false); setCmdPanelOpen(false);
          ['agentUrlModal', 'inlineBoardPopover', 'staffFocusCard', 'infoDrawer', 'chatBubbleDrawer'].forEach(function (id) {
            var el = document.getElementById(id); if (el) el.classList.add('hidden');
          });
          var glb = document.getElementById('glbModal');
          if (glb) { glb.classList.add('hidden'); glb.classList.remove('flex'); }
          activePanel = null;
        }
      }

      function clickBtn(sel) { var e = document.querySelector(sel); if (e) e.click(); }
      function showPanel(p) {
        setSettingsOpen(false); setCmdPanelOpen(false);
        var d = document.getElementById('infoDrawer');
        if (activePanel === p && d && !d.classList.contains('hidden')) return;
        if (d && !d.classList.contains('hidden')) clickBtn('#closeDrawerBtn');
        clickBtn('[data-panel="' + p + '"]');
      }

      /* Pada PC, pengaturan langsung tampil saat halaman pertama dibuka.
         Perilaku layar HP tidak diubah. */
      if (window.matchMedia('(min-width: 641px)').matches) {
        ps.classList.add('open');
        document.body.classList.add('settings-sheet-open');
      }

      var DK = {
        cmd: function () {
          setSettingsOpen(false);
          var willOpen = qs ? qs.classList.contains('hidden') : true;
          if (willOpen) closeAllOverlaysExcept('quickSheet');
          setCmdPanelOpen(willOpen);
          if (willOpen) {
            if (chatDrawer && bubbleCounter > 0) { chatDrawer.classList.remove('hidden'); setLampState('green'); scrollChatToLatest(); }
            var i = document.getElementById('commandInput'); if (i) setTimeout(function () { i.focus(); }, 40);
          }
        },
        staff: function () { showPanel('workspace'); },
        hist: function () { showPanel('projects'); },
        set: function () {
          setCmdPanelOpen(false);
          var willOpen = !ps.classList.contains('open');
          if (willOpen) closeAllOverlaysExcept('phoneSettings');
          if (!willOpen) tutupKartuLipatanPengaturan();
          setSettingsOpen(willOpen);
        }
      };
      document.querySelectorAll('[data-dk]').forEach(function (b) { b.onclick = function () { if (DK[b.dataset.dk]) DK[b.dataset.dk](); }; });

      var closeCmdBtn = document.getElementById('closeCmdPanelBtn');
      if (closeCmdBtn) closeCmdBtn.onclick = function () { setCmdPanelOpen(false); };
      document.getElementById('psBack').onclick = function () { tutupKartuLipatanPengaturan(); setSettingsOpen(false); };
      document.getElementById('psFoldAllBtn').onclick = function () { tutupKartuLipatanPengaturan(); };

      ['closeAgentUrlSettings', 'closeAgentUrlSettingsBottom'].forEach(function (id) {
        var b = document.getElementById(id); if (b) b.addEventListener('click', tutupKartuLipatanStaf);
      });
      var agentModal = document.getElementById('agentUrlModal');
      if (agentModal) agentModal.addEventListener('click', function (e) {
        if (e.target === agentModal) { tutupKartuLipatanStaf(); agentModal.classList.add('hidden'); }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          if (ps.classList.contains('open')) { tutupKartuLipatanPengaturan(); setSettingsOpen(false); }
          else if (qs && !qs.classList.contains('hidden')) setCmdPanelOpen(false);
        }
      });

      var ACT = {
        agents: function () { setSettingsOpen(false); tutupKartuLipatanStaf(); clickBtn('#openAgentUrlSettings'); },
        history: function () { showPanel('projects'); },
        room3d: function () { showPanel('settings'); },
        analytics: function () { showPanel('analytics'); },
        glb: function () { setSettingsOpen(false); clickBtn('#glbModalBtn'); },
        clean: function () { setSettingsOpen(false); clickBtn('#cleanModeBtn'); },
        'lic-reset': function () { try { localStorage.removeItem(LK); } catch (e) {} refreshLic(); }
      };
      ps.querySelectorAll('[data-act]').forEach(function (b) { b.onclick = function () { if (ACT[b.dataset.act]) ACT[b.dataset.act](); }; });

      function mv(id, to) {
        var e = document.getElementById(id), h = document.getElementById(to);
        if (!e || !h) return;
        e.classList.remove('hidden'); e.style.display = ''; e.style.marginBottom = '0'; h.appendChild(e);
      }
      mv('profileForm', 'accProfile');
      document.getElementById('psProfileRow').addEventListener('click', isiFormProfil);
      syncProfileHeaderUI();
      mv('stab-cam', 'accCam'); mv('stab-sim', 'accSim'); mv('stab-rec', 'accRec');
      mv('quickActionsFoldBody', 'accQuick'); mv('sheetStatusRow', 'accStatus'); mv('sheetStepRow', 'accStatus');
      var sm = document.getElementById('sheetMore'); if (sm) sm.style.display = 'none';

      ps.querySelectorAll('[data-acc]').forEach(function (b) {
        b.addEventListener('click', function () {
          var a = document.getElementById(b.dataset.acc); if (!a) return;
          var willOpen = !a.classList.contains('open');
          tutupKartuLipatanPengaturan();
          if (willOpen) { a.classList.add('open'); b.classList.add('open'); }
        });
      });

      var PS_KW = {
        accProfile: 'profil nama foto logo peran manager tempat kerja avatar tagline memory gemini',
        accCam: 'kamera zoom perbesar perkecil fokus gembok kunci sorot jauh utama manager reset sudut',
        accSim: 'simulasi suara suasana siang sore pagi cahaya tema waktu kecepatan 1x 2x jeda lanjut pause bunyi efek siklus',
        accRec: 'layar rekam video bersih kecil penuh model 3d kanvas record lampu merah hijau',
        accQuick: 'aksi cepat laporan rapat kualitas qc duduk istirahat',
        accStatus: 'status sistem langkah online jam tanggal standby simulasi lanjut',
        accColor: 'warna aksen tema pelangi biru korporat monokrom kustom reset',
        room3d: 'tampilan ruang 3d tema label nama ikon status papan skala emoji',
        accFoto: 'foto profil staf gambar avatar ganti hapus pilih',
        agents: 'admin staf url webhook api make kartu paket data',
        history: 'riwayat log perintah catatan tugas',
        analytics: 'analitik kuota operasi make',
        glb: 'model 3d glb unggah',
        clean: 'mode bersih sembunyikan ui tampilan',
        'lic-reset': 'lisensi keamanan cabut kode perangkat'
      };
      ps.querySelectorAll('.ps-item').forEach(function (it) {
        var k = it.querySelector('[data-acc],[data-act]'), key = k && (k.dataset.acc || k.dataset.act);
        if (key && PS_KW[key]) it.dataset.kw = PS_KW[key];
        else if (/lisensi/i.test(it.textContent)) it.dataset.kw = PS_KW['lic-reset'];
      });

      document.getElementById('psSearch').oninput = function (e) {
        var q = e.target.value.toLowerCase().trim(), words = q.split(/\s+/).filter(Boolean), shown = [];
        ps.querySelectorAll('.ps-item').forEach(function (r) {
          var hay = (((r.querySelector('.ps-row') || r).textContent) + ' ' + (r.dataset.kw || '') + ' ' + r.textContent).toLowerCase();
          var ok = words.every(function (w) { return hay.indexOf(w) > -1; });
          r.style.display = (!q || ok) ? '' : 'none';
          if (q && ok) shown.push(r);
        });
        ps.querySelectorAll('.ps-card').forEach(function (c) {
          var v = c.querySelector('.ps-item:not([style*="none"])');
          c.style.display = v ? '' : 'none';
          var g = c.previousElementSibling; if (g && g.classList.contains('ps-grp')) g.style.display = v ? '' : 'none';
        });
        tutupKartuLipatanPengaturan();
        if (q && shown.length <= 3) shown.forEach(function (r) {
          var btn = r.querySelector('[data-acc]'), acc = btn && document.getElementById(btn.dataset.acc);
          if (acc) { acc.classList.add('open'); btn.classList.add('open'); }
        });
      };

      ps.addEventListener('click', function (e) {
        if (e.target.closest('.quick-cmd-btn,#nextStepBtn,#winCompactBtn,#winMaxBtn,#cleanModeBtn,#glbModalBtn')) {
          setTimeout(function () { tutupKartuLipatanPengaturan(); setSettingsOpen(false); }, 0);
        }
      });

      function tutupPapanSaatKeluar() {
        tutupSemuaKartuLipatan(true);
        ['topWorkflowBanner', 'glbModal'].forEach(function (id) {
          var el = document.getElementById(id); if (el) { el.classList.add('hidden'); el.classList.remove('flex'); }
        });
      }
      document.addEventListener('visibilitychange', function () { if (document.hidden) tutupPapanSaatKeluar(); });
      window.addEventListener('pagehide', tutupPapanSaatKeluar);
      window.addEventListener('beforeunload', tutupPapanSaatKeluar);

      var blurCloseTimer = null;
      window.addEventListener('blur', function () {
        clearTimeout(blurCloseTimer);
        blurCloseTimer = setTimeout(function () {
          if (document.hidden || !document.hasFocus()) {
            var activeEl = document.activeElement;
            var isNative = activeEl && (activeEl.tagName === 'SELECT' || (activeEl.tagName === 'INPUT' && (activeEl.type === 'color' || activeEl.type === 'file')));
            if (!isNative) tutupSemuaKartuLipatan(true);
          }
        }, 2500);
      });
      window.addEventListener('focus', function () { clearTimeout(blurCloseTimer); });

      var idleTimer = null;
      function resetIdleFoldTimer() {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(function () {
          var activeEl = document.activeElement;
          if (!(activeEl && /INPUT|TEXTAREA|SELECT/.test(activeEl.tagName))) tutupSemuaKartuLipatan(true);
        }, 45000);
      }
      ['pointerdown', 'keydown', 'touchstart'].forEach(function (evt) { document.addEventListener(evt, resetIdleFoldTimer, { passive: true }); });

      tutupSemuaKartuLipatan(true);
      resetIdleFoldTimer();
      refreshLic();
      if (window.lucide) lucide.createIcons();
    })();
