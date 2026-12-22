/* Penjaga jaringan (saklar OFF) – dimuat paling awal */
  /* Penjaga jaringan v2: saat saklar utama OFF, semua koneksi keluar ditolak & bebas memory leak */
  (function () {
    var off = false, xhrs = new Set(), sockets = new Set(), ctrls = new Set();
    var local = function (u) { return /^(blob:|data:|about:|#)/i.test(String(u || '')); };
    var err = function () { return new DOMException('Jaringan diputus (saklar OFF).', 'AbortError'); };
    window.setNetOff = function (v) {
      off = !!v;
      if (!off) return;
      ctrls.forEach(function (c) { try { c.abort(); } catch (_) {} }); ctrls.clear();
      xhrs.forEach(function (x) { try { x.abort(); } catch (_) {} }); xhrs.clear();
      sockets.forEach(function (s) { try { s.close(); } catch (_) {} }); sockets.clear();
    };
    var f = window.fetch;
    window.fetch = function (input, init) {
      var url = (input && input.url) || input;
      if (local(url)) return f.call(window, input, init);
      if (off) return Promise.reject(err());
      var c = new AbortController(), s = (init && init.signal) || (input && input.signal);
      if (s) { if (s.aborted) c.abort(); else s.addEventListener('abort', function () { c.abort(); }, { once: true }); }
      ctrls.add(c);
      var req = f.call(window, input, Object.assign({}, init, { signal: c.signal }));
      return req.then(
        function (res) { ctrls.delete(c); return res; },
        function (ex) { ctrls.delete(c); throw ex; }
      );
    };
    var open = XMLHttpRequest.prototype.open, send = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u) { this._u = u; return open.apply(this, arguments); };
    XMLHttpRequest.prototype.send = function () {
      var x = this;
      if (!local(x._u)) {
        if (off) { setTimeout(function () { x.dispatchEvent(new ProgressEvent('error')); x.dispatchEvent(new ProgressEvent('loadend')); }, 0); return; }
        xhrs.add(x); x.addEventListener('loadend', function () { xhrs.delete(x); }, { once: true });
      }
      return send.apply(x, arguments);
    };
    if (navigator.sendBeacon) {
      var b = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = function (u, d) { return off ? false : b(u, d); };
    }
    var W = window.WebSocket;
    if (W) {
      window.WebSocket = function (u, p) {
        if (off) throw err();
        var s = p === undefined ? new W(u) : new W(u, p);
        sockets.add(s); s.addEventListener('close', function () { sockets.delete(s); }, { once: true });
        return s;
      };
      window.WebSocket.prototype = W.prototype;
      ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'].forEach(function (k) { window.WebSocket[k] = W[k]; });
    }
    var wo = window.open;
    window.open = function (u) { return off && !local(u) ? null : wo.apply(window, arguments); };
    ['click', 'auxclick'].forEach(function (type) {
      document.addEventListener(type, function (e) {
        var a = off && e.target.closest && e.target.closest('a[href]');
        if (a && /^https?:/i.test(a.href) && !a.hasAttribute('download')) {
          e.preventDefault(); e.stopImmediatePropagation();
          if (typeof showToast === 'function') showToast('Jaringan OFF. Tautan tidak dibuka.');
        }
      }, true);
    });
  })();
