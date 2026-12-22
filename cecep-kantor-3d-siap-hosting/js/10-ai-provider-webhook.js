/* 6. Mesin multi-provider AI, gambar, chat, webhook */
    /* =========================================================================
       6. MESIN MULTI-PROVIDER AI (GEMINI v2.0), GAMBAR, & PEMANGGIL WEBHOOK
       ========================================================================= */
    let chatMode = 'chat';
    let bubbleCounter = 0;
    let aiRequestInFlight = false;
    let pendingChatImage = null; // { mimeType, base64, previewUrl, name }

    const chatBubbleDrawer = document.getElementById('chatBubbleDrawer');
    const chatBubbleList = document.getElementById('chatBubbleList');
    const chatBubbleCount = document.getElementById('chatBubbleCount');

    const CHAT_LOG_KEY = 'ai_agent_cecep_chat_log_v1';
    const CHAT_LOG_LIMIT = 20;
    let chatLogStore = [];
    try { chatLogStore = JSON.parse(localStorage.getItem(CHAT_LOG_KEY) || '[]') || []; } catch (e) { chatLogStore = []; }
    chatLogStore = chatLogStore.slice(-CHAT_LOG_LIMIT);

    function saveChatLogEntry(entry) {
      const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      chatLogStore = [...chatLogStore, { ...entry, _id: id }].slice(-CHAT_LOG_LIMIT);
      try { localStorage.setItem(CHAT_LOG_KEY, JSON.stringify(chatLogStore)); } catch (e) {}
      return id;
    }
    function removeChatLogEntry(id) {
      chatLogStore = chatLogStore.filter((x) => x._id !== id);
      try { localStorage.setItem(CHAT_LOG_KEY, JSON.stringify(chatLogStore)); } catch (e) {}
    }
    function clearChatLogStore() {
      chatLogStore = [];
      try { localStorage.removeItem(CHAT_LOG_KEY); } catch (e) {}
    }

    function isShown(el) { return !!el && !el.classList.contains('hidden'); }
    function syncBubbleCount() {
      bubbleCounter = chatBubbleList.children.length;
      chatBubbleCount.textContent = String(bubbleCounter);
    }
    function trimChatBubbles() {
      while (chatBubbleList.children.length > CHAT_LOG_LIMIT) {
        const oldest = chatBubbleList.firstElementChild;
        if (oldest.dataset.logId) removeChatLogEntry(oldest.dataset.logId);
        oldest.remove();
      }
      syncBubbleCount();
    }
    function scrollChatToLatest() {
      const go = () => {
        if (!chatBubbleList) return;
        chatBubbleList.scrollTop = Math.max(0, chatBubbleList.scrollHeight - chatBubbleList.clientHeight);
      };
      go();
      requestAnimationFrame(() => {
        go();
        requestAnimationFrame(go);
        setTimeout(go, 160);
      });
    }
    function positionChatDrawer() {
      const qs = document.getElementById('quickSheet');
      const qsH = isShown(qs) ? qs.offsetHeight : 0;
      /* PC: dasar chat = atas frame dock (--pcdock-space). HP: tetap 52px seperti semula. */
      const base = window.matchMedia('(min-width: 641px)').matches
        ? 'var(--pcdock-space, 20vh)'
        : '52px + env(safe-area-inset-bottom)';
      chatBubbleDrawer.style.setProperty('bottom', `calc(${base} + ${qsH}px)`, 'important');
    }
    function canAutoOpenChatDrawer() {
      return isShown(document.getElementById('quickSheet'))
        && !isShown(document.getElementById('infoDrawer'))
        && !document.body.classList.contains('settings-sheet-open');
    }
    function openChatDrawer() {
      chatBubbleDrawer.classList.remove('hidden');
      positionChatDrawer();
      setLampState('green');
      scrollChatToLatest();
    }

    (function singlePanelGuard() {
      const info = document.getElementById('infoDrawer');
      const qs = document.getElementById('quickSheet');
      function closeInfo() {
        info.classList.add('hidden');
        activePanel = null;
      }
      new MutationObserver(() => {
        if (isShown(chatBubbleDrawer)) {
          if (!isShown(qs)) { chatBubbleDrawer.classList.add('hidden'); return; }
          if (isShown(info)) closeInfo();
          positionChatDrawer();
          scrollChatToLatest();
        }
      }).observe(chatBubbleDrawer, { attributes: true, attributeFilter: ['class'] });
      new MutationObserver(() => {
        if (isShown(info) && isShown(chatBubbleDrawer)) chatBubbleDrawer.classList.add('hidden');
      }).observe(info, { attributes: true, attributeFilter: ['class'] });
      if (window.ResizeObserver) new ResizeObserver(positionChatDrawer).observe(qs);
      window.addEventListener('resize', positionChatDrawer);
    })();

    function webhookBlockReason() {
      if (!runtimeConfig.powerOn) return 'Saklar utama OFF. Webhook tidak dipanggil.';
      if (countActiveStaff() === 0) return 'Semua staf OFF. Webhook tidak dipanggil.';
      return '';
    }
    function enforceWebhookModeOff() {
      if (webhookBlockReason() && chatMode === 'command' && typeof setChatMode === 'function') setChatMode('chat');
    }

    function renderSimpleMarkdown(raw) {
      const lines = String(raw ?? '').split('\n');
      const out = [];
      const inline = (t) => escapeHtml(t).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
      const isRow = (l) => /^\s*\|.*\|\s*$/.test(l);
      const cells = (r) => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      let i = 0;
      while (i < lines.length) {
        if (isRow(lines[i]) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
          const rows = [];
          while (i < lines.length && isRow(lines[i])) { rows.push(lines[i]); i++; }
          const head = cells(rows[0]);
          const body = rows.slice(2).map(cells);
          out.push('<div style="overflow-x:auto;margin:4px 0"><table style="border-collapse:collapse;width:100%;font-size:10.5px"><thead><tr>'
            + head.map((c) => `<th style="border:1px solid #475569;padding:3px 6px;text-align:left;background:#0f172a">${inline(c)}</th>`).join('')
            + '</tr></thead><tbody>'
            + body.map((r) => '<tr>' + r.map((c) => `<td style="border:1px solid #475569;padding:3px 6px;vertical-align:top">${inline(c)}</td>`).join('') + '</tr>').join('')
            + '</tbody></table></div>');
          continue;
        }
        let t = inline(lines[i]);
        t = t.replace(/^#{1,6}\s+(.+)$/, '<strong>$1</strong>');
        t = t.replace(/^(\s*)[*-]\s+/, '$1• ');
        t = t.replace(/^(\s*)(\d+)[.)]\s+/, '$1<strong>$2.</strong> ');
        out.push(t);
        i++;
      }
      return out.join('\n');
    }

    function appendChatBubble({ sender, roleTag = '', text, imagePreview = '', variant = 'ai', actionsHtml = '', editableDraft = false, _restore = false, _time = '', _id = '' }) {
      const isDrawerHidden = chatBubbleDrawer.classList.contains('hidden');
      const timeStr = _time || new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(/\./g, ':');
      let entryId = _id;
      if (!_restore && variant !== 'draft' && !editableDraft && !actionsHtml) {
        entryId = saveChatLogEntry({ sender, roleTag, text, variant, _time: timeStr });
      }

      const box = document.createElement('div');
      let bgClass = 'bg-slate-800 border-slate-700 text-slate-100';
      if (variant === 'user') bgClass = 'bg-[#1a73e8] border-sky-400 text-white ml-6';
      else if (variant === 'draft') bgClass = 'bg-slate-950 border-amber-400/80 text-white';
      else if (variant === 'error') bgClass = 'bg-rose-950/90 border-rose-500/70 text-rose-100';
      else if (variant === 'success') bgClass = 'bg-emerald-950/90 border-emerald-500/70 text-emerald-100';

      box.className = `p-2.5 rounded-xl border ${bgClass} space-y-1.5 shadow`;

      const imgHtml = imagePreview
        ? `<img src="${escapeHtml(imagePreview)}" alt="Foto lampiran" class="max-h-32 rounded-lg border border-white/20 object-cover" />`
        : '';

      const bodyHtml = editableDraft
        ? `<div class="space-y-1">
             <textarea class="draft-edit-area w-full rounded-lg border border-slate-600 bg-slate-900 p-2 text-white text-[11.5px] leading-relaxed focus:outline-none focus:border-amber-400" rows="4">${escapeHtml(text)}</textarea>
             <div class="flex items-center justify-between text-[10px] text-slate-400">
               <span>Dapat diedit manual sebelum disetujui</span>
               <span class="draft-char-count">${text.length} karakter</span>
             </div>
           </div>`
        : `<div class="leading-relaxed whitespace-pre-wrap break-words text-[11.5px]">${variant === 'user' ? escapeHtml(text) : renderSimpleMarkdown(text)}</div>`;

      box.innerHTML = `
        <div class="flex items-center justify-between text-[10px] opacity-85 font-bold">
          <span>${escapeHtml(sender)} ${roleTag ? '· ' + escapeHtml(roleTag) : ''}</span>
          <span>${timeStr}</span>
        </div>
        ${imgHtml}
        ${bodyHtml}
        ${actionsHtml ? `<div class="pt-1 flex flex-wrap gap-1.5">${actionsHtml}</div>` : ''}
      `;

      if (editableDraft) {
        const ta = box.querySelector('.draft-edit-area');
        const cc = box.querySelector('.draft-char-count');
        ta.addEventListener('input', () => { cc.textContent = `${ta.value.length} karakter`; });
      }

      if (entryId) box.dataset.logId = entryId;
      chatBubbleList.appendChild(box);
      trimChatBubbles();
      scrollChatToLatest();

      if (variant !== 'user' && !_restore) {
        setLampState('red_bright');
        if (isDrawerHidden && canAutoOpenChatDrawer()) chatBubbleDrawer.classList.remove('hidden');
      }
      return box;
    }

    document.getElementById('toggleChatDrawerBtn').addEventListener('click', () => {
      const willOpen = chatBubbleDrawer.classList.contains('hidden');
      chatBubbleDrawer.classList.toggle('hidden');
      if (willOpen) { setLampState('green'); scrollChatToLatest(); }
      else if (bubbleCounter > 0) setLampState('red_medium');
    });
    document.getElementById('closeChatDrawerBtn').addEventListener('click', () => {
      chatBubbleDrawer.classList.add('hidden');
      if (bubbleCounter > 0) setLampState('red_medium');
    });
    document.getElementById('clearChatBubblesBtn').addEventListener('click', () => {
      chatBubbleList.innerHTML = '';
      clearChatLogStore();
      bubbleCounter = 0;
      chatBubbleCount.textContent = '0';
      setLampState('green');
    });
    document.getElementById('clearMemoryBtn').addEventListener('click', () => {
      clearAiMemory();
      showToast('Memori konteks percakapan AI direset.');
    });

    /* Upload & Pratinjau Foto Lampiran (Multimodal Gemini) */
    const chatImageInput = document.getElementById('chatImageInput');
    const chatImagePreviewBar = document.getElementById('chatImagePreviewBar');
    const chatImageThumb = document.getElementById('chatImageThumb');
    const chatImageName = document.getElementById('chatImageName');

    function clearPendingChatImage() {
      pendingChatImage = null;
      if (chatImageInput) chatImageInput.value = '';
      if (chatImagePreviewBar) {
        chatImagePreviewBar.classList.add('hidden');
        chatImagePreviewBar.classList.remove('flex');
      }
    }

    document.getElementById('chatAttachBtn').addEventListener('click', () => chatImageInput.click());
    document.getElementById('chatImageClearBtn').addEventListener('click', clearPendingChatImage);
    chatImageInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      compressImageFileToDataUrl(file, 1024, (dataUrl) => {
        const m = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl);
        if (!m) { showToast('Gagal membaca format gambar.'); return; }
        pendingChatImage = { mimeType: m[1], base64: m[2], previewUrl: dataUrl, name: file.name || 'foto.jpg' };
        chatImageThumb.src = dataUrl;
        chatImageName.textContent = pendingChatImage.name;
        chatImagePreviewBar.classList.remove('hidden');
        chatImagePreviewBar.classList.add('flex');
      }, 'image/jpeg', 0.85);
    });

    const modeCmdBtn = document.getElementById('modeCmdBtn');
    const modeChatBtn = document.getElementById('modeChatBtn');
    const commandInput = document.getElementById('commandInput');

    function setChatMode(mode) {
      chatMode = mode;
      const bar = document.getElementById('bubbleWebhookControlBar');
      if (mode === 'command') {
        modeCmdBtn.className = 'min-h-[30px] py-1 px-2 rounded-lg bg-amber-500 text-slate-950 font-extrabold transition truncate cursor-pointer shadow-sm';
        modeCmdBtn.textContent = 'Webhook ON';
        modeChatBtn.className = 'min-h-[30px] py-1 px-2 rounded-lg text-slate-300 hover:text-white transition truncate cursor-pointer';
        if (bar) bar.classList.add('border-amber-400/70');
        commandInput.placeholder = "Perintah Webhook: 'posting folder B: promo kasir'...";
      } else {
        modeChatBtn.className = 'min-h-[30px] py-1 px-2 rounded-lg bg-[#1a73e8] text-white font-extrabold transition truncate cursor-pointer shadow-sm';
        modeCmdBtn.textContent = 'Webhook OFF';
        modeCmdBtn.className = 'min-h-[30px] py-1 px-2 rounded-lg text-slate-300 hover:text-white transition truncate cursor-pointer';
        if (bar) bar.classList.remove('border-amber-400/70');
        commandInput.placeholder = 'Obrolan AI (tanpa Webhook)...';
      }
    }
    modeCmdBtn.addEventListener('click', () => {
      const reason = webhookBlockReason();
      if (reason) { showToast(reason + ' Aktifkan dulu di Menu Admin Staf.'); setChatMode('chat'); return; }
      setChatMode('command');
    });
    modeChatBtn.addEventListener('click', () => setChatMode('chat'));
    setChatMode('chat');

    function netBlockReason(owner) {
      if (!runtimeConfig.powerOn) return 'Koneksi jaringan terputus (saklar utama OFF). Permintaan tidak dikirim.';
      if (owner) return isStaffActive(owner) ? '' : `Staf ${owner} sedang OFF. Permintaan tidak dikirim.`;
      return countActiveStaff() === 0 ? 'Semua staf OFF. Permintaan tidak dikirim.' : '';
    }

    const inFlightNet = new Map();
    let netCancelledAt = 0;
    function trackNet(controller, owner = '') { inFlightNet.set(controller, owner); return controller; }
    function abortAllNet() {
      netCancelledAt = Date.now();
      inFlightNet.forEach((owner, c) => { try { c.abort(); } catch (e) {} });
      inFlightNet.clear();
    }
    function abortStaffNet(code) {
      inFlightNet.forEach((owner, c) => {
        if (owner === code) { try { c.abort(); } catch (e) {} inFlightNet.delete(c); }
      });
    }

    const AI_MAX_OUT_TOKENS = 2048;
    const AI_MAX_OUT_SOCIAL = 3000;
    const AI_LENGTH_RULE = '[ATURAN PANJANG] Jawab ringkas, maksimal 100 kata, tanpa basa-basi pembuka/penutup, kecuali pengguna meminta jawaban panjang atau tabel.';

    async function callConfiguredAI(promptText, systemInstruction = '', owner = '', opts = {}) {
      const blockMsg = netBlockReason(owner);
      if (blockMsg) throw new Error(blockMsg);
      const key = (runtimeConfig.aiApiKey || '').trim();
      if (!key) throw new Error('API Key belum diisi. Buka Pengaturan, kartu Cecep, untuk menempel API Key.');

      const provider = runtimeConfig.aiProvider || 'gemini';
      const isSocial = owner === 'SOS';
      const maxOut = isSocial ? AI_MAX_OUT_SOCIAL : AI_MAX_OUT_TOKENS;
      const sysText = (systemInstruction ? systemInstruction + '\n\n' : '') + (isSocial ? '' : AI_LENGTH_RULE);
      const customModel = (runtimeConfig.aiModel || '').trim();
      const imageObj = opts.imageObj || null;
      const expectJson = Boolean(opts.expectJson);
      const skipHistory = Boolean(opts.skipHistory);

      const controller = trackNet(new AbortController(), owner);
      const timer = setTimeout(() => controller.abort(), 30000);
      aiRequestInFlight = true;

      try {
        if (provider === 'gemini') {
          const model = customModel || getDefaultModelForProvider('gemini');
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

          const historyTurns = (!skipHistory && runtimeConfig.geminiMemory && !expectJson)
            ? aiChatMemory.slice(-8).map(h => ({ role: h.role === 'model' ? 'model' : 'user', parts: [{ text: h.text }] }))
            : [];

          const currentParts = [];
          if (imageObj && imageObj.base64) {
            currentParts.push({ inlineData: { mimeType: imageObj.mimeType || 'image/jpeg', data: imageObj.base64 } });
          }
          currentParts.push({ text: promptText });

          const generationConfig = { maxOutputTokens: maxOut };
          if (expectJson) generationConfig.responseMimeType = 'application/json';

          const res = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': key
            },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: sysText }] },
              contents: [...historyTurns, { role: 'user', parts: currentParts }],
              generationConfig
            }),
            signal: controller.signal
          });
          const data = await res.json();
          if (!res.ok) {
            const msg = data?.error?.message || `HTTP ${res.status} dari Gemini`;
            if (res.status === 429) throw new Error(`Batas kuota / rate limit Gemini tercapai: ${msg}`);
            if (res.status === 503) throw new Error('Server Gemini sedang sibuk. Coba lagi sebentar.');
            throw new Error(msg);
          }
          const parts = data?.candidates?.[0]?.content?.parts || [];
          const textOut = parts
            .filter((p) => !p.thought && typeof p.text === 'string')
            .map((p) => p.text)
            .join('')
            .trim() || '(Tidak ada balasan teks)';

          if (!skipHistory && !expectJson) {
            pushAiMemory('user', promptText + (imageObj ? ` [Lampiran gambar: ${imageObj.name}]` : ''));
            pushAiMemory('model', textOut);
          }
          return textOut;
        }

        if (imageObj) {
          throw new Error(`Lampiran gambar saat ini dioptimalkan untuk penyedia Google Gemini. Ubah penyedia ke Gemini atau hapus gambar.`);
        }

        if (provider === 'claude') {
          const model = customModel || getDefaultModelForProvider('claude');
          const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': key,
              'anthropic-version': '2023-06-01',
              'anthropic-dangerous-direct-browser-access': 'true'
            },
            body: JSON.stringify({ model, max_tokens: maxOut, system: sysText, messages: [{ role: 'user', content: promptText }] }),
            signal: controller.signal
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status} dari Claude`);
          return data?.content?.[0]?.text || '(Tidak ada balasan teks)';
        }

        const endpointMap = {
          openai: 'https://api.openai.com/v1/chat/completions',
          groq: 'https://api.groq.com/openai/v1/chat/completions',
          deepseek: 'https://api.deepseek.com/chat/completions',
          openrouter: 'https://openrouter.ai/api/v1/chat/completions'
        };
        const apiUrl = endpointMap[provider] || endpointMap.openai;
        const messages = [{ role: 'system', content: sysText }, { role: 'user', content: promptText }];
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
          body: JSON.stringify({ model: customModel || getDefaultModelForProvider(provider), messages, max_tokens: maxOut }),
          signal: controller.signal
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status} dari ${provider}`);
        return data?.choices?.[0]?.message?.content || '(Tidak ada balasan teks)';
      } catch (err) {
        if (err.name === 'AbortError') {
          if (Date.now() - netCancelledAt < 2000) throw new Error('Dibatalkan: saklar OFF ditekan.');
          throw new Error('Waktu tunggu habis (30 detik). Periksa koneksi internet atau penyedia AI.');
        }
        throw err;
      } finally {
        aiRequestInFlight = false;
        inFlightNet.delete(controller);
        clearTimeout(timer);
      }
    }

    function detectFolderFromText(text) {
      const m = /\bfolder\s*([abc])\b/i.exec(text);
      return m ? m[1].toUpperCase() : '';
    }

    function matchStaffByKeywordOrName(rawText) {
      const lower = rawText.toLowerCase();
      const folderLetter = detectFolderFromText(rawText);

      if (folderLetter || /\b(posting|facebook|fb:|ig:|tiktok:)\b/i.test(lower)) {
        const sosStaff = STAFF_CONFIG.find((s) => s.code === 'SOS');
        return { staff: sosStaff, folder: folderLetter || 'A', matchedBy: folderLetter ? `Folder ${folderLetter}` : 'Kata Kunci Sosial' };
      }

      for (const staff of STAFF_CONFIG) {
        if (staff.code === 'CEC' || staff.code === 'ADM') continue;
        const pack = staffPacks[staff.code] || {};
        const kws = (pack.keywords || '').split(',').map((k) => k.trim().toLowerCase()).filter(Boolean);
        for (const kw of kws) {
          if (lower.includes(kw)) return { staff, folder: folderLetter, matchedBy: `Kata kunci "${kw}"` };
        }
        if (lower.includes(pack.headName.toLowerCase())) {
          return { staff, folder: folderLetter, matchedBy: `Nama staf "${pack.headName}"` };
        }
      }
      return null;
    }

    function extractPostableCaption(raw) {
      let text = String(raw || '').replace(/\r/g, '');
      const cut = text.search(/^\s*(?:-{3,}|\**\s*Status\s*:)/mi);
      if (cut >= 0) text = text.slice(0, cut);
      const labelRe = /^\s*\**\s*(Judul Hook|Isi Caption|Hashtag)\s*\**\s*:\s*\**\s*(.*)$/i;
      const parts = []; let cur = null; let found = false;
      text.split('\n').forEach((line) => {
        const m = line.match(labelRe);
        if (m) { found = true; cur = []; parts.push(cur); if (m[2].trim()) cur.push(m[2].trim()); }
        else if (cur) cur.push(line);
      });
      if (!found) return text.trim();
      return parts.map((a) => a.join('\n').trim()).filter(Boolean).join('\n\n');
    }

    /* Perbaikan JSON escaping di v2.0: aman terhadap tab, carriage return, dan tanda kutip */
    function buildUniformWebhookPayload(staffCode, taskType, folderLetter, captionText, cmdId) {
      const pack = staffPacks[staffCode] || {};
      const tpl = pack.payloadTemplate || DEFAULT_PAYLOAD_TEMPLATE;
      const escJsonVal = (v) => JSON.stringify(String(v ?? '')).slice(1, -1);
      try {
        const filled = tpl
          .replace(/\{staf\}/g, escJsonVal(staffCode))
          .replace(/\{tugas\}/g, escJsonVal(taskType))
          .replace(/\{folder\}/g, escJsonVal(folderLetter || '-'))
          .replace(/\{caption\}/g, escJsonVal(captionText))
          .replace(/\{id_perintah\}/g, escJsonVal(cmdId));
        return JSON.parse(filled);
      } catch (e) {
        return { staf: staffCode, tugas: taskType, folder: folderLetter || '-', caption: captionText, id_perintah: cmdId };
      }
    }

    async function testWebhookConnection(staff, urlEntry, targetUrl) {
      if (!canStaffCallNetwork(staff.code)) {
        showToast(`Staf "${staff.headName}" sedang OFF atau master power OFF. Aktifkan dulu.`);
        return;
      }
      if (!urlEntry.active) {
        showToast(`${urlEntry.label} sedang OFF. Aktifkan dulu sebelum uji koneksi.`);
        return;
      }
      const cmdId = generateCommandId();
      const payload = {
        staf: staff.code, tugas: 'uji_koneksi',
        folder: urlEntry.id.replace('folder_', '').toUpperCase(),
        caption: 'Tes koneksi singkat dari AI Agent Cecep v2.0', id_perintah: cmdId
      };
      const controller = trackNet(new AbortController(), staff.code);
      const timer = setTimeout(() => controller.abort(), 30000);
      try {
        const res = await fetch(targetUrl, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload), signal: controller.signal
        });
        decrementMakeQuota();
        const text = await res.text();
        let parsed = null;
        try { parsed = JSON.parse(text); } catch (_) {}
        const appConfirmed = res.ok && parsed && ['berhasil', 'ok', 'success'].includes(String(parsed.status || '').toLowerCase());
        const msg = parsed?.pesan || (res.ok
          ? 'Endpoint merespons, tetapi hasil skenario belum dikonfirmasi oleh JSON status.'
          : `HTTP ${res.status}`);
        appendChatBubble({
          sender: staff.headName,
          roleTag: `Uji Koneksi · #${cmdId}`,
          text: `Hasil uji ${urlEntry.label}: ${msg}`,
          variant: appConfirmed ? 'success' : 'error'
        });
        recordCommandHistory({
          id: cmdId, staf: staff.code, tugas: 'uji_koneksi',
          status: appConfirmed ? 'berhasil' : (res.ok ? 'tidak_terkonfirmasi' : 'gagal'),
          pesan: msg
        });
      } catch (err) {
        const errMsg = err.name === 'AbortError'
          ? 'Tidak ada balasan dalam 30 detik, cek skenario Make atau sisa operasi.'
          : 'Uji terkirim namun balasan tidak terbaca browser (CORS / offline). Cek log Make.';
        appendChatBubble({ sender: staff.headName, roleTag: `Uji Koneksi · #${cmdId}`, text: errMsg, variant: 'error' });
        recordCommandHistory({ id: cmdId, staf: staff.code, tugas: 'uji_koneksi', status: 'gagal', pesan: errMsg });
      } finally {
        inFlightNet.delete(controller);
        clearTimeout(timer);
      }
    }

    async function executeWebhookAfterApproval(staff, urlEntry, folderLetter, approvedCaption, cmdId) {
      if (!canStaffCallNetwork(staff.code)) {
        appendChatBubble({ sender: 'Sistem', text: 'Saklar utama sedang OFF. Make tidak dipanggil.', variant: 'error' });
        return;
      }
      const pack = staffPacks[staff.code];
      if (!pack.active) {
        const msg = `Kartu staf ${pack.headName} sedang dimatikan (OFF). Make tidak dipanggil.`;
        appendChatBubble({ sender: pack.headName, text: msg, variant: 'error' });
        recordCommandHistory({ id: cmdId, staf: staff.code, tugas: 'posting_facebook', status: 'dimatikan', pesan: msg });
        return;
      }
      if (!urlEntry.active) {
        const msg = `Folder ${folderLetter} sedang dimatikan. Tidak ada yang diposting, Make tidak dipanggil.`;
        appendChatBubble({ sender: pack.headName, text: msg, variant: 'error' });
        recordCommandHistory({ id: cmdId, staf: staff.code, tugas: 'posting_facebook', status: 'dimatikan', pesan: msg });
        return;
      }
      if (!urlEntry.url) {
        const msg = `Alamat webhook untuk ${urlEntry.label} belum diisi di Menu Admin.`;
        appendChatBubble({ sender: pack.headName, text: msg, variant: 'error' });
        recordCommandHistory({ id: cmdId, staf: staff.code, tugas: 'posting_facebook', status: 'gagal', pesan: msg });
        return;
      }

      const taskName = staff.isSocialFolderAgent ? 'posting_facebook' : `tugas_${staff.code.toLowerCase()}`;
      const postable = staff.isSocialFolderAgent ? sanitizeSocialCaption(extractPostableCaption(approvedCaption)) : approvedCaption;
      if (!postable.trim()) {
        const msg = 'Caption kosong setelah dibersihkan. Make tidak dipanggil.';
        appendChatBubble({ sender: pack.headName, text: msg, variant: 'error' });
        recordCommandHistory({ id: cmdId, staf: staff.code, tugas: taskName, status: 'gagal', pesan: msg });
        return;
      }
      const payload = buildUniformWebhookPayload(staff.code, taskName, folderLetter, postable, cmdId);

      appendChatBubble({
        sender: pack.headName, roleTag: `#${cmdId}`,
        text: `Mengirim tugas ke Make (${urlEntry.label})... Menunggu balasan maksimal 30 detik.`
      });

      const controller = trackNet(new AbortController(), staff.code);
      const timer = setTimeout(() => controller.abort(), 30000);

      try {
        const res = await fetch(urlEntry.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': cmdId
          },
          body: JSON.stringify(payload), signal: controller.signal
        });
        decrementMakeQuota();

        const rawBody = await res.text();
        let data = null;
        try { data = JSON.parse(rawBody); } catch (_) {}

        if (!res.ok) {
          const failMsg = `Gagal: ${data?.pesan || rawBody || 'HTTP ' + res.status}`;
          appendChatBubble({ sender: pack.headName, roleTag: `#${cmdId}`, text: failMsg, variant: 'error' });
          recordCommandHistory({ id: cmdId, staf: staff.code, tugas: taskName, status: 'gagal', pesan: failMsg });
          return;
        }

        if (data && typeof data.status === 'string') {
          const st = data.status.toLowerCase();
          if (st === 'kosong') {
            const emptyMsg = data.pesan || `Folder ${folderLetter} tidak ada gambar, tidak ada yang diposting.`;
            appendChatBubble({ sender: pack.headName, roleTag: `#${cmdId}`, text: emptyMsg, variant: 'error' });
            if (typeof sendAgentReportToCecep === 'function') sendAgentReportToCecep(staff.code, `Folder ${folderLetter} kosong`);
            recordCommandHistory({ id: cmdId, staf: staff.code, tugas: taskName, status: 'kosong', pesan: emptyMsg });
          } else if (st === 'berhasil') {
            const okMsg = `${data.pesan || 'Postingan terkirim ke Halaman Facebook'}${data.id_postingan ? ' (ID: ' + data.id_postingan + ')' : ''}${data.file ? ' · File: ' + data.file : ''}`;
            appendChatBubble({ sender: pack.headName, roleTag: `#${cmdId}`, text: okMsg, variant: 'success' });
            if (typeof sendAgentReportToCecep === 'function') sendAgentReportToCecep(staff.code, data.pesan || 'Postingan berhasil terkirim!');
            recordCommandHistory({ id: cmdId, staf: staff.code, tugas: taskName, status: 'berhasil', pesan: okMsg });
          } else {
            const errMsg = `Gagal: ${data.pesan || 'Make mengembalikan status gagal.'}`;
            appendChatBubble({ sender: pack.headName, roleTag: `#${cmdId}`, text: errMsg, variant: 'error' });
            recordCommandHistory({ id: cmdId, staf: staff.code, tugas: taskName, status: 'gagal', pesan: errMsg });
          }
        } else {
          const fallbackMsg = 'Webhook merespons, tetapi hasil tindakan belum terkonfirmasi. Periksa riwayat Make dan tujuan posting sebelum mengirim ulang.';
          appendChatBubble({ sender: pack.headName, roleTag: `#${cmdId}`, text: fallbackMsg, variant: 'error' });
          recordCommandHistory({ id: cmdId, staf: staff.code, tugas: taskName, status: 'tidak_terkonfirmasi', pesan: fallbackMsg });
        }
      } catch (err) {
        const netMsg = err.name === 'AbortError'
          ? 'Waktu tunggu habis. Status tindakan tidak diketahui; periksa riwayat Make sebelum mencoba ulang.'
          : 'Balasan tidak terbaca (kemungkinan CORS/offline). Status tindakan tidak diketahui; periksa riwayat Make sebelum mencoba ulang.';
        appendChatBubble({ sender: pack.headName, roleTag: `#${cmdId}`, text: netMsg, variant: 'error' });
        recordCommandHistory({ id: cmdId, staf: staff.code, tugas: taskName, status: 'tidak_terkonfirmasi', pesan: netMsg });
      } finally {
        inFlightNet.delete(controller);
        clearTimeout(timer);
      }
    }

    async function prepareApprovalFlowForStaff(staff, folderLetter, userIdea, imageObj = null) {
      const pack = staffPacks[staff.code];
      const cmdId = generateCommandId();

      if (!pack.active) {
        const msg = `Staf ${pack.headName} sedang dimatikan (OFF). Tidak ada yang diproses.`;
        appendChatBubble({ sender: pack.headName, roleTag: `#${cmdId}`, text: msg, variant: 'error' });
        recordCommandHistory({ id: cmdId, staf: staff.code, tugas: 'cek_saklar', status: 'dimatikan', pesan: msg });
        return;
      }

      let urlEntry = pack.urls[0];
      if (staff.isSocialFolderAgent) {
        const targetId = 'folder_' + (folderLetter || 'A').toLowerCase();
        urlEntry = pack.urls.find((u) => u.id === targetId) || pack.urls[0];
        if (!urlEntry.active) {
          const msg = `Folder ${folderLetter || 'A'} sedang dimatikan. Tidak ada yang diposting.`;
          appendChatBubble({ sender: pack.headName, roleTag: `#${cmdId}`, text: msg, variant: 'error' });
          recordCommandHistory({ id: cmdId, staf: staff.code, tugas: 'posting_facebook', status: 'dimatikan', pesan: msg });
          return;
        }
      }

      let draftText = userIdea;
      if (staff.isSocialFolderAgent) {
        appendChatBubble({
          sender: 'Admin AI', roleTag: `Menyusun Draf · #${cmdId}`,
          text: `Membuat draf caption & hashtag untuk ${pack.headName} (${urlEntry.label})...`
        });
        try {
          const prog = buildProgressivePrompt(`facebook post: ${userIdea}`, {
            apiMasterSwitch: runtimeConfig.powerOn, apiKey: runtimeConfig.aiApiKey
          });
          if (prog.blocked) throw new Error(prog.reason);
          draftText = (await generateSocialPost(userIdea, prog.systemPrompt, imageObj)).teks;
        } catch (err) {
          appendChatBubble({ sender: 'Admin AI', roleTag: `#${cmdId}`, text: `Gagal membuat draf AI: ${err.message}`, variant: 'error' });
          return;
        }
      }

      const approveBtnId = `approve_${cmdId}`;
      const rejectBtnId = `reject_${cmdId}`;
      const bubbleEl = appendChatBubble({
        sender: `Draf untuk ${pack.headName}`,
        roleTag: `${urlEntry.label} · #${cmdId}`,
        text: draftText,
        variant: 'draft',
        editableDraft: true,
        actionsHtml: `
          <button type="button" id="${approveBtnId}" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px]">Setujui &amp; Kirim</button>
          <button type="button" id="${rejectBtnId}" class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[11px]">Tolak</button>
        `
      });

      const appBtn = bubbleEl.querySelector(`#${approveBtnId}`);
      const rejBtn = bubbleEl.querySelector(`#${rejectBtnId}`);
      const editArea = bubbleEl.querySelector('.draft-edit-area');
      if (staff.isSocialFolderAgent) bindSocialApprovalGuard(editArea, appBtn, null);

      appBtn.addEventListener('click', () => {
        const finalEditedCaption = editArea ? editArea.value.trim() : draftText;
        if (editArea) editArea.disabled = true;
        appBtn.disabled = true; rejBtn.disabled = true;
        appBtn.textContent = 'Disetujui ✓';
        executeWebhookAfterApproval(staff, urlEntry, folderLetter || 'A', finalEditedCaption, cmdId);
      });

      rejBtn.addEventListener('click', () => {
        if (editArea) editArea.disabled = true;
        appBtn.disabled = true; rejBtn.disabled = true;
        rejBtn.textContent = 'Ditolak ✕';
        appendChatBubble({ sender: 'Sistem', roleTag: `#${cmdId}`, text: 'Draf ditolak oleh pemilik. Make tidak dipanggil.' });
        recordCommandHistory({ id: cmdId, staf: staff.code, tugas: 'draf', status: 'ditolak', pesan: 'Ditolak oleh Cecep' });
      });
    }

    /* Perbaikan v2.0: Tidak ada auto-klik 0ms yang membuang token. Langsung pilih staf & siapkan draf persetujuan */
    async function askAdminAIRouting(rawUserCommand, imageObj = null) {
      const cmdId = generateCommandId();
      appendChatBubble({ sender: 'Admin AI', roleTag: `#${cmdId}`, text: 'Menentukan staf terbaik untuk menyiapkan draf persetujuan...' });

      const staffCatalog = STAFF_CONFIG
        .filter((s) => s.code !== 'CEC' && s.code !== 'ADM' && isStaffActive(s.code))
        .map((s) => `- ${s.code} (${staffPacks[s.code].headName}): ${s.lockedRole}`)
        .join('\n');

      try {
        const aiRaw = await callConfiguredAI(
          `Perintah pengguna: "${rawUserCommand}"\n\nDaftar staf aktif:\n${staffCatalog}\n\nPilih SATU kode staf paling cocok (SOS, TLS, ANL, GBR, PRD, atau LN1) dan folder ("A", "B", atau "C" jika terkait postingan sosial). Balas HANYA JSON valid:\n{"kode":"SOS","folder":"A"}`,
          'Kamu adalah Admin AI koordinator. Balas hanya JSON valid.', 'ADM',
          { expectJson: true, imageObj, skipHistory: true }
        );
        const jsonMatch = aiRaw.match(/\{[\s\S]*\}/);
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { kode: 'SOS', folder: 'A' };
        const chosenStaff = STAFF_CONFIG.find((s) => s.code === parsed.kode && isStaffActive(s.code))
          || STAFF_CONFIG.find((s) => s.code === 'SOS');

        await prepareApprovalFlowForStaff(chosenStaff, parsed.folder || 'A', rawUserCommand, imageObj);
      } catch (err) {
        appendChatBubble({ sender: 'Admin AI', text: `Tidak dapat menganalisa perintah: ${err.message}`, variant: 'error' });
      }
    }
