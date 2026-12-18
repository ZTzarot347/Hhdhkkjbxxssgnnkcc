/* Pesan galat bila Three.js gagal dimuat */
    (function () {
      function showErr(msg) {
        var el = document.getElementById('webglError');
        if (el) { el.textContent = msg; el.style.display = 'flex'; }
      }
      window.addEventListener('DOMContentLoaded', function () {
        if (!window.THREE) showErr('Scene 3D gagal dimuat (Three.js tidak terunduh). Periksa koneksi internet lalu muat ulang halaman.');
      });
    })();
