/* 3B. Progressive disclosure L1/L2/L3, modul Ainun, Gemini Agent Engine */
    /* =========================================================================
       3B. PROGRESSIVE DISCLOSURE (L1/L2/L3), MODUL AINUN, & GEMINI AGENT ENGINE v2.0
       ========================================================================= */
    const CUSTOM_SKILLS_L2_KEY = 'cecep_custom_skills_l2';
    const AI_MEMORY_KEY = 'ai_agent_cecep_memory_v2';
    let aiChatMemory = [];
    try { aiChatMemory = JSON.parse(localStorage.getItem(AI_MEMORY_KEY) || '[]') || []; } catch (e) { aiChatMemory = []; }

    function saveAiMemory() {
      try { localStorage.setItem(AI_MEMORY_KEY, JSON.stringify(aiChatMemory.slice(-10))); } catch (e) {}
    }
    function pushAiMemory(role, text) {
      if (!runtimeConfig.geminiMemory) return;
      const clean = String(text || '').trim();
      if (!clean) return;
      aiChatMemory.push({ role: role === 'model' ? 'model' : 'user', text: clean.slice(0, 1400) });
      if (aiChatMemory.length > 10) aiChatMemory = aiChatMemory.slice(-10);
      saveAiMemory();
    }
    function clearAiMemory() {
      aiChatMemory = [];
      try { localStorage.removeItem(AI_MEMORY_KEY); } catch (e) {}
    }

    const AGENT_SKILLS_L1 = [
      { id: "ainun-sosmed", staffCode: "SOS", agent: "Ainun (Social Media)", keywords: ["facebook", "fb", "post", "posting", "postingan", "caption", "hashtag", "konten"], description: "Membuat caption, hashtag, dan draf postingan Facebook Page." },
      { id: "siti-penulis", staffCode: "TLS", agent: "Siti (Penulis & Sheets)", keywords: ["ide:", "ide konten", "cari ide", "tulis", "naskah", "artikel", "sheets", "catat"], description: "Merancang ide konten, menulis naskah, dan menyiapkan data untuk Google Sheets." },
      { id: "riset-pasar", staffCode: "ANL", agent: "Riset & Ide Jualan", keywords: ["riset", "harga", "kompetitor", "tren", "produk digital", "jualan"], description: "Menganalisis tren pasar, perbandingan harga, dan peluang produk." },
      { id: "qc-editor", staffCode: "ANL", agent: "Quality Control & Editor", keywords: ["qc", "audit", "cek", "perbaiki", "edit", "standar cecep"], description: "Memeriksa kualitas teks, fakta, dan kesesuaian format standar." },
      { id: "maya-gambar", staffCode: "GBR", agent: "Maya (Pembuat Gambar)", keywords: ["gambar", "desain", "ilustrasi", "poster", "visual", "thumbnail", "banner"], description: "Menyusun konsep visual dan prompt gambar promosi produk digital." },
      { id: "budi-produksi", staffCode: "PRD", agent: "Budi (Produksi)", keywords: ["produksi", "rakit", "video", "audio", "suara", "capcut", "animasi"], description: "Menyusun alur rakitan naskah, gambar, dan audio untuk produksi di CapCut." },
      { id: "staf-cadangan", staffCode: "LN1", agent: "Staf Cadangan", keywords: ["cadangan", "staf cadangan", "tugas khusus", "ekstra"], description: "Menangani tugas khusus atau bantuan tambahan sesuai arahan Cecep." },
      { id: "admin-core", staffCode: "ADM", agent: "AI Administrator", keywords: ["admin", "jadwal", "ringkas", "tugas", "laporan"], description: "Mengatur alur tugas harian, ringkasan, dan koordinasi umum." }
    ];

    const AGENT_SKILLS_L2 = {
      "ainun-sosmed": `Peran: Ainun, spesialis konten Facebook Page cecepshoptrip.
ATURAN RESPON (ANTI-TANYA): Jika topik atau foto sudah ada, LANGSUNG tulis draf. Jangan bertanya. Info kurang: pakai default (nada hangat-reflektif, bahasa Indonesia santai, pembaca umum 20-45 tahun). Jangan menulis kalimat pembuka atau penutup.
KUALITAS CAPTION: hook 1 kalimat maks 100 karakter (pertanyaan, kontras, atau pengakuan jujur). Isi 2-4 kalimat utuh, 1 ide, ada gambaran konkret, akhiri 1 ajakan komentar yang mudah dijawab. Hashtag tepat 5: 2 luas, 2 niche, 1 branded (#cecepshoptrip), tanpa spasi di dalam tag.
LARANGAN di hook/isi: tanda **, kata "Pratinjau", "Judul Hook", "Isi Caption", "Draf".
Aturan: Jangan langsung mengirim ke webhook. Draf hanya pratinjau untuk persetujuan manual user.`,
      "siti-penulis": `Peran: Siti, Penulis Konten & Pencatat Google Sheets.\nTugas: Buat ide konten, kerangka naskah singkat, dan poin siap salin ke Google Sheets.\nAturan: Gunakan bahasa Indonesia jelas, padat, dan langsung ke inti.`,
      "riset-pasar": `Peran: Analis Pasar Produk Digital Indonesia.\nTugas: Pisahkan fakta dan asumsi, tampilkan kisaran harga pasar, target audiens, dan 1 langkah uji paling realistis.`,
      "qc-editor": `Peran: Quality Control & Penyunting.\nTugas: Periksa kejelasan bahasa, hilangkan basa-basi, tandai bagian yang belum terverifikasi, dan sajikan hasil rapi.`,
      "maya-gambar": `Peran: Maya, Desainer Visual & Pembuat Prompt Gambar.\nTugas: Tulis deskripsi visual dan prompt gambar yang tajam (subjek, komposisi, pencahayaan, gaya, rasio aspek) untuk aset promosi.`,
      "budi-produksi": `Peran: Budi, Koordinator Produksi Konten (CapCut).\nTugas: Susun urutan adegan (scene), teks layar, arahan sulih suara (voice-over), dan durasi singkat agar siap dirakit manual di CapCut.`,
      "staf-cadangan": `Peran: Staf Cadangan Serbaguna Kantor Virtual Cecep.\nTugas: Kerjakan tugas khusus yang diberikan secara ringkas, terstruktur, dan langsung bisa dipakai.`,
      "admin-core": `Peran: AI Administrator Kantor Virtual.\nTugas: Jawab singkat, padat, langsung ke inti dalam bentuk poin tindakan.`
    };

    const AGENT_RESOURCES_L3 = {
      "ainun-sosmed": `\n[FORMAT OUTPUT WAJIB]\nBalas HANYA JSON valid, tanpa markdown dan tanpa blok kode:\n{"hook":"...","isi":"...","hashtag":["#a","#b","#c","#d","#cecepshoptrip"]}`,
      "siti-penulis": `\n[FORMAT SHEETS]\nKolom: Tanggal | Judul Ide | Hook | Isi Naskah Singkat | CTA`,
      "riset-pasar": `\n[FORMAT TABEL]\nGunakan kolom: Aspek | Temuan | Jenis (Fakta/Asumsi) | Rekomendasi`,
      "maya-gambar": `\n[FORMAT PROMPT GAMBAR]\nSubjek Utama:\nGaya & Warna:\nKomposisi & Rasio:\nPrompt Siap Pakai:`,
      "budi-produksi": `\n[FORMAT STORYBOARD CAPCUT]\nScene | Durasi | Visual | Teks Layar | Audio/Voice-Over`
    };

    function getCustomSkillsL2Map() {
      try { return JSON.parse(localStorage.getItem(CUSTOM_SKILLS_L2_KEY) || '{}') || {}; }
      catch (e) { return {}; }
    }
    function saveCustomSkillL2(skillId, text) {
      const map = getCustomSkillsL2Map();
      const trimmed = (text || '').trim();
      if (!trimmed || trimmed === (AGENT_SKILLS_L2[skillId] || '').trim()) delete map[skillId];
      else map[skillId] = trimmed;
      try { localStorage.setItem(CUSTOM_SKILLS_L2_KEY, JSON.stringify(map)); } catch (e) {}
    }

    /* Modul Ainun */
    const AINUN_BRAND_TAG = '#cecepshoptrip';
    const AINUN_TAG_CADANGAN = ['#motivasihariini', '#kataindah', '#renungan', '#semangatpagi'];
    const AINUN_MAX_TRY = 3;
    const AINUN_LEAK_RE = /\*\*|pratinjau\s+draf|judul\s+hook|isi\s+caption|^\s*draf\s*:/im;

    function ainunExtractJson(raw) {
      const s = String(raw || '').replace(/```(?:json)?/gi, '');
      const a = s.indexOf('{'); const b = s.lastIndexOf('}');
      if (a === -1 || b <= a) return null;
      try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
    }
    function ainunClean(t) {
      return String(t || '')
        .replace(/\*\*/g, '')
        .replace(/(pratinjau\s+draf\s+facebook|judul\s+hook|isi\s+caption)\s*:?/gi, '')
        .replace(/[ \t]+\n/g, '\n').replace(/[ \t]{2,}/g, ' ').trim();
    }
    function ainunNormTags(list) {
      const set = new Set();
      (Array.isArray(list) ? list : []).forEach((t) => {
        const core = String(t).replace(/[#\s]/g, '').replace(/[^\p{L}\p{N}_]/gu, '');
        if (core.length >= 2) set.add('#' + core.toLowerCase());
      });
      return Array.from(set);
    }
    function ainunCompleteTags(tags) {
      const out = tags.filter((t) => t !== AINUN_BRAND_TAG);
      AINUN_TAG_CADANGAN.forEach((c) => { if (out.length < 4 && out.indexOf(c) === -1) out.push(c); });
      return out.slice(0, 4).concat([AINUN_BRAND_TAG]);
    }
    function ainunTrimBody(body) {
      let t = String(body || '').replace(/(\.{3}|…)\s*$/, '').trim();
      if (t && !/[.!?"”]$/.test(t)) {
        const i = Math.max(t.lastIndexOf('.'), t.lastIndexOf('!'), t.lastIndexOf('?'));
        if (i > 0) t = t.slice(0, i + 1);
      }
      return t;
    }
    function ainunHardCheck(teks) {
      const m = []; const t = String(teks || '');
      if (!t.trim()) m.push('caption kosong');
      if (AINUN_LEAK_RE.test(t)) m.push('label template bocor');
      if ((t.match(/#[\p{L}\p{N}_]{2,}/gu) || []).length < 3) m.push('hashtag kurang dari 3');
      return m;
    }
    function ainunQualityCheck(teks) {
      const m = ainunHardCheck(teks);
      const body = String(teks || '').replace(/(\s*#[\p{L}\p{N}_]+)+\s*$/u, '').trim();
      if (body.length < 100) m.push('terlalu pendek');
      if (body && !/[.!?"”]$/.test(body)) m.push('isi tampak terpotong');
      if (body.length > 800) m.push('terlalu panjang');
      if (!/\?|komen|ceritakan|bagikan|setuju|tag\b|ajak/i.test(body)) m.push('tidak ada ajakan interaksi');
      return m;
    }
    function ainunFromJson(j) {
      const hook = ainunClean(j.hook);
      const isi = ainunTrimBody(ainunClean(j.isi));
      const tags = ainunCompleteTags(ainunNormTags(j.hashtag));
      return (hook + '\n\n' + isi + '\n\n' + tags.join(' ')).trim();
    }
    function sanitizeSocialCaption(raw) {
      let t = ainunClean(String(raw || '').replace(/\r/g, ''));
      const found = t.match(/#[\p{L}\p{N}_]{2,}/gu) || [];
      const body = ainunTrimBody(t.replace(/(\s*#[\p{L}\p{N}_]+)+\s*$/u, '').replace(/^\s*(hashtag|status)\s*:.*$/gim, '').trim());
      return (body + '\n\n' + ainunCompleteTags(ainunNormTags(found)).join(' ')).trim();
    }

    async function generateSocialPost(userPrompt, systemPrompt, imageObj = null) {
      let umpan = ''; let terakhir = ''; let masalah = [];
      for (let i = 1; i <= AINUN_MAX_TRY; i++) {
        const mentah = await callConfiguredAI(
          'Topik: ' + userPrompt + umpan,
          systemPrompt,
          'SOS',
          { expectJson: true, imageObj, skipHistory: true }
        );
        const j = ainunExtractJson(mentah);
        terakhir = j ? ainunFromJson(j) : sanitizeSocialCaption(mentah);
        masalah = ainunQualityCheck(terakhir);
        if (!masalah.length) return { teks: terakhir, valid: true, masalah: [], percobaan: i };
        umpan = '\n\nPerbaiki: ' + masalah.join('; ') + '. Balas JSON saja.';
      }
      return { teks: terakhir, valid: !ainunHardCheck(terakhir).length, masalah, percobaan: AINUN_MAX_TRY };
    }

    function bindSocialApprovalGuard(editArea, approveBtn, statusEl) {
      if (!editArea || !approveBtn) return;
      const apply = () => {
        const m = ainunHardCheck(editArea.value);
        approveBtn.disabled = m.length > 0;
        approveBtn.style.opacity = m.length ? '0.5' : '';
        if (statusEl) statusEl.textContent = m.length ? ('Belum bisa dikirim: ' + m.join(', ') + '.') : '';
      };
      editArea.addEventListener('input', apply);
      apply();
    }

    function buildSkillSystemPrompt(matchedSkill, userPrompt, routingMode = 'KEYWORD_DIRECT') {
      const savedCustomL2 = getCustomSkillsL2Map();
      const level2Instruction = savedCustomL2[matchedSkill.id] || AGENT_SKILLS_L2[matchedSkill.id];
      let finalSystemPrompt = `[AGEN AKTIF: ${matchedSkill.agent}]\n${level2Instruction}`;
      finalSystemPrompt += `\n\n[ATURAN GLOBAL - WAJIB]\nLANGSUNG kerjakan dan berikan hasil lengkap di balasan pertama. DILARANG bertanya balik, meminta klarifikasi, atau menawarkan pilihan sebelum bekerja. Jika info kurang (genre, gaya, panjang, audiens), pilih sendiri default yang masuk akal, kerjakan, lalu tulis 1 kalimat "Asumsi: ..." di akhir. Permintaan ide/rekomendasi: beri 3-5 opsi konkret sekaligus. Tanpa kalimat pembuka dan tanpa penutup basa-basi.`;

      if (routingMode === 'FALLBACK_L1_METADATA') {
        const l1Catalog = AGENT_SKILLS_L1.map(s => `- ${s.id}: ${s.description}`).join('\n');
        finalSystemPrompt += `\n\n[DAFTAR STAF TERSEDIA - LEVEL 1]\n${l1Catalog}`;
      }

      const text = (userPrompt || '').toLowerCase();
      const needsTemplate = ["format", "tabel", "template", "draf", "post", "riset", "naskah", "sheets", "prompt", "storyboard", "scene"].some(k => text.includes(k));
      if ((needsTemplate || matchedSkill.id === 'ainun-sosmed') && AGENT_RESOURCES_L3[matchedSkill.id]) {
        finalSystemPrompt += AGENT_RESOURCES_L3[matchedSkill.id];
      }
      return finalSystemPrompt;
    }


    /* Pencocokan keyword: kata utuh, keyword terpanjang menang; keyword berakhiran ":" (mis. "ide:") diprioritaskan */
    function matchSkillByKeyword(text) {
      const t = String(text || '').toLowerCase();
      const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      let best = null; let bestScore = 0;
      AGENT_SKILLS_L1.forEach((skill) => {
        skill.keywords.forEach((kw) => {
          const re = new RegExp('(^|[^\\p{L}\\p{N}])' + esc(kw) + '($|[^\\p{L}\\p{N}])', 'u');
          if (!re.test(t)) return;
          const score = kw.length + (kw.endsWith(':') ? 100 : 0);
          if (score > bestScore) { best = skill; bestScore = score; }
        });
      });
      return best;
    }

    function buildProgressivePrompt(userPrompt, appConfig = {}) {
      const masterSwitch = appConfig.apiMasterSwitch !== undefined ? Boolean(appConfig.apiMasterSwitch) : Boolean(runtimeConfig.powerOn);
      if (!masterSwitch) return { blocked: true, reason: 'Master API Kill-Switch sedang NONAKTIF.' };

      const text = (userPrompt || '').toLowerCase().trim();
      let matchedSkill = matchSkillByKeyword(text);
      let routingMode = 'KEYWORD_DIRECT (0 Token Router)';

      if (!matchedSkill) {
        matchedSkill = AGENT_SKILLS_L1.find(s => s.id === 'admin-core');
        routingMode = 'FALLBACK_L1_METADATA';
      }

      const targetStaffCode = matchedSkill.staffCode || 'ADM';
      if (!isStaffActive(targetStaffCode)) {
        const nm = (staffPacks[targetStaffCode] && staffPacks[targetStaffCode].headName) || targetStaffCode;
        return { blocked: true, reason: `Staf "${nm}" sedang OFF. Aktifkan dulu di Menu Admin Staf.` };
      }

      const finalSystemPrompt = buildSkillSystemPrompt(matchedSkill, userPrompt, routingMode);
      return {
        blocked: false,
        skillId: matchedSkill.id,
        staffCode: targetStaffCode,
        agentName: matchedSkill.agent,
        routingMode,
        systemPrompt: finalSystemPrompt,
        requiresManualApproval: matchedSkill.id === 'ainun-sosmed',
        approxSystemTokens: Math.ceil(finalSystemPrompt.length / 4)
      };
    }

    /* Gemini Native Function Calling untuk memilih delegasi staf cerdas saat tidak ada keyword */
    async function runGeminiToolRouter(userPrompt, imageObj = null, cfg = {}) {
      const key = String(cfg.apiKey ?? runtimeConfig.aiApiKey ?? '').trim();
      const model = String(cfg.model ?? runtimeConfig.aiModel ?? '').trim() || DEFAULT_GEMINI_MODEL;
      const activeSkills = AGENT_SKILLS_L1.filter(s => isStaffActive(s.staffCode));
      if (!activeSkills.length || !key) return null;

      const skillMenu = activeSkills.map(s => `${s.id} (${s.agent}): ${s.description}`).join('\n');
      const tools = [{
        functionDeclarations: [{
          name: 'delegate_to_staff',
          description: 'Delegasikan tugas pengguna ke 1 staf spesialis yang paling sesuai di kantor virtual Cecep.',
          parameters: {
            type: 'OBJECT',
            properties: {
              skill_id: {
                type: 'STRING',
                enum: activeSkills.map(s => s.id),
                description: 'ID skill staf paling cocok.'
              },
              refined_task: {
                type: 'STRING',
                description: 'Ringkasan perintah yang jelas untuk dikerjakan staf tersebut.'
              }
            },
            required: ['skill_id', 'refined_task']
          }
        }]
      }];

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const userParts = [];
      if (imageObj && imageObj.base64) {
        userParts.push({ inlineData: { mimeType: imageObj.mimeType || 'image/jpeg', data: imageObj.base64 } });
      }
      userParts.push({ text: userPrompt });

      const historyContents = (runtimeConfig.geminiMemory ? aiChatMemory.slice(-6) : []).map(h => ({
        role: h.role === 'model' ? 'model' : 'user',
        parts: [{ text: h.text }]
      }));

      const controller = trackNet(new AbortController(), 'ADM');
      const timer = setTimeout(() => controller.abort(), 30000);
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: `Kamu adalah Admin AI Koordinator. Pilih panggil tool delegate_to_staff jika perintah cocok ke salah satu staf berikut, atau jawab langsung secara singkat jika hanya obrolan umum/pertanyaan bebas.\nDaftar Staf Aktif:\n${skillMenu}` }] },
            contents: [...historyContents, { role: 'user', parts: userParts }],
            tools,
            generationConfig: { maxOutputTokens: 2048 }
          }),
          signal: controller.signal
        });
        const data = await res.json();
        if (!res.ok) return null;

        const parts = data?.candidates?.[0]?.content?.parts || [];
        const fnPart = parts.find(p => p.functionCall && p.functionCall.name === 'delegate_to_staff');
        if (fnPart) {
          const args = fnPart.functionCall.args || {};
          const skill = activeSkills.find(s => s.id === args.skill_id);
          if (skill) {
            return {
              type: 'delegate',
              skill,
              refinedTask: String(args.refined_task || userPrompt)
            };
          }
        }
        const textOut = parts.filter(p => !p.thought && typeof p.text === 'string').map(p => p.text).join('').trim();
        if (textOut) return { type: 'direct', text: textOut };
        return null;
      } catch (_) {
        return null;
      } finally {
        inFlightNet.delete(controller);
        clearTimeout(timer);
      }
    }

    async function runAgentSingleAttempt(userPrompt, appConfig = {}, imageObj = null) {
      const cfg = {
        apiMasterSwitch: appConfig.apiMasterSwitch !== undefined ? appConfig.apiMasterSwitch : runtimeConfig.powerOn,
        apiKey: (appConfig.apiKey !== undefined ? appConfig.apiKey : runtimeConfig.aiApiKey || '').trim(),
        provider: appConfig.provider || runtimeConfig.aiProvider || 'gemini',
        model: (appConfig.model !== undefined ? appConfig.model : runtimeConfig.aiModel || '').trim()
      };

      const route = buildProgressivePrompt(userPrompt, cfg);
      if (route.blocked) return { status: 'BLOCKED', message: route.reason };
      if (!cfg.apiKey) {
        return { status: 'ERROR', message: 'API Key belum diisi. Buka Pengaturan, kartu Cecep, untuk menempel API Key.' };
      }

      try {
        // Jika tidak ada keyword khusus & memakai Gemini, pakai Tool Delegation cerdas
        if (route.routingMode === 'FALLBACK_L1_METADATA' && cfg.provider === 'gemini') {
          const toolRes = await runGeminiToolRouter(userPrompt, imageObj, cfg);
          if (toolRes && toolRes.type === 'direct') {
            pushAiMemory('user', userPrompt);
            pushAiMemory('model', toolRes.text);
            return {
              status: 'SUCCESS',
              skillId: 'admin-core',
              staffCode: 'ADM',
              agent: 'AI Administrator',
              routingMode: 'GEMINI_DIRECT_MEMORY',
              estimatedSystemTokens: Math.ceil(toolRes.text.length / 4),
              showApproveWebhookBtn: false,
              output: toolRes.text
            };
          }
          if (toolRes && toolRes.type === 'delegate') {
            const sk = toolRes.skill;
            const sysP = buildSkillSystemPrompt(sk, toolRes.refinedTask, 'GEMINI_TOOL_CALL');
            let out;
            if (sk.id === 'ainun-sosmed') {
              out = (await generateSocialPost(toolRes.refinedTask, sysP, imageObj)).teks;
            } else {
              out = await callConfiguredAI(toolRes.refinedTask, sysP, sk.staffCode, { imageObj });
            }
            return {
              status: 'SUCCESS',
              skillId: sk.id,
              staffCode: sk.staffCode,
              agent: sk.agent,
              routingMode: 'GEMINI_TOOL_CALL',
              estimatedSystemTokens: Math.ceil(sysP.length / 4),
              showApproveWebhookBtn: sk.id === 'ainun-sosmed',
              output: out
            };
          }
        }

        if (route.staffCode && !isStaffActive(route.staffCode)) {
          const nm = (staffPacks[route.staffCode] && staffPacks[route.staffCode].headName) || route.staffCode;
          return { status: 'BLOCKED', message: `Staf "${nm}" sedang OFF. Aktifkan dulu di Menu Admin Staf.` };
        }

        let replyText;
        if (route.skillId === 'ainun-sosmed') {
          replyText = (await generateSocialPost(userPrompt, route.systemPrompt, imageObj)).teks;
        } else {
          replyText = await callConfiguredAI(userPrompt, route.systemPrompt, route.staffCode || 'ADM', { imageObj });
        }

        return {
          status: 'SUCCESS',
          skillId: route.skillId,
          staffCode: route.staffCode,
          agent: route.agentName,
          routingMode: route.routingMode,
          estimatedSystemTokens: route.approxSystemTokens,
          showApproveWebhookBtn: route.requiresManualApproval,
          output: replyText
        };
      } catch (err) {
        return { status: 'ERROR', message: err.message };
      }
    }
