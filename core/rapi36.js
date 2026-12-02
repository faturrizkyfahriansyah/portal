/* rapi36.js — Perapi tampilan paket 36 (2 Des 2026). Aditif; aman dimuat di halaman mana pun (dimuat oleh tampilan33.js).
   1) Kontrol polos (tombol/isian tanpa kelas) diberi gaya yang sama dengan portal lain.
   2) Tabel yang tidak bisa jadi kartu dibungkus supaya digeser di dalam kartunya (halaman tidak melebar).
   3) Animasi halus: isi halaman masuk berurutan, riak ketukan, "Memuat..." berdenyut, peralihan antarhalaman.
   4) Getar singkat saat mengetuk tombol (Android), bila gerakan tidak dikurangi.
   Dimatikan oleh "Kurangi gerakan" milik sistem atau pilihan Pengaturan → Animasi dan Getar (html[data-gerak=kurang]).
   Tidak mengubah data, tidak memanggil server. */
(function () {
  'use strict';
  if (window.Rapi36) return;
  var DOC = document;

  function kurangiGerak() {
    try {
      if (DOC.documentElement.getAttribute('data-gerak') === 'kurang') return true;
      if (localStorage.getItem('sppgGerak') === 'kurang') return true;
    } catch (e) { /* abaikan */ }
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }

  /* ---------- 1. kontrol polos ---------- */
  var KECUALI = '.shell-sidebar, .shell-topbar, .t33-bn, .t33-lembar, .t35-draf, [data-tanpa-rapi], #app, .pub-sidebar, header, footer';
  var UTAMA = /^\s*(\+|simpan|ajukan|kirim|tambah|buat|tampilkan|terapkan|setujui|masuk)\b/i;
  var TIPE_ISIAN = /^(text|number|date|time|tel|email|search|url|datetime-local|month|week)$/i;
  function kontrolPolos(akar) {
    var daftar = (akar || DOC).querySelectorAll('button:not([class]), select:not([class]), textarea:not([class]), input:not([class])');
    Array.prototype.forEach.call(daftar, function (el) {
      if (el.hasAttribute('data-rapi36') || el.closest(KECUALI)) return;
      var tag = el.tagName;
      if (tag === 'BUTTON') { el.classList.add('b36'); if (UTAMA.test(el.textContent || '') || el.type === 'submit') el.classList.add('b36-utama'); }
      else if (tag === 'INPUT') { if (!TIPE_ISIAN.test(el.type || 'text')) return; el.classList.add('f36'); }
      else el.classList.add('f36');
      el.setAttribute('data-rapi36', '1');
    });
  }

  /* ---------- 2. tabel ---------- */
  function dalamGulir(el) {
    for (var p = el.parentElement; p && p !== DOC.body; p = p.parentElement) {
      var o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return true;
    }
    return false;
  }
  function bungkusTabel(akar) {
    Array.prototype.forEach.call((akar || DOC).querySelectorAll('table:not(.t33-kartu)'), function (t) {
      if (t.hasAttribute('data-rapi36') || t.closest('.tabel-gulir36, .tanpa-kartu, [data-tanpa-rapi]') || !t.parentNode) return;
      if (dalamGulir(t)) { t.setAttribute('data-rapi36', '1'); return; }
      if (t.getBoundingClientRect().width <= (t.parentElement.clientWidth || 0) + 1 && t.scrollWidth <= (t.parentElement.clientWidth || 0) + 1) return; // muat: tidak perlu dibungkus
      var w = DOC.createElement('div'); w.className = 'tabel-gulir36'; t.parentNode.insertBefore(w, t); w.appendChild(t); t.setAttribute('data-rapi36', '1');
      var cek = function () { w.classList.toggle('ada-lebih36', w.scrollWidth > w.clientWidth + 2 && w.scrollLeft + w.clientWidth < w.scrollWidth - 4); };
      w.addEventListener('scroll', cek, { passive: true }); cek();
    });
  }

  /* ---------- 3. animasi ---------- */
  function masukBerurutan() {
    if (kurangiGerak()) return;
    var isi = DOC.querySelector('.shell-content, main.shell-main, main'); if (!isi || DOC.querySelector('.admin-panel')) return; // portal Admin sudah punya animasi panelnya
    Array.prototype.slice.call(isi.children, 0, 10).forEach(function (c) {
      if (/^(SCRIPT|STYLE)$/.test(c.tagName) || getComputedStyle(c).position === 'fixed') return;
      c.classList.add('a36-masuk');
    });
  }
  var MEMUAT = /^\s*memuat\b[^\n]{0,40}$/i;
  function tandaiMemuat(akar) {
    Array.prototype.forEach.call((akar || DOC).querySelectorAll('.empty-state, p, td, li'), function (el) {
      if (el.children.length || el.hasAttribute('data-memuat36')) { if (el.classList.contains('memuat36') && !MEMUAT.test(el.textContent || '')) el.classList.remove('memuat36'); return; }
      if (MEMUAT.test(el.textContent || '')) { el.classList.add('memuat36'); el.setAttribute('data-memuat36', '1'); }
    });
  }
  var TARGET_RIAK = '.btn-mini, .b36, .t33-ubin, .t33-bn-item, .kat, .chip, .chip-tab, .settings-menu-item, .shell-nav-link, .ss35-aksi, .mha-tab-btn, .t35-tabgrup-btn';
  function riak(e) {
    if (kurangiGerak() || e.button > 0) return;
    var t = e.target && e.target.closest ? e.target.closest(TARGET_RIAK) : null; if (!t || t.disabled) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    var r = t.getBoundingClientRect(); if (r.width < 24 || r.height < 24 || r.width > 520) return;     // elemen besar (kartu penuh) tidak diberi riak
    if (getComputedStyle(t).position === 'static') t.classList.add('r36-wadah'); else if (getComputedStyle(t).overflow === 'visible') t.classList.add('r36-wadah');
    var d = Math.max(r.width, r.height) * 1.6, s = DOC.createElement('span'); s.className = 'r36'; s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px;';
    t.appendChild(s); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 520);
  }
  function getar(e) {
    if (kurangiGerak() || !navigator.vibrate) return;
    var t = e.target && e.target.closest ? e.target.closest('button, .btn-mini, .t33-ubin, .t33-bn-item, .kat, .chip, .b36') : null;
    if (!t || t.disabled || /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    try { navigator.vibrate(6); } catch (x) { /* abaikan */ }
  }
  /* peralihan antarhalaman: memudar singkat sebelum pindah (hanya tautan biasa ke halaman .html di situs ini) */
  function tautan(e) {
    if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || kurangiGerak()) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a || a.target || a.hasAttribute('download')) return;
    var h = a.getAttribute('href') || ''; if (!h || h.charAt(0) === '#' || /^(mailto:|tel:|javascript:|https?:|\/\/)/i.test(h) || !/\.html(\?|#|$)/i.test(h)) return;
    if (/#/.test(h) && h.split('#')[0] === location.pathname.split('/').pop()) return;
    e.preventDefault(); DOC.body.classList.add('a36-keluar');
    setTimeout(function () { location.href = a.href; }, 110);
    setTimeout(function () { DOC.body.classList.remove('a36-keluar'); }, 1800);   // jaring pengaman bila perpindahan dibatalkan
  }
  window.addEventListener('pageshow', function () { DOC.body && DOC.body.classList.remove('a36-keluar'); });

  /* ---------- 5. teks minimum 12 px di HP (keterbacaan) ---------- */
  function teksMin() {
    var hp = false; try { hp = window.innerWidth <= 768 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (e) { /* abaikan */ }
    if (!hp || !DOC.body) return;
    var w = DOC.createTreeWalker(DOC.body, NodeFilter.SHOW_TEXT, null), n, sudah = new Set();
    while ((n = w.nextNode())) {
      var el = n.parentElement; if (!el || sudah.has(el) || el.classList.contains('t12-36') || !/\S{2}/.test(n.nodeValue)) continue;
      sudah.add(el); if (/^(SCRIPT|STYLE|NOSCRIPT|OPTION)$/.test(el.tagName)) continue;
      var f = parseFloat(getComputedStyle(el).fontSize); if (f && f < 12) el.classList.add('t12-36');
    }
  }

  /* ---------- jalankan ---------- */
  var jam = null;
  function jadwalkan() { if (jam) return; jam = setTimeout(function () { jam = null; try { kontrolPolos(); bungkusTabel(); tandaiMemuat(); teksMin(); } catch (e) { /* abaikan */ } }, 160); }
  function mulai() {
    try { kontrolPolos(); bungkusTabel(); tandaiMemuat(); masukBerurutan(); teksMin(); } catch (e) { /* abaikan */ }
    try { new MutationObserver(jadwalkan).observe(DOC.body, { childList: true, subtree: true, characterData: true }); } catch (e) { /* abaikan */ }
    window.addEventListener('resize', jadwalkan);
    DOC.addEventListener('pointerdown', function (e) { try { riak(e); getar(e); } catch (x) { /* abaikan */ } }, { passive: true });
    DOC.addEventListener('click', function (e) { try { tautan(e); } catch (x) { /* abaikan */ } });
  }
  if (DOC.readyState === 'loading') DOC.addEventListener('DOMContentLoaded', mulai); else mulai();
  window.Rapi36 = { kontrolPolos: kontrolPolos, bungkusTabel: bungkusTabel, kurangiGerak: kurangiGerak };
})();
