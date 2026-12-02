/* SPPG JEUNGJING — draf35.js (35, 2 Des 2026): isian yang belum disimpan tidak hilang saat halaman dimuat ulang / tertutup tak sengaja.
   Cara kerja: kolom teks yang sedang diketik disalin (di perangkat ini saja, localStorage) -> saat halaman dibuka lagi dan kolomnya masih kosong,
   muncul tawaran "Pulihkan / Buang". Bila pemuatan ulang terjadi karena pembaruan aplikasi, isian dipulihkan otomatis.
   Tidak pernah menyimpan: kata sandi, PIN, OTP, token, NIK, nomor rekening/kartu, kolom pencarian, kolom bertanda data-tanpa-draf.
   Draf dibuang: setelah berhasil menyimpan (POST berhasil / form dikirim), saat Keluar, setelah 12 jam, atau lewat tombol Buang.
   Aman bila localStorage diblokir (semua akses dibungkus try/catch). Tidak mengubah isi halaman sampai pengguna menekan Pulihkan. */
(function () {
  'use strict';
  if (window.Draf35) return;
  var AWAL = 'sppgDraf35:', BATAS_JAM = 12, MAKS_KOLOM = 40, MAKS_PANJANG = 2000, FLAG = 'sppgMuatUlang35';
  var HALAMAN_ABAIKAN = /(^|\/)(login|masuk|ganti-password|index|portal|_uji)\.html$/i;
  var path = (location.pathname || '/'); if (HALAMAN_ABAIKAN.test(path)) return;
  var KUNCI = AWAL + path;
  var tahan = false, jam = null, bannerTampil = false;

  function baca() { try { var t = localStorage.getItem(KUNCI); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
  function tulis(o) { try { if (o && Object.keys(o.f).length) localStorage.setItem(KUNCI, JSON.stringify(o)); else localStorage.removeItem(KUNCI); } catch (e) { /* diblokir: abaikan */ } }
  function hapus() { try { localStorage.removeItem(KUNCI); } catch (e) { /* abaikan */ } }
  function hapusSemua() { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(AWAL) === 0) localStorage.removeItem(k); }); } catch (e) { /* abaikan */ } }

  function dilarang(el) {
    if (!el || !el.matches || !el.matches('input, textarea, select')) return true;
    if (el.matches('input[type=password],input[type=hidden],input[type=file],input[type=search],input[type=button],input[type=submit],input[type=checkbox],input[type=radio],input[type=range],input[data-tanpa-draf],[data-tanpa-draf]')) return true;
    if (el.closest('[data-tanpa-draf], .t33-hub-cari, .t33-lembar')) return true;
    var pet = (el.id || '') + ' ' + (el.name || '') + ' ' + (el.placeholder || '') + ' ' + (el.getAttribute('aria-label') || '');
    if (/pass|sandi|kata\s*sandi|\bpin\b|otp|token|nik|rekening|kartu|cvv|cari|search|filter/i.test(pet)) return true;
    if (el.readOnly || el.disabled) return true;
    return !(el.id || el.name);
  }
  function kunciKolom(el) { return (el.id ? '#' + el.id : '[name="' + el.name + '"]') + (el.form && el.form.id ? '@' + el.form.id : ''); }
  function cari(k) {
    try { var f = k.split('@'); var el = document.querySelector(f[0]); if (!el) return null; return el; } catch (e) { return null; }
  }

  function ambilSekarang() {
    var f = {}, n = 0;
    Array.prototype.forEach.call(document.querySelectorAll('input, textarea, select'), function (el) {
      if (n >= MAKS_KOLOM || dilarang(el)) return;
      var v = String(el.value == null ? '' : el.value); if (!v.trim() || v.length > MAKS_PANJANG) return;
      if (el.tagName === 'SELECT' && el.selectedIndex <= 0) return;                 // pilihan pertama = bawaan, bukan isian
      f[kunciKolom(el)] = v; n++;
    });
    return { w: Date.now(), f: f };
  }
  function simpanSekarang() {
    if (tahan) return;
    try { var s = ambilSekarang(), lama = baca(); if (!Object.keys(s.f).length && lama) return; tulis(s); } catch (e) { /* abaikan */ }
  }
  function jadwal() { if (jam) clearTimeout(jam); jam = setTimeout(function () { jam = null; simpanSekarang(); }, 700); }

  document.addEventListener('input', function (e) { if (!dilarang(e.target)) { tahan = false; jadwal(); } }, true);
  document.addEventListener('change', function (e) { if (!dilarang(e.target)) { tahan = false; jadwal(); } }, true);
  document.addEventListener('submit', function () { tahan = true; hapus(); }, true);
  document.addEventListener('visibilitychange', function () { if (document.hidden) simpanSekarang(); });
  window.addEventListener('pagehide', simpanSekarang);
  document.addEventListener('click', function (e) { var t = e.target && e.target.closest && e.target.closest('#btnLogoutShell, [data-keluar], .shell-nav-link--danger'); if (t) hapusSemua(); }, true);
  try {
    var asli = window.fetch;
    if (typeof asli === 'function') window.fetch = function (u, opsi) {
      var p = asli.apply(this, arguments);
      try { if (opsi && String(opsi.method || '').toUpperCase() === 'POST' && p && p.then) p.then(function (r) { if (r && r.ok) { tahan = true; hapus(); } }, function () { /* abaikan */ }); } catch (e) { /* abaikan */ }
      return p;
    };
  } catch (e) { /* abaikan */ }

  function terapkan(d) {
    var n = 0;
    Object.keys(d.f).forEach(function (k) {
      var el = cari(k); if (!el || dilarang(el)) return; if (String(el.value || '').trim()) return;
      try {
        el.value = d.f[k]; if (el.tagName === 'SELECT' && el.value !== d.f[k]) return;
        el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); n++;
      } catch (e) { /* abaikan */ }
    });
    return n;
  }
  function dapatDipulihkan(d) {
    if (!d || !d.f || !d.w || Date.now() - d.w > BATAS_JAM * 3600000) return 0;
    var n = 0; Object.keys(d.f).forEach(function (k) { var el = cari(k); if (el && !dilarang(el) && !String(el.value || '').trim()) n++; });
    return n;
  }
  function toast(teks) {
    var t = document.getElementById('errorToast'); if (t && typeof showSuccess === 'function') { try { showSuccess(teks); return; } catch (e) { /* lanjut */ } }
    var d = document.createElement('div'); d.setAttribute('role', 'status'); d.className = 't35-toast'; d.textContent = teks; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3500);
  }
  function tawarkan(d, n) {
    if (bannerTampil || document.getElementById('t35Draf')) return; bannerTampil = true;
    var b = document.createElement('div'); b.id = 't35Draf'; b.className = 't35-draf'; b.setAttribute('role', 'alert');
    var menit = Math.max(1, Math.round((Date.now() - d.w) / 60000)), umur = menit < 60 ? menit + ' menit' : Math.round(menit / 60) + ' jam';
    b.innerHTML = '<span><b>Ada isian yang belum disimpan</b> (' + n + ' kolom, ' + umur + ' lalu).</span><span class="t35-draf-aksi"><button type="button" class="btn-mini primary" data-a="pulih">Pulihkan</button><button type="button" class="btn-mini" data-a="buang">Buang</button></span>';
    b.addEventListener('click', function (e) {
      var a = e.target && e.target.getAttribute && e.target.getAttribute('data-a'); if (!a) return;
      if (a === 'pulih') { var m = terapkan(baca() || d); toast(m ? 'Isian dipulihkan (' + m + ' kolom).' : 'Tidak ada kolom yang bisa dipulihkan.'); }
      hapus(); tahan = false; b.remove(); bannerTampil = false;
    });
    document.body.appendChild(b);
  }
  function tinjau(otomatis) {
    var d = baca(); if (!d) return false;
    if (Date.now() - d.w > BATAS_JAM * 3600000) { hapus(); return false; }
    var n = dapatDipulihkan(d); if (!n) return false;
    if (otomatis) { var m = terapkan(d); hapus(); if (m) toast('Isian Anda dipulihkan setelah pembaruan (' + m + ' kolom).'); return true; }
    tawarkan(d, n); return true;
  }

  function mulai() {
    var otomatis = false; try { otomatis = sessionStorage.getItem(FLAG) === '1'; sessionStorage.removeItem(FLAG); } catch (e) { /* abaikan */ }
    // isi halaman sering dirender belakangan (setelah data dimuat): coba beberapa kali sampai ada kolom yang cocok
    var coba = [900, 2500, 5000], i = 0;
    (function ulang() { setTimeout(function () { if (tinjau(otomatis) || ++i >= coba.length) return; ulang(); }, coba[i]); })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();

  window.Draf35 = { simpanSekarang: simpanSekarang, tandaiMuatUlang: function () { try { simpanSekarang(); sessionStorage.setItem(FLAG, '1'); } catch (e) { /* abaikan */ } }, hapusSemua: hapusSemua, ada: function () { return !!baca(); }, _kunci: KUNCI };
})();
