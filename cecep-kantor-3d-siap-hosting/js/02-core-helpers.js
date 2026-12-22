/* Helper umum: toast, escapeHtml, tumpukan panel atas */
    let manualStepIdx = 0;
    let activePanel = null;
    if (window.lucide) lucide.createIcons();

    function escapeHtml(str) {
      return String(str || '').replace(/[&<>"']/g, function (m) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
      });
    }

    function showToast(msg) {
      const box = document.getElementById('toastBox');
      if (!box) return;
      box.textContent = msg;
      box.classList.remove('hidden');
      clearTimeout(box._t);
      box._t = setTimeout(() => box.classList.add('hidden'), 3400);
    }

    /* Helper anti-tumpuk panel atas */
    function closeTopPanels(exceptId) {
      ['inlineBoardPopover', 'topWorkflowBanner', 'staffFocusCard'].forEach(id => {
        if (id === exceptId) return;
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
      });
    }

    function openTopPanel(id) {
      closeTopPanels(id);
      const el = document.getElementById(id);
      if (el) el.classList.remove('hidden');
    }

    (function setupTopPanelExclusivity() {
      const ids = ['inlineBoardPopover', 'topWorkflowBanner', 'staffFocusCard'];
      function enforce(keepId) {
        ids.forEach(id => {
          if (id === keepId) return;
          const el = document.getElementById(id);
          if (el && !el.classList.contains('hidden')) el.classList.add('hidden');
        });
      }
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        const obs = new MutationObserver(muts => {
          for (const m of muts) {
            if (m.type === 'attributes' && m.attributeName === 'class' && !el.classList.contains('hidden')) {
              requestAnimationFrame(() => enforce(id));
              break;
            }
          }
        });
        obs.observe(el, { attributes: true, attributeFilter: ['class'] });
      });
    })();
