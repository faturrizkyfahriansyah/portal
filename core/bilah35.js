/* SPPG JEUNGJING — bilah35.js (35, 2 Des 2026)
   1) Bilah bawah di HP untuk portal Relawan/Koordinator: Beranda · Presensi · Shift · Notifikasi · Menu. Hanya menambah elemen; sidebar & halaman tak diubah.
      Item yang terkunci untuk akun itu (shell-nav-link--terkunci) tidak ditampilkan. Bilah disembunyikan saat papan ketik terbuka dan saat cetak.
   2) Pesan galat teknis di halaman lama (mis. "Failed to fetch") diubah jadi kalimat biasa lewat Kamus33. Pesan yang sudah berbahasa biasa dibiarkan. */
(function () {
  'use strict';
  if (window.Bilah35) return;
  var HAL = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  /* ---------- 2. kamus untuk showError (berjalan di semua halaman yang memuat common.js) ---------- */
  var TEKNIS = /failed to fetch|networkerror|network request failed|load failed|timed out|timeout|aksi (api )?tidak dikenali|unknown_action|exceeded maximum execution time|service invoked too many times|typeerror|referenceerror|syntaxerror|is not defined|is not a function|cannot read prop|unexpected token|json\.parse|err_[a-z_]+/i;
  function bungkus() {
    try {
      if (typeof window.showError !== 'function' || window.showError.__k35) return;
      var asli = window.showError;
      var baru = function (m) { try { var t = String(m && m.message ? m.message : (m == null ? '' : m)); if (window.Kamus33 && TEKNIS.test(t)) m = window.Kamus33.pesan(t); } catch (e) { /* abaikan */ } return asli.call(this, m); };
      baru.__k35 = true; window.showError = baru;
    } catch (e) { /* abaikan */ }
  }
  bungkus();

  /* ---------- 1. bilah bawah ---------- */
  var IKON = {
    beranda: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10"/>',
    presensi: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path d="M9 12l2 2 4-4"/>',
    shift: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16"/><path d="M8 3v4"/><path d="M16 3v4"/>',
    notifikasi: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6"/><path d="M10 21h4"/>',
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>'
  };
  var ITEM = [
    { href: 'dashboard.html', label: 'Beranda', ik: 'beranda' },
    { href: 'absensi.html', label: 'Presensi', ik: 'presensi', kunci: true },
    { href: 'jadwal.html', label: 'Shift', ik: 'shift', kunci: true },
    { href: 'notifikasi.html', label: 'Notifikasi', ik: 'notifikasi', bel: true },
    { href: '@menu', label: 'Menu', ik: 'menu' }
  ];
  var bar = null, jam = null;
  function svg(k) { return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IKON[k] + '</svg>'; }
  function halamanRelawan() {
    var nav = document.querySelector('nav.shell-nav'); if (!nav) return false;
    if (nav.querySelector('button.admin-tab-btn[data-panel]')) return false;                   // Portal Pengelola punya bilah sendiri (admin-beranda33.js)
    if (!document.querySelector('.shell-topbar-burger')) return false;
    return !!nav.querySelector('a.shell-nav-link[href*="dashboard.html"]');
  }
  function terkunci(href) {
    var nav = document.querySelector('nav.shell-nav'); if (!nav) return false;
    var a = nav.querySelector('a.shell-nav-link[href="' + href + '"]'); return !!(a && (a.classList.contains('shell-nav-link--terkunci') || a.getAttribute('aria-disabled') === 'true'));
  }
  function bangun() {
    if (!halamanRelawan()) return;
    if (!bar) {
      bar = document.createElement('nav'); bar.className = 't33-bn t35-bn'; bar.setAttribute('aria-label', 'Menu utama HP');
      bar.addEventListener('click', function (e) {
        var b = e.target.closest('.t33-bn-item'); if (!b) return; var h = b.getAttribute('data-h');
        if (h === '@menu') { var bg = document.querySelector('.shell-topbar-burger'); if (bg) bg.click(); return; }
        if (h && h !== HAL) location.href = h;
      });
      document.body.appendChild(bar); document.body.classList.add('t33-ada-bn');
      document.addEventListener('focusin', function (e) { if (e.target && e.target.matches && e.target.matches('input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]), textarea, select')) bar.classList.add('t35-sembunyi'); });
      document.addEventListener('focusout', function () { setTimeout(function () { var a = document.activeElement; if (!a || !a.matches || !a.matches('input, textarea, select')) bar.classList.remove('t35-sembunyi'); }, 80); });
    }
    var tampil = ITEM.filter(function (x) { return !(x.kunci && terkunci(x.href)); });
    bar.innerHTML = tampil.map(function (x) {
      return '<button type="button" class="t33-bn-item' + (x.href === HAL ? ' aktif' : '') + '" data-h="' + x.href + '"' + (x.href === HAL ? ' aria-current="page"' : '') + '>' + svg(x.ik) + '<span>' + x.label + '</span>' + (x.bel ? '<i class="t33-titik" id="t35Titik"></i>' : '') + '</button>';
    }).join('');
    sinkronBel();
  }
  function sinkronBel() {
    var t = document.getElementById('t35Titik'), c = document.getElementById('topbarBellCount'); if (!t) return;
    var n = c && !c.classList.contains('is-hidden') ? String(c.textContent || '').trim() : '';
    if (n && n !== '0') { t.textContent = n; t.style.display = 'flex'; } else t.style.display = 'none';
  }
  function jadwalUlang() { if (jam) return; jam = setTimeout(function () { jam = null; try { bangun(); } catch (e) { /* abaikan */ } }, 250); }
  function mulai() {
    bangun();
    try {
      var nav = document.querySelector('nav.shell-nav'); if (nav) new MutationObserver(jadwalUlang).observe(nav, { attributes: true, attributeFilter: ['class', 'aria-disabled'], subtree: true, childList: true });
      var c = document.getElementById('topbarBellCount'); if (c) new MutationObserver(sinkronBel).observe(c, { attributes: true, childList: true, characterData: true, subtree: true });
    } catch (e) { /* abaikan */ }
    setTimeout(bungkus, 0); setTimeout(bangun, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mulai); else mulai();
  window.Bilah35 = { bangun: bangun, bungkus: bungkus, teknis: TEKNIS };
})();
