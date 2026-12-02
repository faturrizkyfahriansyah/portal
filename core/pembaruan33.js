/* pembaruan33.js — Pemeriksa pembaruan tampilan (33a, 2 Des 2026).
   Membaca versi.json (tanpa cache) saat halaman dibuka, saat kembali dari latar belakang, dan tiap 15 menit.
   Tiga tingkat: "kecil" (diam-diam), "sedang" (spanduk "Pembaruan siap · Muat ulang"), "wajib" (layar "Perbarui sekarang").
   ATURAN KESELAMATAN: tidak pernah memuat ulang sendiri saat presensi berlangsung (kamera/scan/proses) atau saat ada isian yang belum disimpan.
   Kill switch: versi.json "killSwitch": true -> service worker dicopot dan cache dibuang sekali, halaman dimuat ulang.
   APK: bila UA memuat "SPPGApp/<kode>" dan versi.json "apkMinimal" lebih besar -> layar "Versi aplikasi terlalu lama". */
(function () {
  'use strict';
  if (window.__pembaruan33) return;
  var skrip = document.currentScript, dasar = '';
  try { dasar = new URL('../', skrip && skrip.src ? skrip.src : location.href).href; } catch (e) { dasar = ''; }
  var CFG = { url: dasar + 'versi.json', intervalMs: 15 * 60 * 1000, jedaKembaliMs: 30 * 60 * 1000, cekUlangWajibMs: 2000 };
  try { var o = window.SPPG_PEMBARUAN33 || {}; Object.keys(o).forEach(function (k) { CFG[k] = o[k]; }); } catch (e) { /* abaikan */ }

  var versiMuat = null, terakhir = null, kotor = false, tersembunyiSejak = 0, spanduk = null, wajib = null, menungguDiam = false, ditundaHingga = 0;
  var infoAPK = (function () { var m = /SPPGApp\/(\d+)/.exec(navigator.userAgent || ''); return m ? Number(m[1]) : null; })();

  // ---- isian belum disimpan: mengetik menandai kotor; POST berhasil / submit menghapus tanda ----
  function bolehDilacak(el) {
    if (!el || !el.matches) return false;
    if (!el.matches('textarea, input')) return false;
    if (el.matches('input[type=search],input[type=checkbox],input[type=radio],input[type=button],input[type=submit],input[type=file],input[type=range],input[type=date],input[type=month],input[data-abaikan-dirty]')) return false;
    if (el.closest('.t33-hub-cari, [data-abaikan-dirty]')) return false;
    var pet = (el.id || '') + ' ' + (el.placeholder || ''); if (/cari|search|filter/i.test(pet)) return false;
    return true;
  }
  document.addEventListener('input', function (e) { if (bolehDilacak(e.target)) kotor = true; }, true);
  document.addEventListener('submit', function () { kotor = false; }, true);
  try {
    var asli = window.fetch;
    if (typeof asli === 'function') window.fetch = function (u, opsi) {
      var p = asli.apply(this, arguments);
      try { if (opsi && String(opsi.method || '').toUpperCase() === 'POST' && p && p.then) p.then(function (r) { if (r && r.ok) kotor = false; }, function () { /* abaikan */ }); } catch (e) { /* abaikan */ }
      return p;
    };
  } catch (e) { /* abaikan */ }

  function presensiBerjalan() {
    try {
      if (window.__sppgSibuk === true || document.querySelector('[data-sibuk="1"]')) return true;
      var vs = document.querySelectorAll('video');
      for (var i = 0; i < vs.length; i++) { var s = vs[i].srcObject; if (s && s.getTracks && s.getTracks().some(function (t) { return t.readyState === 'live'; })) return true; }
    } catch (e) { /* abaikan */ }
    return false;
  }
  function boleh() { return !presensiBerjalan() && !kotor; }

  function banding(a, b) {          // 'YYYY.MM.DD-N' -> -1/0/1
    var pa = String(a || '').split(/[.\-]/).map(Number), pb = String(b || '').split(/[.\-]/).map(Number);
    for (var i = 0; i < Math.max(pa.length, pb.length); i++) { var x = pa[i] || 0, y = pb[i] || 0; if (x !== y) return x < y ? -1 : 1; }
    return 0;
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  function muatUlang() { try { if (window.Draf35) window.Draf35.tandaiMuatUlang(); } catch (e) { /* abaikan */ } try { location.reload(); } catch (e) { /* abaikan */ } }

  function tampilSpanduk(v) {
    if (spanduk || Date.now() < ditundaHingga) return;
    spanduk = el('div', 't33-spanduk', '<div class="t33-isi"><b>Pembaruan siap</b><small>' + esc(v.catatan || 'Ada perbaikan baru untuk aplikasi.') + '</small></div>');
    spanduk.setAttribute('role', 'status');
    var b = el('button', '', 'Muat ulang'); b.type = 'button'; b.setAttribute('data-aksi', 'muat-ulang');
    b.addEventListener('click', function () {
      if (!boleh()) { var k = spanduk.querySelector('small'); if (k) k.textContent = presensiBerjalan() ? 'Selesaikan presensi Anda dulu, lalu ketuk lagi.' : 'Ada isian yang belum disimpan. Simpan dulu, lalu ketuk lagi.'; return; }
      muatUlang();
    });
    var x = el('button', 't33-tutup', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Nanti saja'); x.setAttribute('data-aksi', 'tutup');
    x.addEventListener('click', function () { ditundaHingga = Date.now() + 60 * 60 * 1000; if (spanduk && spanduk.parentNode) spanduk.parentNode.removeChild(spanduk); spanduk = null; });
    spanduk.appendChild(b); spanduk.appendChild(x); document.body.appendChild(spanduk);
  }
  function tampilWajib(judul, isi, tombol, tindakan) {
    if (wajib) { var t = wajib.querySelector('[data-aksi="wajib"]'); if (t) t.disabled = !boleh(); return; }
    wajib = el('div', 't33-wajib', '<div><h2>' + esc(judul) + '</h2><p></p></div>'); wajib.setAttribute('role', 'alertdialog');
    wajib.querySelector('p').textContent = isi;
    var b = el('button', '', esc(tombol)); b.type = 'button'; b.setAttribute('data-aksi', 'wajib'); b.disabled = !boleh();
    b.addEventListener('click', function () { if (boleh() || tindakan.tanpaSyarat) tindakan.jalan(); });
    wajib.firstChild.appendChild(b); document.body.appendChild(wajib);
    var ulang = setInterval(function () {
      if (!wajib) { clearInterval(ulang); return; }
      b.disabled = tindakan.tanpaSyarat ? false : !boleh();
      wajib.querySelector('p').textContent = (!tindakan.tanpaSyarat && !boleh()) ? (presensiBerjalan() ? 'Selesaikan presensi Anda dulu. Tombol akan aktif sendiri.' : 'Simpan isian Anda dulu. Tombol akan aktif sendiri.') : isi;
    }, CFG.cekUlangWajibMs);
  }

  function bersihkanSW() {
    var tugas = [];
    try { if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) tugas.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); })); } catch (e) { /* abaikan */ }
    try { if (window.caches && caches.keys) tugas.push(caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })); } catch (e) { /* abaikan */ }
    return Promise.all(tugas).catch(function () { /* abaikan */ });
  }

  function proses(v) {
    terakhir = v;
    if (v.killSwitch === true) {
      var tanda = 'sppgKill33:' + (v.versi || '');
      var sudah = false; try { sudah = sessionStorage.getItem(tanda) === '1'; } catch (e) { /* abaikan */ }
      try { sessionStorage.setItem(tanda, '1'); } catch (e) { /* abaikan */ }
      // Selama kill switch menyala, service worker dicopot SETIAP kali halaman dibuka (common.js mendaftarkannya lagi saat dimuat). Muat ulang hanya sekali.
      bersihkanSW().then(function () { if (!sudah && boleh()) muatUlang(); });
      return;
    }
    if (infoAPK != null && v.apkMinimal != null && infoAPK < Number(v.apkMinimal)) {
      tampilWajib('Versi aplikasi terlalu lama', 'Unduh versi aplikasi terbaru agar semua fitur berjalan.', v.apkUrl ? 'Unduh versi baru' : 'Mengerti', { tanpaSyarat: true, jalan: function () { if (v.apkUrl) location.href = v.apkUrl; } });
      return;
    }
    if (versiMuat == null) { versiMuat = v.versi || ''; try { sessionStorage.setItem('sppgVersiMuat33', versiMuat); } catch (e) { /* abaikan */ } }
    var beda = (v.versi || '') !== versiMuat;
    var terlaluLama = v.versiMinimal && banding(versiMuat, v.versiMinimal) < 0;
    if (!beda && !terlaluLama) return;
    var tingkat = terlaluLama ? 'wajib' : String(v.tingkat || 'sedang').toLowerCase();
    if (tingkat === 'wajib') { tampilWajib('Perbarui sekarang', 'Ada pembaruan penting. Ketuk tombol di bawah untuk melanjutkan.', 'Perbarui sekarang', { jalan: muatUlang }); return; }
    if (tingkat === 'kecil') { menungguDiam = true; try { if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r) r.update(); }); } catch (e) { /* abaikan */ } return; }
    tampilSpanduk(v);
  }

  function periksa() {
    if (location.protocol === 'file:') return Promise.resolve(null);      // dibuka dari berkas lokal: tidak ada server versi
    return fetch(CFG.url + (CFG.url.indexOf('?') < 0 ? '?t=' : '&t=') + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('versi.json ' + r.status); return r.json(); })
      .then(function (v) { if (v && typeof v === 'object') proses(v); return v; })
      .catch(function () { return null; });         // offline / belum ada versi.json: diam saja
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') { tersembunyiSejak = Date.now(); return; }
    var lama = tersembunyiSejak ? Date.now() - tersembunyiSejak : 0; tersembunyiSejak = 0;
    periksa().then(function () { if (menungguDiam && lama >= CFG.jedaKembaliMs && boleh()) muatUlang(); });
  });
  setInterval(periksa, CFG.intervalMs);

  window.__pembaruan33 = true;
  window.Pembaruan33 = { periksa: periksa, boleh: boleh, versiMuat: function () { return versiMuat; }, terakhir: function () { return terakhir; }, apk: function () { return infoAPK; }, _tandaiKotor: function (x) { kotor = !!x; } };
  periksa();
})();
