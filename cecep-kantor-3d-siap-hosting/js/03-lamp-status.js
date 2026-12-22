/* 0. Lampu status hijau/merah & pintasan lipat */
    /* =========================================================================
       0. INDIKATOR LAMPU HIJAU / MERAH 2 TINGKAT & PINTASAN LIPAT
       ========================================================================= */
    let lampState = 'green';
    let brightLampTimer = null;

    function setLampState(newState) {
      lampState = newState;
      const green = document.getElementById('lampGreen');
      const red = document.getElementById('lampRed');
      const dockBadge = document.getElementById('cmdDockBadge');
      if (dockBadge) {
        if (newState === 'red_bright') {
          dockBadge.className = 'absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-rose-500 lamp-bright-blink pointer-events-none';
        } else if (newState === 'red_medium') {
          dockBadge.className = 'absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 pointer-events-none';
        } else {
          dockBadge.className = 'hidden';
        }
      }
      if (!green || !red) return;
      clearTimeout(brightLampTimer);

      if (newState === 'green') {
        green.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]';
        red.className = 'w-2.5 h-2.5 rounded-full bg-rose-950 border border-rose-800/60';
      } else if (newState === 'red_medium') {
        green.className = 'w-2.5 h-2.5 rounded-full bg-emerald-950 border border-emerald-800/60';
        red.className = 'w-2.5 h-2.5 rounded-full bg-rose-600/85 shadow-[0_0_5px_rgba(225,29,72,0.75)]';
      } else if (newState === 'red_bright') {
        green.className = 'w-2.5 h-2.5 rounded-full bg-emerald-950 border border-emerald-800/60';
        red.className = 'w-2.5 h-2.5 rounded-full bg-rose-500 lamp-bright-blink';
        brightLampTimer = setTimeout(() => {
          const drawerHidden = document.getElementById('chatBubbleDrawer').classList.contains('hidden');
          if (drawerHidden && bubbleCounter > 0) setLampState('red_medium');
        }, 4200);
      }
    }

    document.getElementById('toggleModeFoldBtn').addEventListener('click', () => {
      const area = document.getElementById('modeButtonsFoldArea');
      const lbl = document.getElementById('modeFoldLabel');
      const hidden = area.classList.toggle('hidden');
      lbl.textContent = hidden ? 'Mode ▼' : 'Mode ▲';
    });

    document.getElementById('toggleQuickActionsFoldBtn').addEventListener('click', (e) => {
      const body = document.getElementById('quickActionsFoldBody');
      const hidden = body.classList.toggle('hidden');
      e.target.textContent = hidden ? 'Buka ▼' : 'Lipat ▲';
    });

    document.getElementById('toggleCategoriesFoldBtn').addEventListener('click', (e) => {
      const body = document.getElementById('categoriesFoldBody');
      const hidden = body.classList.toggle('hidden');
      e.target.textContent = hidden ? 'Buka ▼' : 'Lipat ▲';
    });
