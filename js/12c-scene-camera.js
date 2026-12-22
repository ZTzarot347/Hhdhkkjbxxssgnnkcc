/* 7c. Kamera & orbit */

    /* Kamera & Orbit */
    const MAIN_THETA = 0.74, MAIN_PHI = 1.22, MAIN_TARGET = new THREE.Vector3(-5.15, 0.72, 0.35);
    const ROOM_BOX = { minX: -11.15, maxX: 3.15, minZ: -6.4, maxZ: 7.35, maxY: 4.7 };

    function computeFitRadius(theta, phi, target, aspect, margin = 0.95) {
      const corners = [];
      [ROOM_BOX.minX, ROOM_BOX.maxX].forEach((x) => [ROOM_BOX.minZ, ROOM_BOX.maxZ].forEach((z) => [0, ROOM_BOX.maxY].forEach((y) => corners.push(new THREE.Vector3(x, y, z)))));
      const cam = new THREE.PerspectiveCamera(camera.fov, aspect, 0.1, 200), sp = Math.sin(phi);
      let lo = 6, hi = 120;
      for (let i = 0; i < 26; i++) {
        const mid = (lo + hi) / 2;
        cam.position.set(target.x + mid * sp * Math.sin(theta), target.y + mid * Math.cos(phi), target.z + mid * sp * Math.cos(theta));
        cam.lookAt(target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        const fits = corners.every((c) => { const v = c.clone().project(cam); return v.z < 1 && Math.abs(v.x) <= margin && Math.abs(v.y) <= margin; });
        if (fits) hi = mid; else lo = mid;
      }
      return hi;
    }

    function getMainRadius() {
      return computeFitRadius(MAIN_THETA, MAIN_PHI, MAIN_TARGET, Math.max(0.2, container.clientWidth / Math.max(1, container.clientHeight)));
    }

    let camAutoFit = true;
    const initRadius = getMainRadius();
    const camState = {
      theta: MAIN_THETA, phi: MAIN_PHI, radius: initRadius, target: MAIN_TARGET.clone(),
      goalTheta: MAIN_THETA, goalPhi: MAIN_PHI, goalRadius: initRadius, goalTarget: MAIN_TARGET.clone(),
      isDragging: false, downX: 0, downY: 0, lastX: 0, lastY: 0
    };

    const CAM_KEY = 'kantor2_cam_v2', CAM_LOCK_KEY = 'kantor2_cam_lock_v1';
    let camLocked = false, lockedCamPreset = null, preFocusCam = null;

    function captureCamSnapshot() {
      return { auto: camAutoFit, t: camState.goalTheta, p: camState.goalPhi, r: camState.goalRadius, x: camState.goalTarget.x, y: camState.goalTarget.y, z: camState.goalTarget.z };
    }
    function applyCamSnapshot(snap, instant = false) {
      if (!snap) return;
      if (snap.auto) {
        goMainCamera();
        if (instant) { camState.theta = camState.goalTheta; camState.phi = camState.goalPhi; camState.radius = camState.goalRadius; camState.target.copy(camState.goalTarget); }
        return;
      }
      if (![snap.t, snap.p, snap.r, snap.x, snap.y, snap.z].every(Number.isFinite)) return;
      camAutoFit = false;
      camState.goalTheta = snap.t; camState.goalPhi = Math.max(0.28, Math.min(1.42, snap.p));
      camState.goalRadius = Math.max(6, Math.min(90, snap.r)); camState.goalTarget.set(snap.x, snap.y, snap.z);
      if (instant) { camState.theta = camState.goalTheta; camState.phi = camState.goalPhi; camState.radius = camState.goalRadius; camState.target.copy(camState.goalTarget); }
      syncFocusSliders();
    }
    function saveCamLockState() { try { localStorage.setItem(CAM_LOCK_KEY, JSON.stringify({ locked: camLocked, preset: lockedCamPreset })); } catch (_) {} }
    function syncCamLockUI() {
      const btn = document.getElementById('camLockBtn'), hint = document.getElementById('camLockHint');
      if (btn) {
        btn.textContent = camLocked ? '🔒 Terkunci' : '🔓 Terbuka';
        btn.setAttribute('aria-pressed', String(camLocked));
        btn.className = camLocked
          ? 'px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-extrabold shrink-0 transition'
          : 'px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-extrabold shrink-0 transition';
      }
      if (hint) hint.textContent = camLocked ? 'Setelan kamera terkunci. Tekan Sorot lalu X untuk kembali ke posisi ini.' : 'Kunci setelan kamera agar kembali otomatis setelah Sorot ditutup';
      ['camFocusX', 'camFocusY', 'camFocusZ', 'resetFocusTargetBtn'].forEach((id) => { const el = document.getElementById(id); if (el) el.disabled = camLocked; });
    }
    function saveCam() {
      if (camLocked || selectedAgent) return;
      try { localStorage.setItem(CAM_KEY, JSON.stringify(captureCamSnapshot())); } catch (_) {}
    }
    (function restoreCam() {
      try {
        const lockData = JSON.parse(localStorage.getItem(CAM_LOCK_KEY) || 'null');
        if (lockData && lockData.locked && lockData.preset) { camLocked = true; lockedCamPreset = lockData.preset; applyCamSnapshot(lockedCamPreset, true); return; }
        const d = JSON.parse(localStorage.getItem(CAM_KEY) || 'null');
        if (d && !d.auto) applyCamSnapshot(d, true);
      } catch (_) {}
    })();

    let _saveCamTimer = null;
    function scheduleSaveCam() { clearTimeout(_saveCamTimer); _saveCamTimer = setTimeout(saveCam, 400); }
    canvas.addEventListener('pointerup', scheduleSaveCam);
    canvas.addEventListener('wheel', scheduleSaveCam, { passive: true });

    function goMainCamera() {
      camAutoFit = true; camState.goalTheta = MAIN_THETA; camState.goalPhi = MAIN_PHI;
      camState.goalRadius = getMainRadius(); camState.goalTarget.copy(MAIN_TARGET);
      syncFocusSliders();
    }

    const raycaster = new THREE.Raycaster(), pointerNDC = new THREE.Vector2();
    let activePointerId = null;
    function endDrag() {
      camState.isDragging = false;
      if (activePointerId !== null) { try { canvas.releasePointerCapture(activePointerId); } catch (_) {} }
      activePointerId = null;
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (camState.isDragging && e.pointerId !== activePointerId) return;
      activePointerId = e.pointerId;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      camState.isDragging = true; if (!camLocked) camAutoFit = false;
      camState.downX = e.clientX; camState.downY = e.clientY; camState.lastX = e.clientX; camState.lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!camState.isDragging || e.pointerId !== activePointerId) return;
      if (e.pointerType === 'mouse' && e.buttons === 0) return endDrag();
      if (!camLocked) {
        camAutoFit = false;
        camState.goalTheta -= (e.clientX - camState.lastX) * 0.006;
        camState.goalPhi = Math.max(0.28, Math.min(1.42, camState.goalPhi - (e.clientY - camState.lastY) * 0.006));
      }
      camState.lastX = e.clientX; camState.lastY = e.clientY;
    });
    window.addEventListener('pointerup', (e) => {
      if (camState.isDragging && e.pointerId === activePointerId) {
        if (Math.hypot(e.clientX - camState.downX, e.clientY - camState.downY) < 6) {
          const rect = canvas.getBoundingClientRect();
          pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointerNDC, camera);
          const hits = raycaster.intersectObjects(clickableMeshes);
          if (hits.length > 0) {
            if (hits[0].object.userData.isWallBoard) openInlineBoardEditor();
            else if (hits[0].object.userData.agent) focusOnAgent(hits[0].object.userData.agent);
          }
        }
        endDrag();
      }
    });
    window.addEventListener('pointercancel', (e) => { if (e.pointerId === activePointerId) endDrag(); });
    canvas.addEventListener('lostpointercapture', (e) => { if (e.pointerId === activePointerId) endDrag(); });
    window.addEventListener('blur', endDrag);

    function resyncCamera() { endDrag(); clock.getDelta(); window.dispatchEvent(new Event('resize')); }
    document.addEventListener('visibilitychange', () => { if (document.hidden) { saveCam(); endDrag(); } else resyncCamera(); });
    window.addEventListener('pagehide', () => { saveCam(); endDrag(); });
    window.addEventListener('pageshow', resyncCamera);
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault(); if (camLocked) return; camAutoFit = false;
      camState.goalRadius = Math.max(6.0, Math.min(90, camState.goalRadius + e.deltaY * 0.03));
    }, { passive: false });

    function updateCamera(elapsed) {
      if (document.body.classList.contains('clean-mode') && autoPanActive && !camState.isDragging) {
        camState.goalTheta = Math.sin(elapsed * 0.25) * 0.32;
      }
      camState.theta += (camState.goalTheta - camState.theta) * 0.09;
      camState.phi += (camState.goalPhi - camState.phi) * 0.09;
      camState.radius += (camState.goalRadius - camState.radius) * 0.09;
      camState.target.lerp(camState.goalTarget, 0.09);
      const sp = Math.sin(camState.phi);
      camera.position.set(
        camState.target.x + camState.radius * sp * Math.sin(camState.theta),
        camState.target.y + camState.radius * Math.cos(camState.phi),
        camState.target.z + camState.radius * sp * Math.cos(camState.theta)
      );
      camera.lookAt(camState.target);
    }

    const camLockBtn = document.getElementById('camLockBtn');
    if (camLockBtn) {
      camLockBtn.addEventListener('click', () => {
        camLocked = !camLocked;
        if (camLocked) {
          lockedCamPreset = (selectedAgent && preFocusCam) ? preFocusCam : captureCamSnapshot();
          saveCamLockState();
          showToast('Kamera dikunci!');
        } else {
          saveCamLockState(); saveCam();
          showToast('Gembok kamera dibuka.');
        }
        syncCamLockUI();
      });
    }
    syncCamLockUI();

    document.querySelectorAll('.cam-btn').forEach((btn) => btn.addEventListener('click', () => {
      if (camLocked) return showToast('Kamera sedang digembok. Buka gembok untuk ubah preset.');
      selectedAgent = null; document.getElementById('staffFocusCard').classList.add('hidden');
      document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('bg-[#1a73e8]', 'text-white'));
      btn.classList.add('bg-[#1a73e8]', 'text-white');
      const m = btn.dataset.cam;
      if (m === 'normal') goMainCamera();
      else if (m === 'far') { camAutoFit = false; camState.goalTheta = MAIN_THETA; camState.goalPhi = 1.1; camState.goalRadius = getMainRadius() * 1.25; camState.goalTarget.set(-5.15, 0.7, 0.0); }
      else if (m === 'manager') { camAutoFit = false; camState.goalTheta = 0.2; camState.goalPhi = 1.12; camState.goalRadius = 9.5; camState.goalTarget.set(-7.4, 1.1, -3.6); }
      syncFocusSliders(); saveCam();
    }));
    document.getElementById('zoomInBtn').addEventListener('click', () => {
      if (camLocked) return showToast('Kamera sedang digembok.');
      camAutoFit = false; camState.goalRadius = Math.max(6.0, camState.goalRadius * 0.82); saveCam();
    });
    document.getElementById('zoomOutBtn').addEventListener('click', () => {
      if (camLocked) return showToast('Kamera sedang digembok.');
      camAutoFit = false; camState.goalRadius = Math.min(90, camState.goalRadius * 1.2); saveCam();
    });
    document.getElementById('resetCamBtn').addEventListener('click', () => {
      selectedAgent = null; document.getElementById('staffFocusCard').classList.add('hidden');
      if (camLocked && lockedCamPreset) { applyCamSnapshot(lockedCamPreset); return showToast('Kamera dikembalikan ke posisi gembok.'); }
      document.querySelectorAll('.cam-btn').forEach((b) => {
        const on = b.dataset.cam === 'normal';
        b.classList.toggle('bg-[#1a73e8]', on); b.classList.toggle('text-white', on); b.classList.toggle('text-slate-200', !on);
      });
      goMainCamera(); saveCam();
    });

    function syncFocusSliders() {
      const fx = document.getElementById('camFocusX'), fy = document.getElementById('camFocusY'), fz = document.getElementById('camFocusZ');
      if (!fx || !fy || !fz) return;
      fx.value = camState.goalTarget.x.toFixed(2); fy.value = camState.goalTarget.y.toFixed(2); fz.value = camState.goalTarget.z.toFixed(2);
      document.getElementById('camFocusXVal').textContent = camState.goalTarget.x.toFixed(1);
      document.getElementById('camFocusYVal').textContent = camState.goalTarget.y.toFixed(1);
      document.getElementById('camFocusZVal').textContent = camState.goalTarget.z.toFixed(1);
    }
    ['camFocusX', 'camFocusY', 'camFocusZ'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => {
        camAutoFit = false;
        const x = parseFloat(document.getElementById('camFocusX').value);
        const y = parseFloat(document.getElementById('camFocusY').value);
        const z = parseFloat(document.getElementById('camFocusZ').value);
        camState.goalTarget.set(x, y, z);
        document.getElementById('camFocusXVal').textContent = x.toFixed(1);
        document.getElementById('camFocusYVal').textContent = y.toFixed(1);
        document.getElementById('camFocusZVal').textContent = z.toFixed(1);
        scheduleSaveCam();
      });
    });
    const resetFocusBtn = document.getElementById('resetFocusTargetBtn');
    if (resetFocusBtn) resetFocusBtn.addEventListener('click', () => { camAutoFit = false; camState.goalTarget.copy(MAIN_TARGET); syncFocusSliders(); saveCam(); });
    syncFocusSliders();
