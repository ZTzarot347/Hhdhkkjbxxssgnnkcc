/* 10. Animasi karakter & kontrol sheet */
    /* =========================================================================
       10. ANIMASI 3D KARAKTER & KONTROL SHEET
       ========================================================================= */
    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05) * (isPaused ? 0 : simSpeed);
      const elapsed = clock.getElapsedTime();
      if (nightStars.visible) nightStarMaterial.opacity = 0.84 + Math.sin(elapsed * 1.7) * 0.10;

      wallStatsBars.forEach((bar, i) => { bar.scale.y = 0.65 + Math.sin(elapsed * 2.4 + i) * 0.35; });

      Object.values(deskAccessoryRefs).forEach((acc, idx) => {
        const ag = agents.find((a) => a.staff.code === acc.code);
        const isBusy = ag && (ag.state === 'meeting' || ag.bubbleSprite.visible || (acc.code === 'ADM' && aiRequestInFlight));
        const wave = 0.5 + 0.5 * Math.sin(elapsed * (isBusy ? 9.5 : 2.2) + idx);
        if (acc.code === 'ADM' && acc.beacon) {
          acc.beacon.material.color.setHex(aiRequestInFlight ? (wave > 0.5 ? 0x38bdf8 : 0xfbbf24) : (wave > 0.4 ? 0x38bdf8 : 0x0284c7));
          if (acc.extra) acc.extra.material.color.setHex(wave > 0.5 ? 0x4ade80 : 0x166534);
        } else if (acc.code === 'SOS' && acc.beacon) {
          acc.beacon.material.color.setHex(isBusy ? 0xffffff : (wave > 0.5 ? 0xe0f2fe : 0x7dd3fc));
          acc.beacon.scale.setScalar(isBusy ? 1.0 + wave * 0.14 : 1.0);
        } else if (acc.code === 'ANL' && acc.beacon) {
          acc.beacon.material.color.setHex(isBusy ? (wave > 0.5 ? 0x4ade80 : 0x38bdf8) : 0x22c55e);
        } else if (acc.code === 'PRD' && acc.extra) {
          acc.extra.rotation.z = isBusy ? 0.08 + wave * 0.32 : 0.18;
        } else if (acc.code === 'CEC' && acc.extra) {
          acc.extra.rotation.y = elapsed * (isBusy ? 2.2 : 0.4);
        } else if (acc.beacon) {
          acc.beacon.scale.setScalar(isBusy ? 1.0 + wave * 0.2 : 1.0);
        }
      });

      updateDataPackets(dt);

      agents.forEach((ag) => {
        if (ag.mixer) ag.mixer.update(dt);
        const t = elapsed * 1.4 + ag.phase;
        ag.blinkTimer -= dt;
        if (ag.blinkTimer <= 0) {
          ag.eyePairGroup.scale.y = 0.08;
          if (ag.blinkTimer <= -0.11) { ag.eyePairGroup.scale.y = 1; ag.blinkTimer = 2.6 + Math.random() * 4.5; }
        }

        if (ag.state === 'walking' && ag.waypoints.length > 0) {
          const dest = ag.waypoints[0], dx = dest.x - ag.root.position.x, dz = dest.z - ag.root.position.z, dist = Math.hypot(dx, dz);
          if (dist < 0.09) {
            ag.root.position.x = dest.x; ag.root.position.z = dest.z; ag.waypoints.shift();
            if (ag.waypoints.length === 0) {
              ag.state = ag.nextState; playGlbClipIfAvailable(ag, ag.state);
              ag.statusText = ag.state === 'working' ? 'Bekerja di Meja' : (ag.state === 'coffee' ? 'Minum Kopi di Pantry' : (ag.state === 'sofa' ? 'Duduk Santai di Sofa' : ag.statusText));
              if (selectedAgent && selectedAgent.staff.code === ag.staff.code) document.getElementById('focusStatusPill').textContent = ag.statusText;
            }
          } else {
            const step = Math.min(dist, dt * 1.45);
            ag.root.position.x += (dx / dist) * step; ag.root.position.z += (dz / dist) * step;
            let diff = Math.atan2(dx, dz) - ag.root.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
            ag.root.rotation.y += diff * Math.min(1, dt * 10);
          }
          ag.walkBlend = Math.min(1, ag.walkBlend + dt * 5); ag.walkCycle += dt * 7.2;
        } else {
          ag.walkBlend = Math.max(0, ag.walkBlend - dt * 5);
          let diff = ag.targetRot - ag.root.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
          ag.root.rotation.y += diff * Math.min(1, dt * 7);
        }

        const wb = ag.walkBlend, wc = ag.walkCycle;
        const isSitting = (ag.state === 'working' || ag.state === 'sofa'), isCoffee = (ag.state === 'coffee');
        if (ag.handCup) ag.handCup.visible = isCoffee;

        const targetBodyY = isSitting ? 0.44 + Math.sin(t * 2) * 0.008 : 0.72 + Math.abs(Math.sin(wc)) * 0.025 * wb;
        ag.bodyGroup.position.y += (targetBodyY - ag.bodyGroup.position.y) * 0.16;
        ag.bodyGroup.rotation.x = 0.05 * wb; ag.bodyGroup.rotation.z = Math.cos(wc) * 0.03 * wb;

        const tLX = isSitting ? -1.42 : Math.sin(wc) * 0.56 * wb, tROX = isSitting ? -1.42 : -Math.sin(wc) * 0.56 * wb;
        const tKX = isSitting ? 1.45 : Math.max(0, -Math.sin(wc)) * 0.65 * wb, tKOX = isSitting ? 1.45 : Math.max(0, Math.sin(wc)) * 0.65 * wb;
        ag.leftLeg.rotation.x += (tLX - ag.leftLeg.rotation.x) * 0.16; ag.rightLeg.rotation.x += (tROX - ag.rightLeg.rotation.x) * 0.16;
        ag.leftLeg.userData.knee.rotation.x += (tKX - ag.leftLeg.userData.knee.rotation.x) * 0.16;
        ag.rightLeg.userData.knee.rotation.x += (tKOX - ag.rightLeg.userData.knee.rotation.x) * 0.16;

        let tLAX = -Math.sin(wc) * 0.44 * wb, tRAX = Math.sin(wc) * 0.44 * wb;
        let tLEX = -0.15 - Math.max(0, Math.sin(wc)) * 0.25 * wb, tREX = -0.15 - Math.max(0, -Math.sin(wc)) * 0.25 * wb;
        if (ag.state === 'working') { tLAX = -0.62 + Math.sin(t * 9) * 0.06; tRAX = -0.62 - Math.sin(t * 9) * 0.06; tLEX = -0.82; tREX = -0.82; }
        else if (ag.state === 'sofa') { tLAX = -0.35; tRAX = -0.35; tLEX = -0.55; tREX = -0.55; }
        else if (isCoffee) { const sw = Math.max(0, Math.sin(t * 1.6)); tRAX = -0.55 - sw * 0.55; tREX = -0.95 - sw * 0.75; tLAX = -0.15; tLEX = -0.25; }
        else if (ag.state === 'meeting') { tRAX = -0.45 + Math.sin(t * 3.2) * 0.25; tREX = -0.75 + Math.cos(t * 3.2) * 0.22; tLAX = -0.18 + Math.cos(t * 2.5) * 0.08; }

        ag.leftArm.rotation.x += (tLAX - ag.leftArm.rotation.x) * 0.16; ag.rightArm.rotation.x += (tRAX - ag.rightArm.rotation.x) * 0.16;
        ag.leftArm.userData.elbow.rotation.x += (tLEX - ag.leftArm.userData.elbow.rotation.x) * 0.16;
        ag.rightArm.userData.elbow.rotation.x += (tREX - ag.rightArm.userData.elbow.rotation.x) * 0.16;

        ag.headGroup.rotation.y = Math.sin(t * 0.85) * 0.12;
        ag.headGroup.rotation.x = ag.state === 'working' ? 0.10 : (isCoffee ? -0.05 + Math.max(0, Math.sin(t * 1.6)) * 0.12 : 0.02);

        const isSel = selectedAgent && selectedAgent.staff.code === ag.staff.code;
        ag.activeRing.material.opacity = isSel ? 0.85 : 0.25;
        ag.activeRing.scale.setScalar(isSel ? 1.15 + Math.sin(elapsed * 5) * 0.06 : 1);
      });

      updateCamera(elapsed);
      renderer.render(scene, camera);
    }

    const quickSheet = document.getElementById('quickSheet'), sheetMore = document.getElementById('sheetMore'), sheetHandle = document.getElementById('sheetHandle'), quickBackdrop = document.getElementById('quickBackdrop');
    function setSheet(open) {
      sheetMore.classList.toggle('hidden', !open); quickBackdrop.classList.toggle('hidden', !open);
      quickSheet.classList.toggle('sheet-open', open); sheetHandle.setAttribute('aria-expanded', String(open));
    }
    sheetHandle.addEventListener('click', () => setSheet(sheetMore.classList.contains('hidden')));
    quickBackdrop.addEventListener('click', () => setSheet(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setSheet(false); });

    const compactToggleBtn = document.getElementById('compactToggleBtn'), COMPACT_KEY = 'kantor2_compact_v1';
    function setCompact(on) {
      quickSheet.classList.toggle('compact', on);
      if (compactToggleBtn) { compactToggleBtn.textContent = on ? 'Penuh' : 'Ringkas'; compactToggleBtn.setAttribute('aria-pressed', String(on)); }
      if (on) setSheet(false);
      try { localStorage.setItem(COMPACT_KEY, on ? '1' : '0'); } catch (_) {}
    }
    if (compactToggleBtn) compactToggleBtn.addEventListener('click', () => setCompact(!quickSheet.classList.contains('compact')));
    (function initCompact() {
      let saved = null; try { saved = localStorage.getItem(COMPACT_KEY); } catch (_) {}
      setCompact(saved === null ? true : saved === '1');
    })();
