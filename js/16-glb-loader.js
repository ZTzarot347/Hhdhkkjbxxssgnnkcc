/* 11. Pemuat model .glb & klip animasi */
    /* =========================================================================
       11. PEMUAT MODEL KARAKTER .GLB & KLIP ANIMASI BAWAAN
       ========================================================================= */
    const GLB_STORE_KEY = 'ai_agent_cecep_glb_urls_v1', GLB_SCALE_KEY = 'ai_agent_cecep_glb_scale_v1';
    const gltfLoader = new THREE.GLTFLoader();

    function getSavedGlbScales() { try { return JSON.parse(localStorage.getItem(GLB_SCALE_KEY) || '{}') || {}; } catch (_) { return {}; } }
    function saveGlbScale(code, mult) {
      const m = getSavedGlbScales(); if (mult) m[code] = mult; else delete m[code];
      try { localStorage.setItem(GLB_SCALE_KEY, JSON.stringify(m)); } catch (_) {}
    }
    function glbDb(mode, action) {
      return new Promise((resolve, reject) => {
        const open = indexedDB.open('ai_agent_cecep_glb', 1);
        open.onupgradeneeded = () => open.result.createObjectStore('files');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result, tx = db.transaction('files', mode), req = action(tx.objectStore('files'));
          tx.oncomplete = () => { db.close(); resolve(req.result); };
          tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
        };
      });
    }
    function getSavedGlbUrls() { try { return JSON.parse(localStorage.getItem(GLB_STORE_KEY) || '{}') || {}; } catch (_) { return {}; } }
    function saveGlbUrl(code, url) {
      const m = getSavedGlbUrls(); if (url && !url.startsWith('blob:')) m[code] = url; else delete m[code];
      try { localStorage.setItem(GLB_STORE_KEY, JSON.stringify(m)); } catch (_) {}
    }

    function applyGlbModel(ag, url, onDone) {
      gltfLoader.load(url, (gltf) => {
        while (ag.glbGroup.children.length) ag.glbGroup.remove(ag.glbGroup.children[0]);
        const model = gltf.scene;
        model.traverse((obj) => { if (obj.isMesh) { obj.castShadow = true; obj.receiveShadow = true; } });
        const box = new THREE.Box3().setFromObject(model), size = new THREE.Vector3(), center = new THREE.Vector3();
        box.getSize(size); box.getCenter(center);
        const baseScale = 1.62 / (size.y > 0.001 ? size.y : 1.62);
        ag.glbBaseScale = baseScale; ag.glbScaleMult = ag.glbScaleMult || 1;
        const sc = baseScale * ag.glbScaleMult;
        model.scale.setScalar(sc); model.position.set(-center.x * sc, -box.min.y * sc, -center.z * sc);
        ag.glbGroup.add(model);

        ag.glbActions = {};
        if (gltf.animations && gltf.animations.length) {
          ag.mixer = new THREE.AnimationMixer(model);
          gltf.animations.forEach((clip) => { ag.glbActions[clip.name || 'default'] = ag.mixer.clipAction(clip); });
          const firstKey = Object.keys(ag.glbActions)[0];
          if (firstKey) { ag.activeAction = ag.glbActions[firstKey]; ag.activeAction.play(); }
        } else ag.mixer = null;

        const badge = headBadgeRefs[ag.staff.code];
        if (badge) { ag.glbLabelAnchor.add(badge); badge.position.set(0, 0.24, 0); }
        ag.glbLabelAnchor.add(ag.statusSprite); ag.statusSprite.position.set(0, 0.56, 0);
        ag.glbLabelAnchor.add(ag.bubbleSprite); ag.bubbleSprite.position.set(0, 0.94, 0);
        ag.glbLabelAnchor.position.y = 1.78 * ag.glbScaleMult;
        ag.bodyGroup.visible = false; ag.glbGroup.visible = true; ag.isGlb = true;
        if (onDone) onDone(true);
      }, undefined, (err) => { if (onDone) onDone(false, err); });
    }

    function setGlbScaleMult(ag, mult) {
      ag.glbScaleMult = Math.max(0.4, Math.min(2.5, mult));
      const model = ag.glbGroup.children[0];
      if (model && ag.glbBaseScale) {
        const ratio = (ag.glbBaseScale * ag.glbScaleMult) / model.scale.x;
        model.scale.multiplyScalar(ratio); model.position.multiplyScalar(ratio);
      }
      saveGlbScale(ag.staff.code, ag.glbScaleMult);
      ag.glbLabelAnchor.position.y = 1.78 * ag.glbScaleMult;
    }

    function resetGlbModel(ag) {
      while (ag.glbGroup.children.length) ag.glbGroup.remove(ag.glbGroup.children[0]);
      if (ag.mixer) { ag.mixer.stopAllAction(); ag.mixer = null; }
      ag.glbActions = {}; ag.activeAction = null;
      const badge = headBadgeRefs[ag.staff.code];
      if (badge) { ag.headGroup.add(badge); badge.position.set(0, 0.62, 0); }
      ag.headGroup.add(ag.statusSprite); ag.statusSprite.position.set(0, 0.94, 0);
      ag.headGroup.add(ag.bubbleSprite); ag.bubbleSprite.position.set(0, 1.32, 0);
      ag.glbGroup.visible = false; ag.bodyGroup.visible = true; ag.isGlb = false;
      saveGlbUrl(ag.staff.code, ''); ag.glbScaleMult = 1; saveGlbScale(ag.staff.code, 0);
      glbDb('readwrite', (st) => st.delete(ag.staff.code)).catch(() => {});
    }

    function renderGlbModalList() {
      const box = document.getElementById('glbListBody'), saved = getSavedGlbUrls();
      box.innerHTML = agents.map((ag) => {
        const s = ag.staff, pct = Math.round((ag.glbScaleMult || 1) * 100);
        return `
          <div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700 space-y-2" data-glb-row="${s.code}">
            <div class="flex items-center justify-between gap-2">
              <div class="font-bold text-white">${escapeHtml(s.headName)} <span class="text-slate-400 font-normal">(${escapeHtml(s.deskDivision)})</span></div>
              <span class="text-[11px] font-semibold ${ag.isGlb ? 'text-emerald-300' : 'text-slate-400'}" data-glb-status="${s.code}">${ag.isGlb ? 'Aktif (GLB)' : 'Bawaan'}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              <label class="px-2.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold cursor-pointer">Pilih File .GLB<input type="file" accept=".glb,.gltf,model/gltf-binary,model/gltf+json" class="hidden" data-glb-file="${s.code}" /></label>
              <input type="url" value="${escapeHtml(saved[s.code] || '')}" placeholder="https://.../model.glb" data-glb-url="${s.code}" class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-600 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-400" />
              <button type="button" data-glb-load="${s.code}" class="px-2.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold">Muat URL</button>
              <button type="button" data-glb-reset="${s.code}" class="px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold">Reset</button>
            </div>
            <div class="flex items-center gap-2 pt-0.5 text-[11px] text-slate-300">
              <span>Ukuran</span><input type="range" min="40" max="250" step="5" value="${pct}" data-glb-scale="${s.code}" class="flex-1 accent-sky-400 cursor-pointer" />
              <span class="w-10 text-right font-semibold text-sky-300" data-glb-scale-val="${s.code}">${pct}%</span>
            </div>
          </div>`;
      }).join('');

      box.querySelectorAll('[data-glb-file]').forEach((inp) => inp.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0]; if (!file) return;
        const code = inp.dataset.glbFile, ag = agents.find((a) => a.staff.code === code), objUrl = URL.createObjectURL(file);
        applyGlbModel(ag, objUrl, (ok) => {
          if (ok) {
            saveGlbUrl(code, ''); glbDb('readwrite', (st) => st.put(file, code)).catch(() => showToast('Model tampil, tetapi gagal disimpan di perangkat.'));
            URL.revokeObjectURL(objUrl); renderGlbModalList(); showToast(`Model ${file.name} diterapkan ke ${ag.staff.headName}.`);
          } else showToast('Gagal memuat file .glb.');
        });
      }));
      box.querySelectorAll('[data-glb-load]').forEach((btn) => btn.addEventListener('click', () => {
        const code = btn.dataset.glbLoad, ag = agents.find((a) => a.staff.code === code);
        const url = (box.querySelector(`[data-glb-url="${code}"]`)?.value || '').trim();
        if (!url) return showToast('Masukkan URL .glb terlebih dahulu.');
        applyGlbModel(ag, url, (ok) => {
          if (ok) { saveGlbUrl(code, url); glbDb('readwrite', (st) => st.delete(code)).catch(() => {}); renderGlbModalList(); showToast(`Model GLB berhasil dimuat untuk ${ag.staff.headName}.`); }
          else showToast('Gagal memuat URL .glb (pastikan URL valid & mengizinkan CORS).');
        });
      }));
      box.querySelectorAll('[data-glb-scale]').forEach((rng) => rng.addEventListener('input', () => {
        const code = rng.dataset.glbScale, ag = agents.find((a) => a.staff.code === code), pct = parseInt(rng.value, 10) || 100;
        setGlbScaleMult(ag, pct / 100); const lbl = box.querySelector(`[data-glb-scale-val="${code}"]`); if (lbl) lbl.textContent = pct + '%';
      }));
      box.querySelectorAll('[data-glb-reset]').forEach((btn) => btn.addEventListener('click', () => {
        const ag = agents.find((a) => a.staff.code === btn.dataset.glbReset); resetGlbModel(ag); renderGlbModalList();
        showToast(`Karakter ${ag.staff.headName} dikembalikan ke model bawaan.`);
      }));
    }

    const glbModal = document.getElementById('glbModal');
    function openGlbModal() { renderGlbModalList(); glbModal.classList.remove('hidden'); glbModal.classList.add('flex'); }
    function closeGlbModal() { glbModal.classList.add('hidden'); glbModal.classList.remove('flex'); }
    document.getElementById('glbModalBtn').addEventListener('click', openGlbModal);
    document.getElementById('closeGlbModalBtn').addEventListener('click', closeGlbModal);
    document.getElementById('closeGlbModalFooterBtn').addEventListener('click', closeGlbModal);
    glbModal.addEventListener('click', (e) => { if (e.target === glbModal) closeGlbModal(); });

    (function restoreSavedGlbs() {
      const saved = getSavedGlbUrls(), scales = getSavedGlbScales();
      agents.forEach((ag) => {
        const code = ag.staff.code; if (scales[code]) ag.glbScaleMult = scales[code];
        if (saved[code]) return applyGlbModel(ag, saved[code]);
        glbDb('readonly', (st) => st.get(code)).then((file) => {
          if (!file) return;
          const url = URL.createObjectURL(file); applyGlbModel(ag, url, () => URL.revokeObjectURL(url));
        }).catch(() => {});
      });
    })();
