/* 4. Riwayat perintah & nomor unik */
    /* =========================================================================
       4. RIWAYAT PERINTAH & NOMOR UNIK PERINTAH
       ========================================================================= */
    const CMD_HISTORY_KEY = 'ai_agent_cecep_cmd_history_v1';
    let commandHistory = [];
    try { commandHistory = JSON.parse(localStorage.getItem(CMD_HISTORY_KEY) || '[]') || []; }
    catch (e) { commandHistory = []; }

    function saveCommandHistory() {
      try { localStorage.setItem(CMD_HISTORY_KEY, JSON.stringify(commandHistory.slice(0, 80))); } catch (e) {}
    }
    function generateCommandId() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      const seq = String(commandHistory.length + 1).padStart(3, '0');
      return `${y}${m}${d}-${seq}`;
    }
    function recordCommandHistory(entry) {
      const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/\./g, ':');
      commandHistory.unshift({ time, ...entry });
      saveCommandHistory();
      if (typeof activePanel !== 'undefined' && activePanel === 'projects' && typeof renderDrawer === 'function') renderDrawer();
    }
