/* 8. Gerakan agen, koridor, simulator hidup */
    /* =========================================================================
       8. GERAKAN AGEN, KORIDOR AMAN & SIMULATOR HIDUP
       ========================================================================= */
    let sequenceTimers = [], hasActiveTask = false, idleRotationIdx = 0, banterIdx = 0;

    function clearAllSequences() { sequenceTimers.forEach((id) => clearTimeout(id)); sequenceTimers = []; }
    function scheduleAction(delayMs, fn) { const id = setTimeout(fn, delayMs / simSpeed); sequenceTimers.push(id); return id; }

    function playGlbClipIfAvailable(ag, targetState) {
      if (!ag.isGlb || !ag.mixer || !ag.glbActions) return;
      const keys = Object.keys(ag.glbActions); if (!keys.length) return;
      let matchKey = keys[0];
      if (targetState === 'walking') matchKey = keys.find((k) => /walk|run|move/i.test(k)) || keys[0];
      else if (targetState === 'working' || targetState === 'sofa') matchKey = keys.find((k) => /sit|type|idle/i.test(k)) || keys[0];
      else matchKey = keys.find((k) => /idle|stand|drink/i.test(k)) || keys[0];
      const nextAct = ag.glbActions[matchKey];
      if (nextAct && nextAct !== ag.activeAction) {
        if (ag.activeAction) ag.activeAction.fadeOut(0.25);
        nextAct.reset().fadeIn(0.25).play(); ag.activeAction = nextAct;
      }
    }

    function movePath(ag, pts, rot, nextState, statusLabel = 'Berkoordinasi') {
      ag.waypoints = pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
      ag.targetRot = rot; ag.nextState = nextState; ag.state = 'walking'; ag.statusText = statusLabel;
      if (hasActiveTask && statusLabel && !ag.bubbleSprite.visible) sayIn3D(ag, statusLabel, 3200);
      playGlbClipIfAvailable(ag, 'walking');
      if (selectedAgent && selectedAgent.staff.code === ag.staff.code) document.getElementById('focusStatusPill').textContent = statusLabel;
    }

    function buildCorridorPath(fromX, fromZ, toX, toZ) {
      const pts = [], MAIN_Z = 1.85, RIGHT_X = 0.35, DOOR_X = -4.9, DOOR_Z = -1.2;
      const clamp = (x, z) => [Math.max(-10.35, Math.min(2.35, x)), Math.max(-5.25, Math.min(5.2, z))];
      let curX = fromX, curZ = fromZ;
      if (curX < -4.2 && curZ < -1.2) { pts.push([DOOR_X, DOOR_Z], [DOOR_X, MAIN_Z]); curX = DOOR_X; curZ = MAIN_Z; }
      else if (curX > -3.8 && curZ < -2.2) { pts.push([RIGHT_X, curZ], [RIGHT_X, MAIN_Z]); curX = RIGHT_X; curZ = MAIN_Z; }
      else {
        const spX = curX < -8.0 ? curX + 1.25 : curX - 1.25;
        if (Math.abs(curZ - MAIN_Z) > 0.25) { pts.push(clamp(spX, curZ), clamp(spX, MAIN_Z)); curX = spX; curZ = MAIN_Z; }
      }
      if (toX < -4.2 && toZ < -1.2) pts.push([DOOR_X, MAIN_Z], [DOOR_X, DOOR_Z], clamp(toX, toZ));
      else if (toX > -3.8 && toZ < -2.2) pts.push([RIGHT_X, MAIN_Z], [RIGHT_X, toZ], clamp(toX, toZ));
      else {
        const apX = toX < -8.0 ? toX + 1.25 : toX - 1.25;
        pts.push(clamp(apX, MAIN_Z));
        if (Math.abs(toZ - MAIN_Z) > 0.2) pts.push(clamp(apX, toZ));
        pts.push(clamp(toX, toZ));
      }
      return pts;
    }

    function sendToDesk(ag) {
      const dx = ag.staff.deskPos.x, dz = ag.staff.deskPos.z - 0.56;
      if (Math.hypot(ag.root.position.x - dx, ag.root.position.z - dz) < 0.15) {
        ag.state = 'working'; ag.targetRot = 0; ag.statusText = 'Bekerja di Meja';
        playGlbClipIfAvailable(ag, 'working'); return;
      }
      movePath(ag, buildCorridorPath(ag.root.position.x, ag.root.position.z, dx, dz), 0, 'working', 'Kembali ke Meja');
    }

    function sendAgentReportToCecep(staffCode, bubbleMsg) {
      hasActiveTask = true;
      const ag = agents.find((a) => a.staff.code === staffCode);
      if (!ag || staffCode === 'CEC') return;
      sayIn3D(ag, bubbleMsg, 4200);
      movePath(ag, buildCorridorPath(ag.root.position.x, ag.root.position.z, -5.8, -3.3), -1.2, 'meeting', 'Melapor ke Cecep');
      spawnDataPacket(staffCode, 'CEC');
      scheduleAction(5500, () => { sendToDesk(ag); hasActiveTask = false; });
    }

    function runIdleLifeCycleStep() {
      if (isPaused || hasActiveTask) return;
      const cands = agents.filter((a) => a.staff.code !== 'CEC' && a.state === 'working');
      if (!cands.length) return;
      const chosen = cands[idleRotationIdx % cands.length];
      const act = (idleRotationIdx % 2 === 0) ? 'coffee' : 'sofa';
      idleRotationIdx += 1;
      if (act === 'coffee') {
        movePath(chosen, buildCorridorPath(chosen.root.position.x, chosen.root.position.z, 1.35, -4.65), Math.PI, 'coffee', 'Minum Kopi di Pantry');
        scheduleAction(4200, () => { if (!hasActiveTask && chosen.state === 'coffee') sayIn3D(chosen, 'Istirahat sebentar, seduh kopi ☕', 3200); });
        scheduleAction(9800, () => { if (!hasActiveTask) sendToDesk(chosen); });
      } else {
        movePath(chosen, buildCorridorPath(chosen.root.position.x, chosen.root.position.z, -1.65, -4.82), 0, 'sofa', 'Duduk Santai di Sofa');
        scheduleAction(4200, () => { if (!hasActiveTask && chosen.state === 'sofa') sayIn3D(chosen, 'Menunggu arahan tugas baru...', 3200); });
        scheduleAction(10500, () => { if (!hasActiveTask) sendToDesk(chosen); });
      }
    }

    const STAFF_CHAT_PAIRS = [
      ['TLS', 'SOS', 'Hai Ainun, naskah siap ✍️', 'Mantap Siti! Siap posting 📣'],
      ['GBR', 'PRD', 'Budi, desain sudah jadi 🎨', 'Oke Maya, lanjut rakit! 🎬'],
      ['ANL', 'ADM', 'Admin, tren konten naik 🔍', 'Siap Rina, dicatat ya 🧠'],
      ['CEC', 'ADM', 'Semangat tim! Aman? 👑', 'Aman Pak Cecep, siap! ⚡'],
      ['SOS', 'ANL', 'Rina, cek captionku ya 📱', 'Siap Ainun, rapi! ✅'],
      ['LN1', 'TLS', 'Butuh bantu riset, Siti? 🧩', 'Boleh! Cek ide baru ya 📝'],
      ['PRD', 'CEC', 'Pak Cecep, draf video siap 🎥', 'Bagus Budi, lanjut QC! 👍'],
      ['ADM', 'GBR', 'Maya, butuh gambar promo 🖼️', 'Siap Admin, langsung! ✨']
    ];

    setInterval(() => { if (!isPaused && !hasActiveTask) runIdleLifeCycleStep(); }, 12500);
    setInterval(() => {
      if (isPaused || hasActiveTask) return;
      const [c1, c2, m1, m2] = STAFF_CHAT_PAIRS[banterIdx++ % STAFF_CHAT_PAIRS.length];
      const a1 = agents.find((a) => a.staff.code === c1), a2 = agents.find((a) => a.staff.code === c2);
      if (!a1 || !a2 || a1.bubbleSprite.visible || a2.bubbleSprite.visible) return;
      sayIn3D(a1, m1, 3400);
      setTimeout(() => { if (!isPaused && !hasActiveTask && a2) sayIn3D(a2, m2, 3400); }, 1500 / simSpeed);
    }, 9500);

    function setWorkflowStep(txt) {
      const mStep = /Tahap (\d)\/5/.exec(txt);
      if (mStep) manualStepIdx = parseInt(mStep[1], 10);
      document.getElementById('wfStepText').textContent = txt;
      const topTxt = document.getElementById('topWfBannerText');
      if (topTxt) topTxt.textContent = txt;
    }
    document.getElementById('topNextStepBtn').addEventListener('click', () => document.getElementById('nextStepBtn').click());
    document.getElementById('closeTopWfBannerBtn').addEventListener('click', () => document.getElementById('topWorkflowBanner').classList.add('hidden'));

    function startSequentialOfficeRoutine() {
      clearAllSequences(); hasActiveTask = true;
      agents.forEach((a) => { if (a.state === 'coffee' || a.state === 'sofa') sendToDesk(a); });
      const cecep = agents.find((a) => a.staff.code === 'CEC'), admin = agents.find((a) => a.staff.code === 'ADM');
      const siti = agents.find((a) => a.staff.code === 'TLS'), maya = agents.find((a) => a.staff.code === 'GBR');
      const rina = agents.find((a) => a.staff.code === 'ANL'), ainun = agents.find((a) => a.staff.code === 'SOS');
      const budi = agents.find((a) => a.staff.code === 'PRD');

      scheduleAction(800, () => {
        setWorkflowStep('Tahap 1/5 · Arahan Cecep → Admin AI');
        sayIn3D(cecep, 'Siapkan konten promo hari ini'); sayIn3D(admin, 'Siap! Menerima arahan Cecep');
        movePath(admin, buildCorridorPath(admin.root.position.x, admin.root.position.z, -5.8, -3.3), -1.2, 'meeting', 'Menghadap Cecep');
        spawnDataPacket('CEC', 'ADM');
      });
      scheduleAction(5500, () => {
        sendToDesk(admin);
        setWorkflowStep('Tahap 2/5 · Penulis (Siti), Gambar (Maya) & Produksi');
        sayIn3D(siti, 'Menulis naskah & catat ke Sheets'); sayIn3D(maya, 'Menyiapkan desain visual');
        if (budi) sayIn3D(budi, 'Menyiapkan rakitan produksi');
      });
      scheduleAction(11000, () => {
        setWorkflowStep('Tahap 3/5 · Pemeriksaan Editor (Rina)');
        movePath(rina, buildCorridorPath(rina.root.position.x, rina.root.position.z, -6.75, 2.0), 0, 'meeting', 'Audit & Edit Konten');
        sayIn3D(rina, 'Memeriksa kualitas sebelum persetujuan');
      });
      scheduleAction(16500, () => {
        sendToDesk(rina);
        setWorkflowStep('Tahap 4/5 · Persetujuan Pemilik & Posting (Ainun)');
        movePath(ainun, buildCorridorPath(ainun.root.position.x, ainun.root.position.z, -5.8, -3.3), -1.2, 'meeting', 'Posting Halaman Facebook');
        sayIn3D(ainun, 'Draf disetujui, siap posting!'); spawnDataPacket('SOS', 'CEC');
      });
      scheduleAction(22000, () => {
        sendToDesk(ainun); setWorkflowStep('Standby · Menunggu Perintah Berikutnya'); hasActiveTask = false;
      });
    }

    function triggerMeetingOneByOne() {
      clearAllSequences(); hasActiveTask = true;
      setWorkflowStep('Briefing Tim · Koridor Tengah');
      addLog('Briefing Tim dimulai — Seluruh staf berkumpul di koridor tengah.');
      const spots = { CEC: { x: -6.2, z: 0.4 }, ADM: { x: -3.4, z: 0.4 }, TLS: { x: -7.2, z: 1.5 }, SOS: { x: -5.8, z: 1.5 }, ANL: { x: -4.4, z: 0.4 }, GBR: { x: -2.4, z: 1.2 }, PRD: { x: -4.2, z: 1.5 }, LN1: { x: -2.8, z: 1.7 } };
      agents.forEach((ag, i) => scheduleAction(i * 550, () => {
        const sp = spots[ag.staff.code] || { x: -4.8, z: 1.1 };
        movePath(ag, buildCorridorPath(ag.root.position.x, ag.root.position.z, sp.x, sp.z), Math.atan2(-4.8 - sp.x, 1.0 - sp.z), 'meeting', 'Briefing Tim');
        sayIn3D(ag, i === 0 ? 'Mari kita bahas target konten minggu ini' : 'Menuju rapat briefing tim', 3200);
      }));
    }

    function triggerQCPhase() {
      clearAllSequences(); hasActiveTask = true;
      setWorkflowStep('Cek Kualitas · Audit Rina');
      agents.forEach(sendToDesk);
      const rina = agents.find((a) => a.staff.code === 'ANL');
      scheduleAction(600, () => {
        movePath(rina, buildCorridorPath(rina.root.position.x, rina.root.position.z, -5.8, -3.3), -1.2, 'meeting', 'Audit Kualitas');
        sayIn3D(rina, 'Memeriksa kualitas naskah & gambar...'); spawnDataPacket('ANL', 'CEC');
      });
    }

    function triggerSitDownOneByOne() {
      clearAllSequences(); hasActiveTask = false;
      setWorkflowStep('Standby · Kembali ke Meja');
      agents.forEach((ag, i) => scheduleAction(i * 450, () => { sayIn3D(ag, 'Kembali bekerja di meja', 2400); sendToDesk(ag); }));
    }
