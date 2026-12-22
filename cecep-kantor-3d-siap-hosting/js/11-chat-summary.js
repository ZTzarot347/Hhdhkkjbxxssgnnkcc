/* 6B. Ringkasan obrolan & simpan ke Google */
    /* =========================================================================
       6B. RINGKASAN OBROLAN & PENYIMPANAN GOOGLE
       ========================================================================= */
    const GOOGLE_DOC_WEBHOOK_KEY = 'cecep_google_doc_webhook_url';
    const CHAT_SUMMARY_MODE_KEY = 'cecep_chat_summary_mode';

    function getGoogleDocWebhookUrl() {
      try { return (localStorage.getItem(GOOGLE_DOC_WEBHOOK_KEY) || '').trim(); } catch (e) { return ''; }
    }
    // Hanya izinkan endpoint Make dan Google Apps Script yang dipercaya.
    const ALLOWED_WEBHOOK_HOSTS = new Set([
      'hook.eu1.make.com',
      'hook.eu2.make.com',
      'hook.us1.make.com',
      'hook.us2.make.com',
      'script.google.com',
      'script.googleusercontent.com'
    ]);
    function setGoogleDocWebhookUrl(url) {
      const cleanUrl = String(url || '').trim();
      if (!cleanUrl) { localStorage.removeItem(GOOGLE_DOC_WEBHOOK_KEY); return; }
      let parsed;
      try { parsed = new URL(cleanUrl); }
      catch (_) { throw new Error('Alamat webhook tidak valid.'); }
      if (parsed.protocol !== 'https:') throw new Error('URL webhook wajib menggunakan HTTPS.');
      if (parsed.username || parsed.password) throw new Error('URL tidak boleh memuat username atau password.');
      if (!ALLOWED_WEBHOOK_HOSTS.has(parsed.hostname)) {
        throw new Error('Host webhook tidak termasuk daftar yang diizinkan.');
      }
      localStorage.setItem(GOOGLE_DOC_WEBHOOK_KEY, cleanUrl);
    }
    function getChatSummaryMode() {
      try {
        const mode = localStorage.getItem(CHAT_SUMMARY_MODE_KEY) || 'none';
        return ['none', 'ask', 'google_auto'].includes(mode) ? mode : 'none';
      } catch (e) { return 'none'; }
    }
    function escapeHtmlForDoc(value) {
      return String(value == null ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function buildChatSummaryText(userPrompt, aiReply, providerName = 'AI Agent Cecep') {
      const prompt = String(userPrompt || '').trim();
      const reply = String(aiReply || '').trim();
      const shortSummary = reply.length > 650 ? reply.slice(0, 647) + '...' : reply;
      return { waktu: new Date().toLocaleString('id-ID'), penyedia: providerName, pertanyaan: prompt, ringkasan: shortSummary, jawaban_lengkap: reply };
    }
    function downloadSummaryAsWordDoc(summaryObj) {
      const content = `<!doctype html><html><head><meta charset="utf-8"><title>Ringkasan Obrolan</title></head><body>
        <h1>Ringkasan Obrolan — AI Agent Cecep</h1>
        <p><b>Waktu:</b> ${escapeHtmlForDoc(summaryObj.waktu)}</p>
        <p><b>Penyedia:</b> ${escapeHtmlForDoc(summaryObj.penyedia)}</p>
        <h2>Pertanyaan</h2><p>${escapeHtmlForDoc(summaryObj.pertanyaan).replace(/\n/g, '<br>')}</p>
        <h2>Ringkasan</h2><p>${escapeHtmlForDoc(summaryObj.ringkasan).replace(/\n/g, '<br>')}</p>
        <h2>Jawaban Lengkap</h2><p>${escapeHtmlForDoc(summaryObj.jawaban_lengkap).replace(/\n/g, '<br>')}</p>
        </body></html>`;
      const blob = new Blob(['\ufeff', content], { type: 'application/msword;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `ringkasan-obrolan-${new Date().toISOString().slice(0, 10)}.doc`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }

    async function saveSummaryToGoogleFile(summaryObj, forceDownloadFallback = true) {
      const blockReason = webhookBlockReason();
      if (blockReason) {
        if (forceDownloadFallback) { downloadSummaryAsWordDoc(summaryObj); showToast(blockReason + ' Ringkasan diunduh sebagai file Word.'); }
        else showToast(blockReason);
        return false;
      }
      const webhookUrl = getGoogleDocWebhookUrl();
      if (!webhookUrl) {
        if (forceDownloadFallback) { downloadSummaryAsWordDoc(summaryObj); showToast('URL Google belum diatur. Ringkasan diunduh sebagai file Word.'); }
        else showToast('Atur URL Google terlebih dahulu.');
        return false;
      }
      const controller = trackNet(new AbortController());
      const timer = setTimeout(() => controller.abort(), 30000);
      try {
        const summaryRequestId = (window.crypto && typeof crypto.randomUUID === 'function')
          ? crypto.randomUUID()
          : `summary-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        const response = await fetch(webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': summaryRequestId
          },
          body: JSON.stringify({
            aksi: 'simpan_ringkasan_obrolan', waktu: summaryObj.waktu, penyedia: summaryObj.penyedia,
            pertanyaan: summaryObj.pertanyaan, ringkasan: summaryObj.ringkasan, jawaban_lengkap: summaryObj.jawaban_lengkap,
            id_perintah: summaryRequestId
          }),
          signal: controller.signal
        });
        const result = await response.json().catch(() => null);
        if (!response.ok) throw new Error(result?.pesan || `HTTP ${response.status}`);
        if (String(result?.status || '').toLowerCase() !== 'berhasil' || !result?.documentId) {
          throw new Error('Webhook belum mengonfirmasi penyimpanan Google dengan documentId.');
        }
        showToast(`Ringkasan tersimpan. ID dokumen: ${result.documentId}`);
        return true;
      } catch (error) {
        if (forceDownloadFallback) { downloadSummaryAsWordDoc(summaryObj); showToast('Webhook gagal. Ringkasan diunduh sebagai file Word.'); }
        else showToast(error.name === 'AbortError' ? 'Waktu penyimpanan habis (30 detik).' : 'Gagal menyimpan ringkasan ke Google.');
        return false;
      } finally {
        inFlightNet.delete(controller);
        clearTimeout(timer);
      }
    }

    function initChatSummaryControls() {
      const modeSelect = document.getElementById('chatSummaryMode');
      const urlInput = document.getElementById('chatSummaryWebhookUrl');
      const saveBtn = document.getElementById('chatSummaryWebhookSave');
      const cancelBtn = document.getElementById('chatSummaryWebhookCancel');
      if (!modeSelect || !urlInput || !saveBtn || !cancelBtn) return;
      urlInput.value = getGoogleDocWebhookUrl();
      modeSelect.value = getChatSummaryMode();
      modeSelect.addEventListener('change', () => {
        try {
          localStorage.setItem(CHAT_SUMMARY_MODE_KEY, modeSelect.value);
          showToast(modeSelect.value === 'google_auto' ? 'Mode simpan otomatis Google diaktifkan.'
            : modeSelect.value === 'ask' ? 'Mode ringkasan dengan tombol simpan diaktifkan.'
            : 'Ringkasan tidak disimpan otomatis.');
        } catch (error) { showToast('Pengaturan mode ringkasan tidak dapat disimpan.'); }
      });
      cancelBtn.addEventListener('click', () => { urlInput.value = getGoogleDocWebhookUrl(); });
      saveBtn.addEventListener('click', () => {
        try { setGoogleDocWebhookUrl(urlInput.value); showToast('URL Google berhasil disimpan di perangkat ini.'); }
        catch (error) { showToast(error.message || 'URL tidak valid.'); }
      });
    }

    function addSummaryActionToBubble(bubbleEl, userPrompt, aiReply, providerName) {
      if (!bubbleEl) return;
      const action = document.createElement('button');
      action.type = 'button';
      action.className = 'mt-2 px-2.5 py-1 rounded-lg bg-sky-700 hover:bg-sky-600 text-white text-[10px] font-bold';
      action.textContent = 'Simpan ringkasan';
      action.addEventListener('click', async () => {
        action.disabled = true; action.textContent = 'Menyimpan...';
        const saved = await saveSummaryToGoogleFile(buildChatSummaryText(userPrompt, aiReply, providerName), true);
        action.textContent = saved ? 'Tersimpan ✓' : 'Unduh / coba lagi';
        if (!saved) action.disabled = false;
      });
      bubbleEl.appendChild(action);
    }

    /* Pulihkan riwayat chat & sinkronkan counter gelembung dengan benar */
    chatLogStore.forEach((e) => appendChatBubble({ ...e, _restore: true }));
    syncBubbleCount();
    if (bubbleCounter > 0) {
      setLampState('red_medium');
      chatBubbleList.scrollTop = chatBubbleList.scrollHeight;
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initChatSummaryControls);
    else initChatSummaryControls();

    function localChatReply(raw) {
      const t = String(raw || '').toLowerCase().trim();
      if (/^(halo|hai|hi|hello|tes|test|p|selamat (pagi|siang|sore|malam)|terima kasih|makasih|thanks?)[\s!.?]*$/.test(t)) {
        return 'Halo! Ketik topik atau perintah (bisa juga lampirkan foto produk). Contoh: "fb: promo hari ini" untuk draf postingan.';
      }
      if (/\b(absen|presensi|status staf|siapa (yang )?(aktif|hadir))\b/.test(t)) {
        const rows = STAFF_CONFIG.map((st) => {
          const pk = staffPacks[st.code] || {};
          return '• ' + (pk.headName || st.code) + ': ' + (isStaffActive(st.code) ? 'Aktif' : 'OFF');
        });
        return 'Status staf sekarang:\n' + rows.join('\n');
      }
      return '';
    }

    document.getElementById('commandForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      let raw = commandInput.value.trim().slice(0, 400);
      const imageObj = pendingChatImage;
      if (!raw && !imageObj) return;
      if (!raw && imageObj) raw = 'Analisa foto produk ini dan buatkan draf caption promosi yang menarik.';

      commandInput.value = '';
      clearPendingChatImage();
      if (typeof setSheet === 'function') setSheet(false);

      if (typeof hasActiveTask !== 'undefined') hasActiveTask = true;
      if (typeof agents !== 'undefined' && typeof sendToDesk === 'function') {
        agents.forEach((a) => { if (a.state === 'coffee' || a.state === 'sofa') sendToDesk(a); });
      }

      appendChatBubble({
        sender: runtimeConfig.profileName || 'Cecep',
        roleTag: chatMode === 'chat' ? 'Obrolan' : 'Perintah',
        text: raw,
        imagePreview: imageObj ? imageObj.previewUrl : '',
        variant: 'user'
      });

      if (chatMode === 'chat') {
        if (!imageObj) {
          const localText = localChatReply(raw);
          if (localText) {
            appendChatBubble({ sender: 'Admin AI (lokal)', roleTag: '0 token', text: localText, variant: 'ai' });
            if (typeof hasActiveTask !== 'undefined') hasActiveTask = false;
            return;
          }
        }

        try {
          const res = await runAgentSingleAttempt(raw, {
            apiMasterSwitch: runtimeConfig.powerOn,
            apiKey: runtimeConfig.aiApiKey
          }, imageObj);

          if (res.status === 'BLOCKED' || res.status === 'ERROR') {
            appendChatBubble({ sender: 'Sistem AI', text: res.message, variant: 'error' });
          } else {
            const ag = typeof agents !== 'undefined' ? agents.find((a) => a.staff.code === res.staffCode) : null;
            if (ag && typeof sayIn3D === 'function') sayIn3D(ag, `${res.agent}: ${raw.slice(0, 20)}`);

            const approveHookId = `approveHook_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            const folderSelId = `folderSel_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            const rejectHookId = `rejectHook_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            const sosPackForSel = staffPacks['SOS'];
            const detectedFolderForSel = detectFolderFromText(raw);
            const firstActiveEntry = (sosPackForSel.urls || []).find((u) => u.active);
            const defaultFolderForSel = (detectedFolderForSel || (firstActiveEntry ? firstActiveEntry.id.replace('folder_', '') : 'a')).toUpperCase();
            const folderOptionsHtml = ['A', 'B', 'C'].map((L) => {
              const ent = (sosPackForSel.urls || []).find((u) => u.id === 'folder_' + L.toLowerCase());
              return `<option value="${L}" ${L === defaultFolderForSel ? 'selected' : ''}>Folder ${L} ${ent && ent.active ? '(ON)' : '(OFF)'}</option>`;
            }).join('');

            const actionsHtml = res.showApproveWebhookBtn
              ? `
                <div class="w-full text-[10px] text-amber-200 font-bold">PRATINJAU PUBLIKASI · Belum dikirim</div>
                <select id="${folderSelId}" class="px-2 py-1 rounded-lg bg-slate-900 border border-slate-600 text-white text-[10px] font-bold">${folderOptionsHtml}</select>
                <button type="button" id="${approveHookId}" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10px]">Setujui &amp; Kirim</button>
                <button type="button" id="${rejectHookId}" class="px-2.5 py-1 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-extrabold text-[10px]">Tolak Draf</button>
              ` : '';

            const bubbleEl = appendChatBubble({
              sender: `${res.agent} (${(runtimeConfig.aiProvider || 'gemini').toUpperCase()})`,
              roleTag: `${res.routingMode} · ~${res.estimatedSystemTokens} tok`,
              text: res.output,
              variant: res.showApproveWebhookBtn ? 'draft' : 'ai',
              editableDraft: res.showApproveWebhookBtn,
              actionsHtml
            });

            const summaryMode = getChatSummaryMode();
            if (summaryMode === 'ask') {
              addSummaryActionToBubble(bubbleEl, raw, res.output, (runtimeConfig.aiProvider || 'gemini').toUpperCase());
            } else if (summaryMode === 'google_auto') {
              await saveSummaryToGoogleFile(buildChatSummaryText(raw, res.output, (runtimeConfig.aiProvider || 'gemini').toUpperCase()), true);
            }

            if (res.showApproveWebhookBtn) {
              const hookBtn = bubbleEl.querySelector(`#${approveHookId}`);
              const rejectBtn = bubbleEl.querySelector(`#${rejectHookId}`);
              const folderSel = bubbleEl.querySelector(`#${folderSelId}`);
              const editArea = bubbleEl.querySelector('.draft-edit-area');
              const guardStatus = document.createElement('div');
              guardStatus.className = 'publication-status text-[10px] text-amber-300 font-bold pt-1';
              bubbleEl.appendChild(guardStatus);
              bindSocialApprovalGuard(editArea, hookBtn, guardStatus);
              if (hookBtn) {
                hookBtn.addEventListener('click', () => {
                  const captionToSend = editArea ? editArea.value.trim() : res.output;
                  if (!captionToSend) return showToast('Caption masih kosong.');
                  const sosStaff = STAFF_CONFIG.find((s) => s.code === 'SOS');
                  const sosPack = staffPacks['SOS'];
                  const chosenFolder = (folderSel?.value || detectFolderFromText(raw) || 'A').toUpperCase();
                  const urlEntry = sosPack.urls.find((u) => u.id === 'folder_' + chosenFolder.toLowerCase()) || sosPack.urls[0];
                  if (!urlEntry.active) return showToast(`Folder ${chosenFolder} sedang OFF. Pilih folder lain atau aktifkan di Menu Admin.`);
                  if (!urlEntry.url) return showToast(`Alamat webhook Folder ${chosenFolder} belum diisi di Menu Admin.`);
                  if (editArea) editArea.disabled = true;
                  if (folderSel) folderSel.disabled = true;
                  hookBtn.disabled = true;
                  if (rejectBtn) rejectBtn.disabled = true;
                  hookBtn.textContent = 'Disetujui ✓';
                  const status = bubbleEl.querySelector('.publication-status');
                  if (status) status.textContent = 'Disetujui. Mengirim ke webhook...';
                  executeWebhookAfterApproval(sosStaff, urlEntry, chosenFolder, captionToSend, generateCommandId());
                });
              }
              if (rejectBtn) {
                rejectBtn.addEventListener('click', () => {
                  if (editArea) editArea.disabled = true;
                  if (folderSel) folderSel.disabled = true;
                  if (hookBtn) hookBtn.disabled = true;
                  rejectBtn.disabled = true;
                  rejectBtn.textContent = 'Ditolak ✕';
                  const status = bubbleEl.querySelector('.publication-status');
                  if (status) { status.className = 'publication-status text-[10px] text-rose-300 font-bold pt-1'; status.textContent = 'Draf ditolak. Webhook tidak dipanggil.'; }
                  recordCommandHistory({ id: generateCommandId(), staf: 'SOS', tugas: 'draf_publikasi', status: 'ditolak', pesan: 'Ditolak oleh pemilik; webhook tidak dipanggil.' });
                });
              }
            }
          }
        } catch (err) {
          appendChatBubble({ sender: 'Sistem AI', text: err.message, variant: 'error' });
        } finally {
          if (typeof hasActiveTask !== 'undefined') hasActiveTask = false;
        }
        return;
      }

      const lower = raw.toLowerCase();
      if (lower === 'duduk' || lower === 'istirahat') {
        if (typeof triggerSitDownOneByOne === 'function') triggerSitDownOneByOne();
        appendChatBubble({ sender: 'Sistem', text: 'Seluruh staf kembali duduk ke meja masing-masing.' });
        return;
      }
      if (lower === 'rapat' || lower === 'briefing') {
        if (typeof triggerMeetingOneByOne === 'function') triggerMeetingOneByOne();
        appendChatBubble({ sender: 'Sistem', text: 'Seluruh staf berkumpul rapat di koridor tengah.' });
        return;
      }

      const offReason = webhookBlockReason();
      if (offReason) {
        appendChatBubble({ sender: 'Sistem', text: offReason + ' Aktifkan dulu di Menu Admin Staf.', variant: 'error' });
        setChatMode('chat');
        if (typeof hasActiveTask !== 'undefined') hasActiveTask = false;
        return;
      }

      const matched = matchStaffByKeywordOrName(raw);
      if (matched) {
        const ag = typeof agents !== 'undefined' ? agents.find((a) => a.staff.code === matched.staff.code) : null;
        if (ag && typeof sayIn3D === 'function') sayIn3D(ag, 'Menerima tugas: ' + raw.slice(0, 22));
        await prepareApprovalFlowForStaff(matched.staff, matched.folder, raw, imageObj);
      } else {
        await askAdminAIRouting(raw, imageObj);
      }
      setChatMode('chat');
      if (typeof hasActiveTask !== 'undefined') hasActiveTask = false;
    });
