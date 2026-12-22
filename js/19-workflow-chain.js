/* 19. Alur Kerja Otomatis Antar-Staf (Multi-Mode 4 Tahap · 1 API Gemini) */
/* Mendukung 4 mode: Promosi, Edukasi & Tips, Cerita & Hiburan, dan Pengembangan Produk.
   Menggunakan fungsi bawaan: callConfiguredAI, appendChatBubble, openChatDrawer,
   setWorkflowStep, sendAgentReportToCecep, sayIn3D, showToast, escapeHtml */
(function () {
  const CHAIN_DELAY_MS = 1400; // jeda aman antar-panggilan Gemini

  const CHAIN_PRESETS = {
    edukasi: {
      name: 'Edukasi & Tips',
      hint: 'Konten bermanfaat tanpa hard-selling',
      steps: [
        {
          id: 'riset', label: '1. Sudut', owner: 'ANL',
          sender: 'Rina (Riset Edukasi)', roleTag: 'Tahap 1/4 · Riset',
          banner: 'Tahap 1/4 · Rina mencari masalah umum audiens...',
          say: 'Mencari sudut edukasi paling relevan...',
          system: 'Kamu adalah Rina, staf Riset. Temukan 1 masalah sehari-hari terkait topik ini, 1 kesalahan umum yang sering dilakukan orang, dan 3 tips praktis singkat dalam bahasa Indonesia. Maksimal 110 kata.',
          buildPrompt: (topic) => `Cari bahan konten edukasi (tanpa jualan) untuk topik:\n"${topic}"`
        },
        {
          id: 'naskah', label: '2. Materi', owner: 'TLS',
          sender: 'Siti (Penulis Materi)', roleTag: 'Tahap 2/4 · Materi',
          banner: 'Tahap 2/4 · Siti menyusun materi ringan...',
          say: 'Menyusun tips agar mudah dipahami...',
          system: 'Kamu adalah Siti, staf Penulis. Ubah hasil riset menjadi materi edukasi yang santai, jelas, dan mudah dipraktikkan: Judul, Hook rasa ingin tahu, 3 poin langkah praktis, dan 1 pertanyaan diskusi di akhir. Maksimal 120 kata. Hindari nada berjualan.',
          buildPrompt: (topic, prev) => `Topik: "${topic}"\n\nBahan Riset Rina:\n${prev.riset}\n\nSusun materi edukasi yang segar dan tidak terasa seperti iklan.`
        },
        {
          id: 'caption', label: '3. Caption', owner: 'SOS',
          sender: 'Ainun (Media Sosial)', roleTag: 'Tahap 3/4 · Caption',
          banner: 'Tahap 3/4 · Ainun merangkai caption interaktif...',
          say: 'Menyiapkan caption edukasi siap tayang...',
          system: 'Kamu adalah Ainun, staf Media Sosial. Ubah materi menjadi 1 caption FB/IG yang hangat, bernilai tambah, mengajak komentar/save, dan diakhiri 5 hashtag relevan. Maksimal 120 kata. Tanpa kalimat jualan keras.',
          buildPrompt: (topic, prev) => `Topik: "${topic}"\n\nMateri dari Siti:\n${prev.naskah}\n\nBuatkan caption edukatif yang natural dan interaktif.`
        },
        {
          id: 'review', label: '4. Review', owner: 'CEC',
          sender: 'Cecep (Review Akhir)', roleTag: 'Tahap 4/4 · Siap Disetujui',
          banner: 'Tahap 4/4 · Konten edukasi siap diperiksa',
          say: 'Konten edukasi siap dicek!',
          system: 'Kamu adalah asisten ringkas untuk Cecep. Beri 1 baris penilaian apakah konten terasa natural & bermanfaat (bukan jualan), plus 2 saran cek cepat sebelum tayang. Maksimal 65 kata.',
          buildPrompt: (topic, prev) => `Topik: "${topic}"\n\nCaption Ainun:\n${prev.caption}\n\nBerikan review singkat untuk pemilik.`
        }
      ]
    },
    cerita: {
      name: 'Cerita & Hiburan',
      hint: 'Storytelling santai agar audiens tidak bosan',
      steps: [
        {
          id: 'riset', label: '1. Ide', owner: 'ANL',
          sender: 'Rina (Ide Cerita)', roleTag: 'Tahap 1/4 · Ide Cerita',
          banner: 'Tahap 1/4 · Rina menggali momen relatable...',
          say: 'Mencari ide cerita yang dekat dengan pembaca...',
          system: 'Kamu adalah Rina, staf Riset Konten Kreatif. Berikan 1 premis cerita ringan/relatable/menginspirasi dari topik ini, emosi utama yang ingin disentuh, dan 1 pesan moral sederhana. Maksimal 100 kata.',
          buildPrompt: (topic) => `Gali ide cerita atau konten hiburan santai dari topik:\n"${topic}"`
        },
        {
          id: 'naskah', label: '2. Cerita', owner: 'TLS',
          sender: 'Siti (Penulis Cerita)', roleTag: 'Tahap 2/4 · Cerita',
          banner: 'Tahap 2/4 · Siti menulis alur storytelling...',
          say: 'Merangkai cerita yang enak dibaca...',
          system: 'Kamu adalah Siti, penulis storytelling. Tulis cerita mini 3 paragraf pendek (Pembuka menarik, Kejadian/konflik kecil yang relate, Penutup hangat atau lucu) dalam bahasa Indonesia natural. Tanpa jualan. Maksimal 130 kata.',
          buildPrompt: (topic, prev) => `Topik: "${topic}"\n\nPremis dari Rina:\n${prev.riset}\n\nTulis cerita mini yang menghibur dan enak dibaca.`
        },
        {
          id: 'caption', label: '3. Caption', owner: 'SOS',
          sender: 'Ainun (Media Sosial)', roleTag: 'Tahap 3/4 · Caption',
          banner: 'Tahap 3/4 · Ainun memoles caption cerita...',
          say: 'Menyiapkan caption bercerita...',
          system: 'Kamu adalah Ainun, staf Media Sosial. Poles cerita menjadi caption FB/IG yang mengalir santai, tutup dengan pertanyaan ringan ke pembaca agar mau berbagi pengalaman, plus 5 hashtag relevan. Maksimal 130 kata.',
          buildPrompt: (topic, prev) => `Topik: "${topic}"\n\nCerita dari Siti:\n${prev.naskah}\n\nPoles menjadi caption media sosial yang hangat.`
        },
        {
          id: 'review', label: '4. Review', owner: 'CEC',
          sender: 'Cecep (Review Akhir)', roleTag: 'Tahap 4/4 · Siap Disetujui',
          banner: 'Tahap 4/4 · Konten cerita siap diperiksa',
          say: 'Cerita siap dicek dan disetujui!',
          system: 'Kamu adalah asisten ringkas untuk Cecep. Nilai apakah ceritanya menarik dan mengalir (1 baris), lalu beri 2 ide visual/gambar sederhana yang cocok mendampingi postingan ini. Maksimal 65 kata.',
          buildPrompt: (topic, prev) => `Topik: "${topic}"\n\nCaption cerita Ainun:\n${prev.caption}\n\nBerikan review singkat & saran visual.`
        }
      ]
    },
    produk: {
      name: 'Pengembangan Produk',
      hint: 'Riset ide produk baru → kerangka → draf isi',
      steps: [
        {
          id: 'riset', label: '1. Riset', owner: 'ANL',
          sender: 'Rina (Riset Produk)', roleTag: 'Tahap 1/4 · Riset Produk',
          banner: 'Tahap 1/4 · Rina meriset peluang produk...',
          say: 'Menganalisis kebutuhan calon pengguna...',
          system: 'Kamu adalah Rina, staf Riset Produk Digital. Jelaskan singkat: (1) siapa target pengguna utama, (2) masalah spesifik yang diselesaikan, (3) 1 pembeda agar produk ini unik. Maksimal 110 kata.',
          buildPrompt: (topic) => `Riset peluang pengembangan produk/ide konten berikut:\n"${topic}"`
        },
        {
          id: 'naskah', label: '2. Kerangka', owner: 'TLS',
          sender: 'Siti (Perancang Struktur)', roleTag: 'Tahap 2/4 · Kerangka',
          banner: 'Tahap 2/4 · Siti menyusun outline/kerangka...',
          say: 'Menyusun struktur bab & isi...',
          system: 'Kamu adalah Siti, perancang produk digital. Susun judul kerja + 5 poin kerangka/bab utama beserta tujuan tiap bagian secara ringkas. Maksimal 120 kata.',
          buildPrompt: (topic, prev) => `Ide Produk: "${topic}"\n\nHasil Riset Rina:\n${prev.riset}\n\nBuatkan kerangka produk/materi yang terstruktur.`
        },
        {
          id: 'caption', label: '3. Draf Awal', owner: 'TLS',
          sender: 'Siti (Penulis Draf)', roleTag: 'Tahap 3/4 · Draf Isi',
          banner: 'Tahap 3/4 · Siti menulis draf bagian pembuka...',
          say: 'Menulis draf awal bagian pertama...',
          system: 'Kamu adalah Siti, penulis. Tulis draf pembuka atau contoh isi Bagian 1 dari kerangka di bawah dengan bahasa jelas, rapi, dan siap dikembangkan di Google Docs. Maksimal 130 kata.',
          buildPrompt: (topic, prev) => `Ide Produk: "${topic}"\n\nKerangka:\n${prev.naskah}\n\nTulis draf awal Bagian 1 yang siap dikembangkan.`
        },
        {
          id: 'review', label: '4. Evaluasi', owner: 'CEC',
          sender: 'Cecep (Evaluasi Produk)', roleTag: 'Tahap 4/4 · Siap Dikembangkan',
          banner: 'Tahap 4/4 · Draf produk siap ditinjau',
          say: 'Kerangka & draf awal siap ditinjau!',
          system: 'Kamu adalah asisten ringkas untuk Cecep. Beri 1 baris penilaian potensi ide ini dan 2 langkah konkret berikutnya untuk menyelesaikannya. Maksimal 65 kata.',
          buildPrompt: (topic, prev) => `Ide Produk: "${topic}"\n\nKerangka:\n${prev.naskah}\n\nDraf Awal:\n${prev.caption}\n\nBerikan evaluasi singkat dan langkah berikutnya.`
        }
      ]
    },
    promosi: {
      name: 'Promosi / Jualan',
      hint: 'Riset audiens → naskah → caption → review',
      steps: [
        {
          id: 'riset', label: '1. Riset', owner: 'ANL',
          sender: 'Rina (Riset & Informasi)', roleTag: 'Tahap 1/4 · Riset',
          banner: 'Tahap 1/4 · Rina meriset & mencari sudut pandang...',
          say: 'Sedang meriset topik dan audiens...',
          system: 'Kamu adalah Rina, staf Riset & Informasi di kantor AI Agent Cecep. Buat riset singkat dan tajam dalam bahasa Indonesia: (1) Target audiens utama, (2) Masalah/kebutuhan audiens, (3) 3 poin angle promosi yang kuat. Maksimal 110 kata.',
          buildPrompt: (topic) => `Riset topik berikut untuk bahan promosi produk digital:\n"${topic}"`
        },
        {
          id: 'naskah', label: '2. Naskah', owner: 'TLS',
          sender: 'Siti (Penulis & Naskah)', roleTag: 'Tahap 2/4 · Naskah',
          banner: 'Tahap 2/4 · Siti menyusun draf naskah...',
          say: 'Menulis draf dari hasil riset Rina...',
          system: 'Kamu adalah Siti, staf Penulis di kantor AI Agent Cecep. Olah hasil riset menjadi draf konten siap pakai dalam bahasa Indonesia: Judul Menarik, Hook 1 kalimat, 3 poin isi ringkas, dan CTA jelas. Maksimal 120 kata.',
          buildPrompt: (topic, prev) => `Topik utama: "${topic}"\n\nHasil Riset dari Rina:\n${prev.riset}\n\nSusun draf naskah terbaik berdasarkan riset tersebut.`
        },
        {
          id: 'caption', label: '3. Caption', owner: 'SOS',
          sender: 'Ainun (Media Sosial)', roleTag: 'Tahap 3/4 · Caption',
          banner: 'Tahap 3/4 · Ainun membuat caption & hashtag...',
          say: 'Menyiapkan caption siap posting...',
          system: 'Kamu adalah Ainun, staf Media Sosial di kantor AI Agent Cecep. Ubah draf naskah menjadi 1 caption Facebook/Instagram yang natural, persuasif, mudah dibaca, dan akhiri dengan 5 hashtag relevan. Maksimal 120 kata. Tanpa pembuka basa-basi.',
          buildPrompt: (topic, prev) => `Topik: "${topic}"\n\nDraf Naskah dari Siti:\n${prev.naskah}\n\nBuatkan caption media sosial siap posting beserta 5 hashtag relevan.`
        },
        {
          id: 'review', label: '4. Review', owner: 'CEC',
          sender: 'Cecep (Review Akhir)', roleTag: 'Tahap 4/4 · Siap Disetujui',
          banner: 'Tahap 4/4 · Selesai — menunggu persetujuan Anda',
          say: 'Hasil alur 4 tahap siap diperiksa!',
          system: 'Kamu adalah asisten ringkas untuk Manager Utama Cecep. Evaluasi caption Ainun secara singkat: beri 1 baris skor kesiapan (mis. Siap Posting / Perlu Revisi Ringan) dan 2 saran cek cepat sebelum dipublikasikan. Maksimal 65 kata.',
          buildPrompt: (topic, prev) => `Topik: "${topic}"\n\nCaption final Ainun:\n${prev.caption}\n\nBerikan review akhir singkat untuk pemilik.`
        }
      ]
    }
  };

  let chainRunning = false;
  let chainCancelRequested = false;

  function getSelectedPresetKey() {
    const sel = document.getElementById('autoChainPreset');
    const key = sel ? sel.value : 'edukasi';
    return CHAIN_PRESETS[key] ? key : 'edukasi';
  }

  function renderPresetLabels() {
    const preset = CHAIN_PRESETS[getSelectedPresetKey()];
    const pills = document.querySelectorAll('#autoChainSteps [data-chain-step]');
    pills.forEach((el) => {
      const idx = Number(el.getAttribute('data-chain-step'));
      el.classList.remove('is-active', 'is-done', 'is-error');
      if (preset.steps[idx]) el.textContent = preset.steps[idx].label;
    });
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function findAgentObj(code) {
    if (typeof agents === 'object' && Array.isArray(agents)) {
      return agents.find((a) => a.code === code) || null;
    }
    if (typeof STAFF_MAP === 'object' && STAFF_MAP && STAFF_MAP[code]) {
      return STAFF_MAP[code];
    }
    return null;
  }

  function copyPlainText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function updateChainUI(activeIndex, doneSet, state) {
    const startBtn = document.getElementById('startAutoChainBtn');
    const stopBtn = document.getElementById('stopAutoChainBtn');
    const presetSel = document.getElementById('autoChainPreset');
    if (startBtn) {
      startBtn.disabled = state === 'running';
      startBtn.textContent = state === 'running' ? 'Berjalan...' : 'Jalankan';
    }
    if (presetSel) presetSel.disabled = state === 'running';
    if (stopBtn) stopBtn.classList.toggle('hidden', state !== 'running');

    document.querySelectorAll('#autoChainSteps [data-chain-step]').forEach((el) => {
      const idx = Number(el.getAttribute('data-chain-step'));
      el.classList.remove('is-active', 'is-done', 'is-error');
      if (state === 'error' && idx === activeIndex) el.classList.add('is-error');
      else if (doneSet.has(idx)) el.classList.add('is-done');
      else if (idx === activeIndex && state === 'running') el.classList.add('is-active');
    });
  }

  function notify3D(step) {
    try {
      if (typeof setWorkflowStep === 'function') setWorkflowStep(step.banner);
      const ag = findAgentObj(step.owner);
      if (ag && typeof sayIn3D === 'function') sayIn3D(ag, step.say, 3600);
      if (typeof sendAgentReportToCecep === 'function' && step.owner !== 'CEC') {
        sendAgentReportToCecep(step.owner, step.roleTag);
      }
    } catch (e) {}
  }

  async function runAutoWorkflowChain(rawTopic) {
    if (chainRunning) return;
    const inputEl = document.getElementById('commandInput');
    const topic = (rawTopic || (inputEl ? inputEl.value : '')).trim();
    if (!topic) {
      if (typeof showToast === 'function') {
        showToast('Ketik topik dulu di kolom pesan, lalu klik Jalankan.');
      }
      if (inputEl) inputEl.focus();
      return;
    }

    if (typeof callConfiguredAI !== 'function') {
      if (typeof showToast === 'function') showToast('Mesin AI belum siap.');
      return;
    }

    const presetKey = getSelectedPresetKey();
    const preset = CHAIN_PRESETS[presetKey];
    const steps = preset.steps;
    const doneSet = new Set();
    const results = {};
    chainRunning = true;
    chainCancelRequested = false;

    if (typeof openChatDrawer === 'function') openChatDrawer();
    if (typeof appendChatBubble === 'function') {
      appendChatBubble({
        sender: `Alur: ${preset.name}`,
        roleTag: 'Pipeline 4 Tahap · 1 API Gemini',
        text: `Memulai mode "${preset.name}" untuk topik: "${topic}"\nTahap: ${steps.map((s) => s.label).join(' → ')}`,
        variant: 'user'
      });
    }

    let currentIdx = 0;
    try {
      for (let i = 0; i < steps.length; i++) {
        if (chainCancelRequested) throw new Error('Alur otomatis dihentikan oleh Anda.');
        currentIdx = i;
        const step = steps[i];
        updateChainUI(i, doneSet, 'running');
        notify3D(step);

        const prompt = step.buildPrompt(topic, results);
        const reply = await callConfiguredAI(prompt, step.system, step.owner, { skipHistory: true });
        if (chainCancelRequested) throw new Error('Alur otomatis dihentikan oleh Anda.');

        const cleanReply = String(reply || '').trim();
        results[step.id] = cleanReply;
        doneSet.add(i);

        let actionsHtml = '';
        if (i === steps.length - 1) {
          const fullPack = [
            `MODE: ${preset.name}`,
            `TOPIK: ${topic}`,
            ...steps.map((s) => `=== ${s.label.toUpperCase()} (${s.sender}) ===\n${results[s.id] || ''}`)
          ].join('\n\n');
          const encoded = encodeURIComponent(fullPack);
          actionsHtml = `<div class="mt-2 flex flex-wrap gap-1.5">
            <button type="button" data-copy-chain="${escapeHtml(encoded)}" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] cursor-pointer">Salin Semua Hasil</button>
          </div>`;
        }

        if (typeof appendChatBubble === 'function') {
          appendChatBubble({
            sender: step.sender,
            roleTag: step.roleTag,
            text: cleanReply || '(Respons kosong)',
            variant: 'ai',
            actionsHtml
          });
        }

        if (i < steps.length - 1) await sleep(CHAIN_DELAY_MS);
      }

      updateChainUI(-1, doneSet, 'done');
      if (typeof setWorkflowStep === 'function') {
        setWorkflowStep(`Selesai (${preset.name}) · Menunggu persetujuan`);
      }
      if (typeof showToast === 'function') {
        showToast(`Alur "${preset.name}" selesai! Hasil siap disalin.`);
      }
    } catch (err) {
      updateChainUI(currentIdx, doneSet, 'error');
      const msg = (err && err.message) ? err.message : 'Gagal menjalankan alur otomatis.';
      if (typeof appendChatBubble === 'function') {
        appendChatBubble({
          sender: 'Sistem Alur Otomatis',
          roleTag: 'Berhenti',
          text: msg,
          variant: 'system'
        });
      }
      if (typeof setWorkflowStep === 'function') setWorkflowStep('Standby · Alur dihentikan');
      if (typeof showToast === 'function') showToast(msg);
    } finally {
      chainRunning = false;
      chainCancelRequested = false;
    }
  }

  function bindAutoChainEvents() {
    const startBtn = document.getElementById('startAutoChainBtn');
    const stopBtn = document.getElementById('stopAutoChainBtn');
    const presetSel = document.getElementById('autoChainPreset');
    if (presetSel) {
      presetSel.addEventListener('change', renderPresetLabels);
      renderPresetLabels();
    }
    if (startBtn) startBtn.addEventListener('click', () => runAutoWorkflowChain());
    if (stopBtn) {
      stopBtn.addEventListener('click', () => {
        chainCancelRequested = true;
        if (typeof showToast === 'function') showToast('Menghentikan setelah tahap saat ini...');
      });
    }
    const list = document.getElementById('chatBubbleList');
    if (list) {
      list.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-copy-chain]');
        if (!btn) return;
        const text = decodeURIComponent(btn.getAttribute('data-copy-chain') || '');
        copyPlainText(text).then(() => {
          if (typeof showToast === 'function') showToast('Seluruh hasil 4 tahap berhasil disalin.');
        });
      });
    }
  }

  window.runAutoWorkflowChain = runAutoWorkflowChain;
  window.AUTO_CHAIN_PRESETS = CHAIN_PRESETS;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindAutoChainEvents);
  } else {
    bindAutoChainEvents();
  }
})();
