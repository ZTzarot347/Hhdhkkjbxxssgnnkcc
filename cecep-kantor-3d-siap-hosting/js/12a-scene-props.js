/* 7a. Log, tekstur, papan dinding, pencahayaan, furnitur, paket data */
    /* =========================================================================
       7. SCENE 3D THREE.JS (KANTOR VIRTUAL 8 STAF, PAPAN DINDING, & KAMERA)
       ========================================================================= */
    const ACTIVITY_LOG = [];
    let labelsVisible = runtimeConfig.labelsVisible !== false;
    let statusIconsVisible = runtimeConfig.statusIconsVisible !== false;
    let autoPanActive = true;
    let selectedAgent = null;
    let simSpeed = 1;
    let isPaused = false;

    function addLog(text) {
      const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':');
      ACTIVITY_LOG.unshift({ time, text });
      const fst = document.getElementById('footerStatusText');
      if (fst) fst.textContent = text;
      if (activePanel === 'projects') renderDrawer();
    }

    function createSoftStoneFloorTexture() {
      const c = document.createElement('canvas'); c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#dde3ea'; ctx.fillRect(0, 0, 512, 512);
      const size = 128, shades = ['#e2e7ee', '#d8dfe7', '#dfe5ec', '#d4dce4'];
      for (let r = 0; r < 4; r++) {
        for (let col = 0; col < 4; col++) {
          ctx.fillStyle = shades[(r + col) % 4];
          ctx.fillRect(col * size + 1, r * size + 1, size - 2, size - 2);
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; ctx.lineWidth = 2;
          ctx.strokeRect(col * size, r * size, size, size);
        }
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(6, 4);
      return tex;
    }

    function createMonitorScreenTexture(type) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 144;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 256, 144);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 256, 20);
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(12, 10, 4, 0, Math.PI * 2); ctx.fill();
      if (type === 'chart') {
        ['#38bdf8', '#4ade80', '#fbbf24', '#38bdf8', '#a78bfa'].forEach((col, i) => {
          const h = 30 + ((i * 23) % 65);
          ctx.fillStyle = col; ctx.fillRect(28 + i * 40, 124 - h, 24, h);
        });
      } else if (type === 'art') {
        ctx.fillStyle = '#ec4899'; ctx.beginPath(); ctx.arc(78, 80, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(112, 88, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(154, 46, 72, 66);
      } else if (type === 'check') {
        ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(198, 82, 24, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(186, 82); ctx.lineTo(195, 91); ctx.lineTo(211, 72); ctx.stroke();
        ctx.fillStyle = '#4ade80'; ctx.fillRect(24, 48, 120, 14);
        ctx.fillStyle = '#64748b'; ctx.fillRect(24, 74, 136, 10); ctx.fillRect(24, 96, 104, 10);
      } else if (type === 'dash') {
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(20, 36, 98, 42);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(132, 36, 104, 42);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(20, 90, 216, 34);
        ctx.fillStyle = '#4ade80'; ctx.fillRect(30, 102, 140, 10);
      } else {
        ctx.fillStyle = '#60a5fa'; ctx.fillRect(22, 38, 130, 12);
        ctx.fillStyle = '#475569'; ctx.fillRect(22, 64, 190, 8); ctx.fillRect(22, 82, 165, 8); ctx.fillRect(22, 100, 180, 8);
      }
      return new THREE.CanvasTexture(c);
    }

    function createDeskBackPlaceholderTexture(text) {
      const c = document.createElement('canvas'); c.width = 320; c.height = 160;
      const ctx = c.getContext('2d');
      const clean = (text || '').trim();
      ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 320, 160);
      if (!clean) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.font = '700 20px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('• • •', 160, 80);
      } else {
        ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const rawLines = clean.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        let fontSize = 56; const maxW = 286, maxH = 132;
        const wrapLines = (size) => {
          ctx.font = `800 ${size}px Inter, sans-serif`;
          const out = [];
          rawLines.forEach((line) => {
            if (ctx.measureText(line).width <= maxW) out.push(line);
            else {
              let cur = '';
              line.split(/\s+/).forEach((w) => {
                const test = cur ? cur + ' ' + w : w;
                if (ctx.measureText(test).width <= maxW) cur = test;
                else { if (cur) out.push(cur); cur = w; }
              });
              if (cur) out.push(cur);
            }
          });
          return out;
        };
        let finalLines = wrapLines(fontSize);
        while (fontSize > 14) {
          finalLines = wrapLines(fontSize);
          const widest = Math.max(...finalLines.map((l) => ctx.measureText(l).width));
          if (widest <= maxW && finalLines.length * (fontSize * 1.18) <= maxH) break;
          fontSize -= 2;
        }
        ctx.font = `800 ${fontSize}px Inter, sans-serif`;
        const lh = fontSize * 1.18, sy = 80 - ((finalLines.length - 1) * lh) / 2;
        finalLines.forEach((ln, idx) => ctx.fillText(ln, 160, sy + idx * lh));
      }
      return new THREE.CanvasTexture(c);
    }

    function createHeadNameBadge(personName) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 96;
      const ctx = c.getContext('2d');
      ctx.font = '800 32px Inter, sans-serif';
      const boxW = Math.max(120, Math.min(460, ctx.measureText(personName).width + 44));
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect((512 - boxW) / 2, 16, boxW, 64, 16); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(personName, 256, 48);
      return new THREE.CanvasTexture(c);
    }

    function createSpeechBubbleTexture(text) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(12, 10, 488, 86, 22); ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(12, 10, 488, 86, 22); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.moveTo(238, 94); ctx.lineTo(274, 94); ctx.lineTo(256, 118); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.font = '700 25px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text.length > 34 ? text.slice(0, 32) + '…' : text, 256, 53);
      return new THREE.CanvasTexture(c);
    }

    function createDeskDivisionPlate(divisionTitle) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 96;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1a73e8'; ctx.beginPath(); ctx.roundRect(6, 6, 500, 84, 14); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(6, 6, 500, 84, 14); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.font = '800 32px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(divisionTitle, 256, 49);
      return new THREE.CanvasTexture(c);
    }

    function createFloatingStatusIcon(emoji) {
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)'; ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1a73e8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke();
      ctx.font = '56px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(emoji, 64, 68);
      return new THREE.CanvasTexture(c);
    }

    function createPosterTexture(line1, line2, line3, bgHex, borderHex, textHex) {
      const c = document.createElement('canvas'); c.width = 640; c.height = 420;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 640, 420);
      ctx.strokeStyle = borderHex; ctx.lineWidth = 20; ctx.strokeRect(10, 10, 620, 400);
      ctx.fillStyle = textHex; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lines = [line1, line2, line3].map((l) => (l || '').trim()).filter(Boolean);
      let fontSize = 46;
      while (fontSize > 18) {
        ctx.font = `800 ${fontSize}px Inter, sans-serif`;
        const widest = lines.length ? Math.max(...lines.map((l) => ctx.measureText(l).width)) : 0;
        if (widest <= 576) break;
        fontSize -= 2;
      }
      ctx.font = `800 ${fontSize}px Inter, sans-serif`;
      const stepY = fontSize * 1.45, startY = 210 - ((lines.length - 1) * stepY) / 2;
      lines.forEach((ln, idx) => ctx.fillText(ln, 320, startY + idx * stepY));
      return new THREE.CanvasTexture(c);
    }

    const statusSpriteRefs = {};
    function refreshStaffEmojiVisuals(code) {
      const codes = code ? [code] : Object.keys(statusSpriteRefs);
      codes.forEach((c) => {
        const sp = statusSpriteRefs[c];
        if (!sp) return;
        const oldMap = sp.material.map;
        sp.material.map = createFloatingStatusIcon(getStaffIcon(c));
        sp.material.needsUpdate = true;
        if (oldMap) oldMap.dispose();
      });
      if (agentUrlModal && agentUrlModal.classList.contains('hidden')) { try { renderAgentUrlRows(); } catch (e) {} }
      if (selectedAgent && codes.includes(selectedAgent.staff.code)) {
        const badge = document.getElementById('focusIconBadge');
        if (badge) badge.textContent = getStaffIcon(selectedAgent.staff.code);
      }
      if (activePanel === 'workspace') renderDrawer();
    }

    function staffEmojiSectionHtml() {
      const quick = ['👑','🧠','📣','✍️','🔍','🎨','🎬','🧩','💼','📊','🚀','💡','🛠️','📝','🎯','⭐','📈','🤖'];
      const rows = STAFF_CONFIG.map((s) => {
        const nm = (staffPacks[s.code] && staffPacks[s.code].headName) || s.code;
        return `
          <div class="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200">
            <button type="button" data-emo-apply="${s.code}" class="flex-1 min-w-0 text-left text-slate-800 font-semibold text-xs truncate">${escapeHtml(nm)}</button>
            <input type="text" data-emo-input="${s.code}" maxlength="8" value="${escapeHtml(getStaffIcon(s.code))}" class="w-12 h-8 text-center text-base rounded-lg border border-slate-300 bg-white" />
            <button type="button" data-emo-reset="${s.code}" class="px-2 h-8 rounded-lg bg-slate-200 hover:bg-slate-300 text-[10px] font-bold text-slate-700">Reset</button>
          </div>`;
      }).join('');
      return `
        <div class="p-2.5 rounded-xl bg-slate-100 border border-slate-200 space-y-2">
          <div class="font-bold text-slate-800 text-xs">Emoji Staf</div>
          <div class="text-[10.5px] text-slate-600">Ketuk emoji, lalu ketuk nama staf. Atau ketik langsung di kolom emoji.</div>
          <div class="flex flex-wrap gap-1">${quick.map((e) => `<button type="button" data-emo-pick="${e}" class="w-8 h-8 rounded-lg bg-white border border-slate-300 text-base">${e}</button>`).join('')}</div>
          <div class="space-y-1.5">${rows}</div>
        </div>`;
    }

    let pendingStaffEmoji = '';
    function bindStaffEmojiUI() {
      pendingStaffEmoji = '';
      document.querySelectorAll('[data-emo-pick]').forEach((b) => b.addEventListener('click', () => {
        pendingStaffEmoji = b.dataset.emoPick;
        document.querySelectorAll('[data-emo-pick]').forEach((x) => { x.style.outline = x === b ? '2px solid #1a73e8' : 'none'; });
        showToast(`Emoji ${pendingStaffEmoji} dipilih. Ketuk nama staf yang dituju.`);
      }));
      document.querySelectorAll('[data-emo-apply]').forEach((b) => b.addEventListener('click', () => {
        if (!pendingStaffEmoji) return showToast('Pilih emoji dulu, lalu ketuk nama staf.');
        const code = b.dataset.emoApply;
        if (applyStaffEmoji(code, pendingStaffEmoji)) {
          const inp = document.querySelector(`[data-emo-input="${code}"]`);
          if (inp) inp.value = getStaffIcon(code);
        }
        pendingStaffEmoji = '';
        document.querySelectorAll('[data-emo-pick]').forEach((x) => { x.style.outline = 'none'; });
      }));
      document.querySelectorAll('[data-emo-input]').forEach((inp) => inp.addEventListener('change', () => {
        const code = inp.dataset.emoInput;
        if (!inp.value.trim()) resetStaffEmoji(code);
        else applyStaffEmoji(code, inp.value);
        inp.value = getStaffIcon(code);
      }));
      document.querySelectorAll('[data-emo-reset]').forEach((b) => b.addEventListener('click', () => {
        const code = b.dataset.emoReset;
        resetStaffEmoji(code);
        const inp = document.querySelector(`[data-emo-input="${code}"]`);
        if (inp) inp.value = getStaffIcon(code);
      }));
    }

    const canvas = document.getElementById('office3dCanvas');
    const container = document.getElementById('viewportContainer');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbe3ec);

    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 200);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 0.85);
    scene.add(hemiLight);
    const sunLight = new THREE.DirectionalLight(0xfffbeb, 0.78);
    sunLight.position.set(-12, 16, 12); sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -15; sunLight.shadow.camera.right = 15;
    sunLight.shadow.camera.top = 12; sunLight.shadow.camera.bottom = -12;
    scene.add(sunLight);

    // Bintang berada di atas garis dinding/denah agar terlihat sebagai langit malam, bukan dekorasi lantai.
    const nightStarGeometry = new THREE.BufferGeometry();
    const nightStarPositions = [];
    for (let i = 0; i < 150; i++) {
      const u = ((i * 73) % 149) / 148;
      const v = ((i * 47) % 151) / 150;
      const w = ((i * 29) % 157) / 156;
      nightStarPositions.push(-15.5 + u * 21.5, 5.0 + v * 7.8, -4.5 + w * 8.5);
    }
    nightStarGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nightStarPositions, 3));
    const nightStarMaterial = new THREE.PointsMaterial({ color: 0xeaf4ff, size: 0.075, transparent: true, opacity: 0.92, sizeAttenuation: true, depthWrite: false });
    const nightStars = new THREE.Points(nightStarGeometry, nightStarMaterial);
    nightStars.visible = false;
    nightStars.frustumCulled = false;
    scene.add(nightStars);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.3, 13), new THREE.MeshStandardMaterial({ map: createSoftStoneFloorTexture(), roughness: 0.65 }));
    floor.position.set(-4.0, -0.15, 0); floor.receiveShadow = true; scene.add(floor);

    const execFloor = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.025, 4.9), new THREE.MeshStandardMaterial({ color: 0xd9b98c, roughness: 0.65 }));
    execFloor.position.set(-7.5, 0.012, -3.65); execFloor.receiveShadow = true; scene.add(execFloor);

    const execRug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.02, 2.5), new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.9 }));
    execRug.position.set(-7.6, 0.028, -3.4); execRug.receiveShadow = true; scene.add(execRug);

    const glassMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.28, roughness: 0.1 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
    const gFront = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.3, 0.06), glassMat); gFront.position.set(-8.2, 1.15, -1.2);
    const gFrontTop = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.08, 0.08), frameMat); gFrontTop.position.set(-8.2, 2.3, -1.2);
    const gSide = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.3, 4.9), glassMat); gSide.position.set(-4.2, 1.15, -3.65);
    const gSideTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.9), frameMat); gSideTop.position.set(-4.2, 2.3, -3.65);
    const gPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.34, 0.1), frameMat); gPost.position.set(-5.6, 1.17, -1.2);
    scene.add(gFront, gFrontTop, gSide, gSideTop, gPost);

    function addVisitorChair(x, z, rotY = Math.PI) {
      const ch = new THREE.Group();
      const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
      const backMat = new THREE.MeshStandardMaterial({ color: 0x1a73e8, roughness: 0.45 });
      const legMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5, roughness: 0.35 });
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.08, 0.48), seatMat); seat.position.set(0, 0.45, 0); seat.castShadow = true;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.54, 0.07), backMat); back.position.set(0, 0.74, -0.21); back.castShadow = true;
      ch.add(seat, back);
      [[-0.20, -0.19], [0.20, -0.19], [-0.20, 0.19], [0.20, 0.19]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.44, 10), legMat);
        leg.position.set(lx, 0.22, lz); leg.castShadow = true; ch.add(leg);
      });
      ch.position.set(x, 0, z); ch.rotation.y = rotY; scene.add(ch);
    }
    addVisitorChair(-8.05, -2.55, Math.PI);
    addVisitorChair(-6.95, -2.55, Math.PI);

    const softWallMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.85 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(14.0, 4.6, 0.25), softWallMat);
    backWall.position.set(-4.0, 2.3, -6.2); backWall.receiveShadow = true; scene.add(backWall);

    const wallWoodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.62 });
    const wallLightWoodMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.56 });
    const wallGrooveMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.75 });
    const woodCladdingBase = new THREE.Mesh(new THREE.BoxGeometry(13.7, 3.65, 0.06), wallWoodMat);
    woodCladdingBase.position.set(-4.0, 2.15, -6.05); woodCladdingBase.receiveShadow = true; scene.add(woodCladdingBase);

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 6; c++) {
        const rectPanel = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.68, 0.035), (r + c) % 2 === 0 ? wallLightWoodMat : wallWoodMat);
        rectPanel.position.set(-9.6 + c * 2.24, 1.28 + r * 1.76, -6.01); rectPanel.receiveShadow = true; scene.add(rectPanel);
      }
    }
    [-5.85, -3.6, -1.35, 0.9].forEach((vx) => {
      const vTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.62, 0.045), wallGrooveMat);
      vTrim.position.set(vx, 2.15, -6.00); scene.add(vTrim);
    });
    const hTrim = new THREE.Mesh(new THREE.BoxGeometry(13.68, 0.06, 0.045), wallGrooveMat);
    hTrim.position.set(-4.0, 2.16, -6.00); scene.add(hTrim);

    const wallStatsBars = [];
    const statsBoard = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.32, 0.08), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 }));
    statsBoard.position.set(-1.65, 2.92, -5.94); scene.add(statsBoard);
    for (let b = 0; b < 6; b++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.6, 0.04), new THREE.MeshBasicMaterial({ color: b % 2 === 0 ? 0x38bdf8 : 0x4ade80 }));
      bar.position.set(-2.55 + b * 0.36, 2.62, -5.88); scene.add(bar); wallStatsBars.push(bar);
    }

    const capMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.6 });
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.25, 13), softWallMat); leftWall.position.set(-11, 0.625, 0); leftWall.receiveShadow = true;
    const leftCap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.06, 13.05), capMat); leftCap.position.set(-11, 1.28, 0);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.25, 13), softWallMat); rightWall.position.set(3.0, 0.625, 0); rightWall.receiveShadow = true;
    const rightCap = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.06, 13.05), capMat); rightCap.position.set(3.0, 1.28, 0);
    scene.add(leftWall, leftCap, rightWall, rightCap);

    const windowPaneMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe });

    /* Papan Layar Dinding Utama */
    const centerLogoGroup = new THREE.Group();
    const logoBackPlate = new THREE.Mesh(new THREE.BoxGeometry(4.12, 1.74, 0.14), new THREE.MeshStandardMaterial({ color: 0x1a73e8, roughness: 0.35, metalness: 0.25 }));
    logoBackPlate.position.set(0, 0, -0.05); logoBackPlate.castShadow = true;
    const logoTrim = new THREE.Mesh(new THREE.BoxGeometry(4.24, 1.86, 0.06), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.5 }));
    logoTrim.position.set(0, 0, -0.10);
    const centerLogoSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.92, 1.56),
      new THREE.MeshBasicMaterial({ map: createPosterTexture(runtimeConfig.boardLine1, runtimeConfig.boardLine2, runtimeConfig.boardLine3, '#ffffff', '#4f46e5', '#4f46e5') })
    );
    centerLogoSign.position.set(0, 0, 0.03);
    centerLogoSign.userData.isWallBoard = true; logoBackPlate.userData.isWallBoard = true;
    centerLogoGroup.add(logoTrim, logoBackPlate, centerLogoSign);
    centerLogoGroup.position.set(-7.5, 2.95, -5.88);
    scene.add(centerLogoGroup);

    function refreshCenterBoardTexture() {
      if (centerLogoSign.material.map) centerLogoSign.material.map.dispose();
      centerLogoSign.material.map = createPosterTexture(runtimeConfig.boardLine1, runtimeConfig.boardLine2, runtimeConfig.boardLine3, '#ffffff', '#4f46e5', '#4f46e5');
      centerLogoSign.material.needsUpdate = true;
    }

    const inlineBoardPopover = document.getElementById('inlineBoardPopover');
    const inlineBoardScaleRange = document.getElementById('inlineBoardScaleRange');

    function openInlineBoardEditor() {
      document.getElementById('inlineBoardLine1').value = runtimeConfig.boardLine1 || 'AI AGENT - CECEP';
      document.getElementById('inlineBoardLine2').value = runtimeConfig.boardLine2 || 'Bekerja Cerdas,';
      document.getElementById('inlineBoardLine3').value = runtimeConfig.boardLine3 || 'Berkreasi Tanpa Batas';
      inlineBoardScaleRange.value = runtimeConfig.boardScale || 1.0;
      document.getElementById('inlineBoardScaleVal').textContent = `Skala: ${Math.round((runtimeConfig.boardScale || 1) * 100)}%`;
      openTopPanel('inlineBoardPopover');
      playTone(580, 0.06);
    }

    ['inlineBoardLine1', 'inlineBoardLine2', 'inlineBoardLine3'].forEach((id, idx) => {
      document.getElementById(id).addEventListener('input', (e) => {
        runtimeConfig[idx === 0 ? 'boardLine1' : (idx === 1 ? 'boardLine2' : 'boardLine3')] = e.target.value;
        refreshCenterBoardTexture();
      });
    });
    inlineBoardScaleRange.addEventListener('input', (e) => {
      runtimeConfig.boardScale = parseFloat(e.target.value) || 1.0;
      document.getElementById('inlineBoardScaleVal').textContent = `Skala: ${Math.round(runtimeConfig.boardScale * 100)}%`;
      applyBoardAndPlaceholderScales();
    });
    document.querySelectorAll('.ibscale-btn').forEach((b) => {
      b.addEventListener('click', () => {
        runtimeConfig.boardScale = parseFloat(b.dataset.ibscale) || 1.0;
        inlineBoardScaleRange.value = runtimeConfig.boardScale;
        document.getElementById('inlineBoardScaleVal').textContent = `Skala: ${Math.round(runtimeConfig.boardScale * 100)}%`;
        applyBoardAndPlaceholderScales();
      });
    });
    document.getElementById('saveInlineBoardBtn').addEventListener('click', () => {
      persistProfilePrefs(); inlineBoardPopover.classList.add('hidden');
      showToast('Teks & ukuran papan dinding disimpan.');
    });
    document.getElementById('closeInlineBoardBtn').addEventListener('click', () => {
      persistProfilePrefs(); inlineBoardPopover.classList.add('hidden');
    });

    const LIGHTING_THEMES = [
      { name: 'Siang', bg: 0xdbe3ec, sunColor: 0xfffbeb, sunInt: 0.78, hemiInt: 0.85, winColor: 0xdbeafe, stars: false },
      { name: 'Sore', bg: 0xfde68a, sunColor: 0xfb923c, sunInt: 0.85, hemiInt: 0.72, winColor: 0xfed7aa, stars: false },
      { name: 'Pagi', bg: 0xe0f2fe, sunColor: 0xffffff, sunInt: 0.90, hemiInt: 0.92, winColor: 0xe0f2fe, stars: false },
      { name: 'Malam', bg: 0x071326, sunColor: 0x7896c8, sunInt: 0.34, hemiInt: 0.42, winColor: 0x1e3a8a, stars: true }
    ];
    let currentThemeIdx = runtimeConfig.siklus.suasana;
    function applyLightingTheme(idx) {
      const t = LIGHTING_THEMES[idx] || LIGHTING_THEMES[0];
      scene.background = new THREE.Color(t.bg);
      sunLight.color.setHex(t.sunColor); sunLight.intensity = t.sunInt;
      hemiLight.intensity = t.hemiInt; windowPaneMat.color.setHex(t.winColor);
      nightStars.visible = !!t.stars;
      nightStarMaterial.opacity = t.stars ? 0.95 : 0;
      document.getElementById('themeLabel').textContent = t.name;
      return t;
    }
    applyLightingTheme(currentThemeIdx);

    document.getElementById('themeCycleBtn').addEventListener('click', () => {
      currentThemeIdx = (currentThemeIdx + 1) % LIGHTING_THEMES.length;
      const t = applyLightingTheme(currentThemeIdx);
      runtimeConfig.siklus.suasana = currentThemeIdx;
      persistProfilePrefs(); playTone(660, 0.08);
      showToast('Suasana ruangan diubah ke: ' + t.name);
    });

    function addSofa(x, z) {
      const g = new THREE.Group();
      const fabricMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78 });
      const cushionMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.72 });
      const accentPillowMat = new THREE.MeshStandardMaterial({ color: 0x1a73e8, roughness: 0.65 });
      const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.4 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 0.88), fabricMat); base.position.set(0, 0.22, 0); base.castShadow = true; base.receiveShadow = true; g.add(base);
      [-0.72, 0, 0.72].forEach((cx) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.16, 0.78), cushionMat); seat.position.set(cx, 0.40, 0.03); seat.castShadow = true; g.add(seat);
      });
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.56, 0.22), fabricMat); back.position.set(0, 0.58, -0.33); back.castShadow = true; g.add(back);
      [-1.08, 1.08].forEach((ax) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.46, 0.88), fabricMat); arm.position.set(ax, 0.44, 0); arm.castShadow = true; g.add(arm);
      });
      [-0.84, 0.84].forEach((px, idx) => {
        const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.30, 0.14), accentPillowMat);
        pillow.position.set(px, 0.58, -0.16); pillow.rotation.z = idx === 0 ? -0.18 : 0.18; pillow.rotation.x = -0.18; g.add(pillow);
      });
      [[-1.04, -0.34], [1.04, -0.34], [-1.04, 0.34], [1.04, 0.34]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.12, 10), legMat); leg.position.set(lx, 0.06, lz); g.add(leg);
      });
      g.position.set(x, 0, z); scene.add(g);
    }
    addSofa(-1.65, -5.25);

    function addPlant(x, z, scale = 0.65) {
      const g = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26 * scale, 0.20 * scale, 0.40 * scale, 16), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
      pot.position.y = 0.20 * scale; pot.castShadow = true; g.add(pot);
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 });
      for (let i = 0; i < 7; i++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 10, 10), leafMat);
        leaf.scale.set(0.6, 1.55, 0.6); const ang = (i / 7) * Math.PI * 2;
        leaf.position.set(Math.cos(ang) * 0.15 * scale, 0.58 * scale, Math.sin(ang) * 0.15 * scale);
        leaf.rotation.z = Math.cos(ang) * 0.35; leaf.rotation.x = Math.sin(ang) * 0.35; leaf.castShadow = true; g.add(leaf);
      }
      g.position.set(x, 0, z); scene.add(g);
    }
    function addRestTable(x, z) {
      const g = new THREE.Group();
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.72), new THREE.MeshStandardMaterial({ color: 0xc89d6c, roughness: 0.5 }));
      top.position.y = 0.46; top.castShadow = true; top.receiveShadow = true; g.add(top);
      const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.4 });
      [[-0.62, -0.28], [0.62, -0.28], [-0.62, 0.28], [0.62, 0.28]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.44, 10), legMat); leg.position.set(lx, 0.22, lz); leg.castShadow = true; g.add(leg);
      });
      g.position.set(x, 0, z); scene.add(g);
    }
    addRestTable(-1.65, -4.15);

    function addCoffeePantry(x, z) {
      const g = new THREE.Group();
      const baseCab = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.82, 0.72), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 }));
      baseCab.position.y = 0.41; baseCab.castShadow = true;
      const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.06, 0.78), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35 }));
      counterTop.position.y = 0.85;
      const coffeeMachine = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.32), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.5 }));
      coffeeMachine.position.set(-0.55, 1.06, -0.05);
      g.add(baseCab, counterTop, coffeeMachine); g.position.set(x, 0, z); scene.add(g);
    }
    addCoffeePantry(1.55, -5.45);
    addPlant(-10.1, -5.3, 0.65); addPlant(-4.85, -5.3, 0.62); addPlant(2.35, -5.3, 0.62);
    addPlant(-10.35, 5.65, 0.62); addPlant(2.35, 5.35, 0.68);

    const activeDataPackets = [];
    function spawnDataPacket(fromStaffId, toStaffId) {
      const fromAg = agents.find((a) => a.staff.code === fromStaffId);
      const toAg = agents.find((a) => a.staff.code === toStaffId);
      if (!fromAg || !toAg) return;
      activeDataPackets.push({ progress: 0, speed: 0.85 });
      playTone(440, 0.09, 'triangle', 0.05);
    }
    function updateDataPackets(dt) {
      for (let i = activeDataPackets.length - 1; i >= 0; i--) {
        activeDataPackets[i].progress += dt * activeDataPackets[i].speed;
        if (activeDataPackets[i].progress >= 1) { playChime(); activeDataPackets.splice(i, 1); }
      }
    }

    const allLabels = [];
    const allStatusSprites = [];
    const clickableMeshes = [centerLogoSign, logoBackPlate];
    const deskPlateRefs = {};
    const deskBackPlaceholderRefs = {};
    const deskAccessoryRefs = {};
    const headBadgeRefs = {};

    function applyBoardAndPlaceholderScales() {
      const bScale = runtimeConfig.boardScale || 1.0;
      centerLogoGroup.scale.set(bScale, bScale, 1);
      const dScale = runtimeConfig.deskBadgeScale || 1.0;
      Object.values(deskBackPlaceholderRefs).forEach((mesh) => mesh.scale.set(dScale, dScale, 1));
    }

    function updateDeskBackPlaceholder(code, text) {
      const mesh = deskBackPlaceholderRefs[code];
      if (!mesh) return;
      if (mesh.material.map) mesh.material.map.dispose();
      mesh.material.map = createDeskBackPlaceholderTexture(text);
      mesh.material.needsUpdate = true;
    }
