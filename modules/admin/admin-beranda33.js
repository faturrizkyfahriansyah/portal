/* admin-beranda33.js — Beranda sebagai pusat, 12 grup menu, bilah bawah HP, Pusat Bantuan, Tentang aplikasi (33, 2 Des 2026).
   ATURAN: tidak ada panel dan tidak ada tombol yang dihapus. Menu lama hanya DISEMBUNYIKAN (kelas menu-disembunyikan + penanda data-lama33)
   dan bisa ditampilkan lagi lewat "Tampilkan menu lama" di bawah menu. Semua tombol tetap tombol aslinya (pendengar klik lama tetap jalan):
   modul ini hanya memindahkan tombol ke grup baru dan memanggil click() padanya. */
(function () {
  'use strict';
  const nav = document.querySelector('nav.shell-nav');
  const beranda = document.getElementById('panelOverview');
  if (!nav || !beranda || window.Beranda33) return;

  const IK = {
    rumah: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10"/>',
    kalender: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    centang: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M8 14l2.5 2.5L16 11"/>',
    giliran: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
    uang: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9 9.5a2.5 2.5 0 0 1 2.5-2.5h1a2.5 2.5 0 0 1 0 5h-1a2.5 2.5 0 0 0 0 5h1a2.5 2.5 0 0 0 2.5-2.5"/>',
    orang: '<circle cx="9" cy="8" r="3.2"/><circle cx="17" cy="9" r="2.6"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M15.5 14.7c2.6.4 4.5 2.3 4.5 5.3"/>',
    gedung: '<path d="M4 21V7l8-4 8 4v14"/><path d="M9 21v-6h6v6"/><path d="M9 10h.01M15 10h.01M9 13h.01M15 13h.01"/>',
    dokumen: '<path d="M6 3h9l5 5v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M15 3v5h5"/><path d="M9 13h6M9 17h6"/>',
    kotak: '<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    lonceng: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    roda: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2L10 21h4l.6-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"/>',
    saya: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>',
    cari: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
  };
  const svg = function (k, u) { return '<svg viewBox="0 0 24 24" width="' + (u || 20) + '" height="' + (u || 20) + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + IK[k] + '</svg>'; };

  // Struktur tujuan (Cetak Biru 5.1). item = tombol yang tampil; lama = disembunyikan (bukan dihapus).
  const GRUP = [
    { k: 'beranda', judul: 'Beranda', ket: 'Ringkasan hari ini', ik: 'rumah', item: ['panelOverview'], lama: [] },
    { k: 'jadwal', judul: 'Jadwal', ket: 'Kalender, shift, dan penugasan', ik: 'kalender', item: ['panelKalenderOperasional', 'panelShift', 'panelLokasi'], lama: ['panelPeriode', 'panelKalender', 'panelJadwal'] },
    { k: 'kehadiran', judul: 'Kehadiran', ket: 'Papan hari ini, rekap, izin, koreksi', ik: 'centang', item: ['panelPapanKehadiran', 'panelHarian', 'panelRekapMingguan', 'panelMonitoringPresensi', 'panelPengajuanKetidakhadiranAdmin', 'panelJadwalIndividu', 'panelLaporan'], lama: ['panelDiagnosaAbsen'] },
    { k: 'giliran', judul: 'Libur Giliran', ket: 'Rencana, penetapan, riwayat', ik: 'giliran', item: ['panelPergiliran', 'panelPenetapanPergiliran'], lama: [] },
    { k: 'tarif', judul: 'Tarif & Insentif', ket: 'Tarif harian dan rekap biaya', ik: 'uang', item: ['panelMasterTarif', 'panelSipanduBiaya'], lama: [] },
    { k: 'orang', judul: 'Orang', ket: 'Relawan, staf, akun, hak akses', ik: 'orang', item: ['panelRelawan', 'panelAkun', 'panelKartuQr', 'panelDivisi', 'panelManajemenStaf', 'panelVerifikasiWa', 'panelManajemenHakAkses'], lama: ['panelRoleAkses', 'panelPengelolaSppg'], tetap: ['panelProfilRelawan'] },
    { k: 'pm', judul: 'Penerima Manfaat', ket: 'Instansi, PIC, menu, pagu, pendataan', ik: 'gedung', item: ['panelSipanduMaster', 'panelSipanduPm', 'panelSipanduMenu', 'panelSipanduPagu', 'panelHakAksesSipandu', 'panelPendataan3B', 'panelPemutakhiran'], lama: [] },
    { k: 'dokumen', judul: 'Dokumen', ket: 'Buat dan cari dokumen', ik: 'dokumen', item: ['panelSipendokGenerate', 'panelSipendokArsip', 'panelDokumen'], lama: [] },
    { k: 'stok', judul: 'Stok', ket: 'Persediaan, pengajuan, retur', ik: 'kotak', item: ['panelStok', 'panelPengajuanKebutuhanAdmin', 'panelReturBarangAdmin'], lama: [] },
    { k: 'informasi', judul: 'Informasi', ket: 'Notifikasi dan pengumuman', ik: 'lonceng', item: ['panelNotifikasiAdmin', 'panelInformasi', 'panelPengumuman'], lama: [] },
    { k: 'pengaturan', judul: 'Pengaturan', ket: 'Pengaturan, website, sambungan', ik: 'roda', item: ['panelPengaturan', 'panelWebsitePublik', 'panelSambungan', '@tentang'], lama: [] },
    { k: 'saya', judul: 'Saya', ket: 'Profil, kata sandi, bantuan', ik: 'saya', item: ['panelProfilSaya', 'panelBantuan', '@bantuan'], lama: [] }
  ];
  const KATA = {
    panelOverview: 'beranda dashboard ringkasan perhatian', panelPapanKehadiran: 'papan kehadiran hari ini absen hadir alfa belum absen',
    panelHarian: 'rekap harian absen', panelRekapMingguan: 'rekap mingguan minggu', panelMonitoringPresensi: 'monitoring pantau presensi',
    panelPengajuanKetidakhadiranAdmin: 'izin sakit cuti pengajuan ketidakhadiran', panelJadwalIndividu: 'koreksi cek absen perbaiki kehadiran shift malam periksa masalah',
    panelLaporan: 'laporan unduh excel', panelKalenderOperasional: 'kalender hari operasional libur tanggal', panelShift: 'jadwal shift penugasan buat jadwal',
    panelLokasi: 'lokasi titik absen', panelPergiliran: 'libur giliran kebutuhan pergiliran rencana', panelPenetapanPergiliran: 'penetapan libur giliran riwayat',
    panelMasterTarif: 'tarif harian upah bayaran', panelSipanduBiaya: 'rekap biaya insentif gaji', panelRelawan: 'relawan orang data pegawai',
    panelAkun: 'akun relawan password', panelKartuQr: 'kartu identitas qr id card', panelDivisi: 'divisi bagian', panelManajemenStaf: 'staf staff akun kepala pengawas',
    panelVerifikasiWa: 'lupa password whatsapp reset', panelManajemenHakAkses: 'hak akses role izin peran', panelSipanduMaster: 'instansi pic sekolah posyandu penerima manfaat',
    panelSipanduPm: 'pm penerima manfaat jumlah porsi', panelSipanduMenu: 'menu makanan harian', panelSipanduPagu: 'pagu perhitungan anggaran',
    panelHakAksesSipandu: 'operasional produksi', panelPendataan3B: 'pendataan bnba 3b posyandu', panelPemutakhiran: 'pemutakhiran data',
    panelSipendokGenerate: 'dokumen bast surat jalan buat generate', panelSipendokArsip: 'arsip dokumen cari', panelDokumen: 'dokumen umum',
    panelStok: 'stok persediaan gudang', panelPengajuanKebutuhanAdmin: 'pengajuan kebutuhan barang', panelReturBarangAdmin: 'retur barang',
    panelNotifikasiAdmin: 'notifikasi lonceng', panelInformasi: 'informasi', panelPengumuman: 'pengumuman', panelPengaturan: 'pengaturan',
    panelWebsitePublik: 'website publik situs', panelSambungan: 'sambungan sistem koneksi database', panelProfilSaya: 'profil saya ganti kata sandi password',
    panelBantuan: 'bantuan panduan', '@bantuan': 'pusat bantuan cara panduan tanya', '@tentang': 'tentang aplikasi versi'
  };
  const AKSI = { '@bantuan': { label: 'Pusat Bantuan', ik: 'cari' }, '@tentang': { label: 'Tentang aplikasi', ik: 'roda' } };

  const esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  const tombolPanel = function (p) { return nav.querySelector('button.admin-tab-btn[data-panel="' + p + '"]'); };
  const teksTombol = function (b) { const sp = b.querySelectorAll('span'); return ((sp[sp.length - 1] || b).textContent || '').replace(/\s+/g, ' ').trim(); };
  const terlihat = function (b) { return !!b && !b.classList.contains('menu-disembunyikan') && b.style.display !== 'none' && b.getAttribute('data-lama33') !== '1'; };

  // ---------- 1. Susun ulang sidebar ----------
  let tombolMenuLama = null, wadahLama = null;
  function susunMenu() {
    const dibuat = {};
    const awalLain = Array.prototype.slice.call(nav.children).filter(function (e) { return e.classList.contains('shell-nav-group-title') || e.classList.contains('shell-nav-group-desc'); });
    // Judul + keterangan lama dipertahankan di tempatnya hanya untuk grup "Aplikasi Terhubung" (tautan keluar). Sisanya diganti grup baru.
    const aplikasiTitle = awalLain.find(function (e) { return /Aplikasi Terhubung/i.test(e.textContent); });
    awalLain.forEach(function (e) { if (e !== aplikasiTitle && !(aplikasiTitle && e === aplikasiTitle.nextElementSibling)) e.parentNode.removeChild(e); });
    const patokan = aplikasiTitle || null;     // grup baru disisipkan SEBELUM "Aplikasi Terhubung" (atau di akhir nav bila tidak ada)
    const sisip = function (el) { if (patokan) nav.insertBefore(el, patokan); else nav.appendChild(el); };
    const dashBtn = tombolPanel('panelOverview');
    if (dashBtn) { const t = document.createElement('p'); t.className = 'shell-nav-group-title t33-grup'; t.setAttribute('data-k33', 'beranda'); t.style.display = 'none'; sisip(t); sisip(dashBtn); dashBtn.setAttribute('data-grup33', 'beranda'); }
    GRUP.forEach(function (g) {
      if (g.k === 'beranda') return;
      const t = document.createElement('p'); t.className = 'shell-nav-group-title t33-grup'; t.textContent = g.judul; t.setAttribute('data-k33', g.k); sisip(t);
      g.item.forEach(function (p) {
        if (p.charAt(0) === '@') {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'shell-nav-link'; b.setAttribute('data-aksi33', p); b.setAttribute('data-grup33', g.k);
          b.innerHTML = '<span class="icon">' + svg(AKSI[p].ik, 18) + '</span><span>' + esc(AKSI[p].label) + '</span>';
          b.addEventListener('click', function () { aksiKhusus(p); const x = document.getElementById('shellSidebarClose'); if (x && window.innerWidth < 1080) x.click(); });
          sisip(b); return;
        }
        const b = tombolPanel(p); if (!b) return; b.setAttribute('data-grup33', g.k); sisip(b); dibuat[p] = 1;
      });
    });
    // menu lama: disembunyikan, TIDAK dihapus
    wadahLama = document.createElement('div'); wadahLama.id = 't33MenuLama'; wadahLama.style.display = 'none';
    const tl = document.createElement('p'); tl.className = 'shell-nav-group-title'; tl.textContent = 'Menu lama'; wadahLama.appendChild(tl);
    GRUP.forEach(function (g) {
      g.lama.forEach(function (p) { const b = tombolPanel(p); if (!b) return; b.setAttribute('data-lama33', '1'); b.setAttribute('data-grup33', g.k); b.setAttribute('data-disp33', b.style.display || ''); b.classList.add('menu-disembunyikan'); wadahLama.appendChild(b); });
    });
    // tombol lain yang belum terpetakan TIDAK hilang: dipindah ke "Lainnya"
    const petakan = {}; GRUP.forEach(function (g) { g.item.concat(g.lama, g.tetap || []).forEach(function (p) { petakan[p] = 1; }); });
    const sisa = Array.prototype.slice.call(nav.querySelectorAll('button.admin-tab-btn[data-panel]')).filter(function (b) { return !petakan[b.getAttribute('data-panel')] && !b.hasAttribute('data-grup33'); });
    if (sisa.length) { const t = document.createElement('p'); t.className = 'shell-nav-group-title t33-grup'; t.textContent = 'Lainnya'; t.setAttribute('data-k33', 'lainnya'); sisip(t); sisa.forEach(function (b) { b.setAttribute('data-grup33', 'lainnya'); sisip(b); }); }
    tombolMenuLama = document.createElement('button'); tombolMenuLama.type = 'button'; tombolMenuLama.className = 't33-menu-lama-toggle'; tombolMenuLama.textContent = 'Tampilkan menu lama';
    tombolMenuLama.addEventListener('click', function () {
      const buka = wadahLama.style.display === 'none'; wadahLama.style.display = buka ? '' : 'none';
      Array.prototype.forEach.call(wadahLama.querySelectorAll('button[data-lama33]'), function (b) { b.classList.toggle('menu-disembunyikan', !buka); b.style.display = buka ? '' : (b.getAttribute('data-disp33') || ''); });
      tombolMenuLama.textContent = buka ? 'Sembunyikan menu lama' : 'Tampilkan menu lama';
    });
    sisip(tombolMenuLama); sisip(wadahLama);
    segarkanGrup();
  }
  function segarkanGrup() {
    Array.prototype.forEach.call(nav.querySelectorAll('p.t33-grup[data-k33]'), function (t) {
      const k = t.getAttribute('data-k33'); if (k === 'beranda') return;
      const ada = Array.prototype.some.call(nav.querySelectorAll('[data-grup33="' + k + '"]'), function (b) { return b.getAttribute('data-lama33') !== '1' && !b.classList.contains('menu-disembunyikan') && b.style.display !== 'none'; });
      const mau = ada ? '' : 'none'; if (t.style.display !== mau) t.style.display = mau;
    });
  }

  // ---------- 2. Buka panel / aksi ----------
  function buka(p) { const b = tombolPanel(p); if (b) { b.click(); window.scrollTo && window.scrollTo(0, 0); return true; } return false; }
  function tutupLembar() { const l = document.getElementById('t33LembarLatar'); if (l && l.parentNode) l.parentNode.removeChild(l); }
  function lembar(judul, isiHtml, sesudah) {
    tutupLembar();
    const latar = document.createElement('div'); latar.className = 't33-lembar-latar'; latar.id = 't33LembarLatar';
    latar.innerHTML = '<div class="t33-lembar" role="dialog" aria-label="' + esc(judul) + '"><h3><span>' + esc(judul) + '</span><button type="button" aria-label="Tutup" data-tutup>×</button></h3><div id="t33LembarIsi">' + isiHtml + '</div></div>';
    latar.addEventListener('click', function (e) { if (e.target === latar || e.target.hasAttribute('data-tutup')) tutupLembar(); });
    document.body.appendChild(latar); if (sesudah) sesudah(latar.querySelector('#t33LembarIsi'));
    return latar;
  }
  function itemTerlihat(g) { return g.item.filter(function (p) { if (p.charAt(0) === '@') return true; const b = tombolPanel(p); return terlihat(b); }); }
  function labelItem(p) { return p.charAt(0) === '@' ? AKSI[p].label : teksTombol(tombolPanel(p) || document.createElement('b')); }
  function bukaGrup(k) {
    const g = GRUP.filter(function (x) { return x.k === k; })[0]; if (!g) return;
    const its = itemTerlihat(g);
    if (its.length === 1 && its[0].charAt(0) !== '@') { buka(its[0]); return; }
    lembar(g.judul, its.map(function (p) { return '<button type="button" class="t33-baris" data-buka="' + esc(p) + '">' + esc(labelItem(p)) + '</button>'; }).join('') || '<div class="t33-kosong"><b>Belum ada menu</b>Akun Anda belum punya akses ke bagian ini.</div>', function (isi) {
      isi.addEventListener('click', function (e) { const b = e.target.closest('[data-buka]'); if (!b) return; const p = b.getAttribute('data-buka'); tutupLembar(); if (p.charAt(0) === '@') aksiKhusus(p); else buka(p); });
    });
  }
  function aksiKhusus(p) { if (p === '@bantuan') bantuan(); else if (p === '@tentang') tentang(); }

  // ---------- 3. Beranda: pencarian + ubin ----------
  function bangunHub() {
    if (document.getElementById('t33Hub')) return;
    const h = document.createElement('section'); h.className = 't33-hub'; h.id = 't33Hub'; h.setAttribute('aria-label', 'Menu cepat');
    h.innerHTML = '<div class="t33-hub-cari">' + svg('cari', 18) + '<input type="search" id="t33Cari" placeholder="Cari menu: ketik tarif, libur, dokumen…" autocomplete="off" aria-label="Cari menu"></div>' +
      '<div class="t33-hasil" id="t33Hasil" style="display:none"></div><div class="t33-ubin-grid" id="t33Ubin"></div>' +
      '<p style="margin:10px 2px 0;font-size:12.5px;color:var(--color-text-muted,#6b7685)"><button type="button" class="t33-tap" data-aksi="bantuan" style="border:0;background:none;color:inherit;text-decoration:underline;padding:6px 2px;cursor:pointer">Pusat Bantuan</button> · <button type="button" class="t33-tap" data-aksi="tentang" style="border:0;background:none;color:inherit;text-decoration:underline;padding:6px 2px;cursor:pointer">Tentang aplikasi</button></p>';
    beranda.insertBefore(h, beranda.firstChild);
    h.querySelector('[data-aksi="bantuan"]').addEventListener('click', bantuan); h.querySelector('[data-aksi="tentang"]').addEventListener('click', tentang);
    const inp = h.querySelector('#t33Cari'), hasil = h.querySelector('#t33Hasil');
    inp.addEventListener('input', function () { tampilHasil(inp.value); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { const b = hasil.querySelector('button'); if (b) b.click(); } });
    hasil.addEventListener('click', function (e) { const b = e.target.closest('[data-buka]'); if (!b) return; const p = b.getAttribute('data-buka'); inp.value = ''; hasil.style.display = 'none'; if (p.charAt(0) === '@') aksiKhusus(p); else buka(p); });
    segarkanUbin();
  }
  function segarkanUbin() {
    const w = document.getElementById('t33Ubin'); if (!w) return;
    const tanda = GRUP.map(function (g) { return g.k + ':' + itemTerlihat(g).join(','); }).join('|'); if (w.getAttribute('data-tanda') === tanda) return; w.setAttribute('data-tanda', tanda);
    w.innerHTML = '';
    GRUP.forEach(function (g) {
      if (g.k === 'beranda') return;
      const n = itemTerlihat(g).length; if (!n) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 't33-ubin'; b.setAttribute('data-grup', g.k);
      b.innerHTML = '<span class="t33-ik">' + svg(g.ik, 20) + '</span><b>' + esc(g.judul) + '</b><small>' + esc(g.ket) + '</small>';
      b.addEventListener('click', function () { bukaGrup(g.k); }); w.appendChild(b);
    });
  }
  function semuaItemCari() {
    const o = [];
    GRUP.forEach(function (g) { itemTerlihat(g).forEach(function (p) { o.push({ p: p, label: labelItem(p), grup: g.judul, kata: (labelItem(p) + ' ' + g.judul + ' ' + (KATA[p] || '')).toLowerCase() }); }); });
    return o;
  }
  function cari(q) {
    const t = String(q || '').toLowerCase().split(/\s+/).filter(Boolean); if (!t.length) return [];
    return semuaItemCari().filter(function (x) { return t.every(function (w) { return x.kata.indexOf(w) !== -1; }); }).slice(0, 8);
  }
  function tampilHasil(q) {
    const hasil = document.getElementById('t33Hasil'); if (!hasil) return;
    if (!String(q || '').trim()) { hasil.style.display = 'none'; hasil.innerHTML = ''; return; }
    const r = cari(q);
    hasil.innerHTML = r.length ? r.map(function (x) { return '<button type="button" data-buka="' + esc(x.p) + '">' + esc(x.label) + '<small>' + esc(x.grup) + '</small></button>'; }).join('') : '<div class="t33-kosong"><b>Tidak ditemukan</b>Coba kata lain, mis. "jadwal", "tarif", atau "dokumen".</div>';
    hasil.style.display = '';
  }

  // ---------- 4. Bilah bawah HP ----------
  const BAWAH = [['panelOverview', 'Beranda', 'rumah'], ['panelPapanKehadiran', 'Kehadiran', 'centang'], ['panelShift', 'Jadwal', 'kalender'], ['panelNotifikasiAdmin', 'Informasi', 'lonceng'], ['@menu', 'Menu', 'menu']];
  let bar = null;
  function panelAktif() { const a = nav.querySelector('button.admin-tab-btn.active'); return a ? a.getAttribute('data-panel') : ''; }
  function grupDariPanel(p) { const b = tombolPanel(p); return b ? b.getAttribute('data-grup33') : ''; }
  function segarkanBar() {
    if (!bar) return;
    const aktif = panelAktif(), gAktif = grupDariPanel(aktif);
    const peta = { panelOverview: 'beranda', panelPapanKehadiran: 'kehadiran', panelShift: 'jadwal', panelNotifikasiAdmin: 'informasi' };
    Array.prototype.forEach.call(bar.querySelectorAll('.t33-bn-item'), function (b) {
      const p = b.getAttribute('data-p');
      if (p !== '@menu') { const t = tombolPanel(p); b.style.display = terlihat(t) ? '' : 'none'; }
      b.classList.toggle('aktif', p !== '@menu' && peta[p] === gAktif);
    });
  }
  function pasangBar() {
    if (bar) return;
    bar = document.createElement('nav'); bar.className = 't33-bn'; bar.setAttribute('aria-label', 'Menu utama HP');
    bar.innerHTML = BAWAH.map(function (x) { return '<button type="button" class="t33-bn-item" data-p="' + x[0] + '">' + svg(x[2], 22) + '<span>' + x[1] + '</span></button>'; }).join('');
    bar.addEventListener('click', function (e) {
      const b = e.target.closest('.t33-bn-item'); if (!b) return; const p = b.getAttribute('data-p');
      if (p === '@menu') { const burger = document.querySelector('.shell-topbar-burger'); if (burger) burger.click(); } else buka(p);
    });
    document.body.appendChild(bar); document.body.classList.add('t33-ada-bn'); segarkanBar();
  }
  function lepasBar() { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); bar = null; document.body.classList.remove('t33-ada-bn'); }
  function sinkronBar() {
    const dash = document.getElementById('dashboardWrap'); const tampil = !dash || !dash.classList.contains('is-hidden');
    if (tampil) pasangBar(); else lepasBar();
  }

  // ---------- 5. Pusat Bantuan ----------
  const BANTUAN = [
    ['Cara membuat jadwal', 'Buka <b>Jadwal → Jadwal & Penugasan</b>, lalu ikuti tiga pertanyaan di layar: siapa yang bertugas, kapan, dan jam berapa. Lihat dulu pratinjau bentrok sebelum menyimpan.'],
    ['Siapa yang belum absen hari ini?', 'Buka <b>Kehadiran → Papan Kehadiran</b>. Satu baris untuk satu orang. Ketuk kotak "Belum absen" untuk menyaring. Tanggal bisa diganti dengan panah.'],
    ['Kapan seseorang dihitung alfa?', 'Alfa baru dihitung setelah waktu presensi shift itu <b>berakhir</b>, bukan sejak tanggalnya tiba. Selama presensi masih dibuka, statusnya "Belum absen" atau "Belum waktunya".'],
    ['Memperbaiki kehadiran yang keliru', 'Di Papan Kehadiran ketuk nama orangnya, pilih status yang benar, tulis alasan (minimal 5 huruf), lihat pratinjau, lalu simpan. Koreksi terakhir bisa dibatalkan dari layar yang sama.'],
    ['Izin, sakit, dan cuti', 'Relawan mengajukan dari portalnya. Admin memutuskan di <b>Kehadiran → Pengajuan Ketidakhadiran</b>. Tanggal yang sudah tercatat izin/sakit/cuti tidak bisa di-scan lagi.'],
    ['Libur giliran', 'Susun rencana di <b>Libur Giliran → Kebutuhan & Pergiliran</b>, lalu tetapkan di <b>Penetapan Pergiliran</b>. Riwayat ada di layar yang sama.'],
    ['Tarif harian', 'Atur di <b>Tarif & Insentif → Master Tarif</b>. Rekap biaya dan insentif ada di menu yang sama grupnya.'],
    ['Instansi tidak muncul di dokumen', 'Status instansi dibaca dari <b>Penerima Manfaat → Manajemen Instansi & PIC</b>. Cek di <b>Pengaturan → Sambungan Sistem</b> apakah ada instansi yang statusnya berbeda.'],
    ['Aplikasi terasa lama atau tidak berubah', 'Tutup lalu buka lagi aplikasinya, atau buka <b>Tentang aplikasi</b> dan ketuk "Cek pembaruan". Bila ada spanduk "Pembaruan siap", ketuk Muat ulang.'],
    ['Lupa kata sandi', 'Relawan memakai "Lupa password" di halaman masuk. Admin dapat membantu dari <b>Orang → Lupa Password (WhatsApp)</b>.']
  ];
  function bantuan() {
    lembar('Pusat Bantuan', '<div class="t33-hub-cari" style="margin-bottom:8px">' + svg('cari', 18) + '<input type="search" id="t33BantuanCari" placeholder="Cari bantuan…" autocomplete="off"></div><div id="t33BantuanDaftar"></div>', function (isi) {
      const daftar = isi.querySelector('#t33BantuanDaftar'), inp = isi.querySelector('#t33BantuanCari');
      const gambar = function (q) {
        const t = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
        const r = BANTUAN.filter(function (x) { const s = (x[0] + ' ' + x[1].replace(/<[^>]+>/g, '')).toLowerCase(); return t.every(function (w) { return s.indexOf(w) !== -1; }); });
        daftar.innerHTML = r.length ? r.map(function (x) { return '<details><summary>' + esc(x[0]) + '</summary><p>' + x[1] + '</p></details>'; }).join('') : '<div class="t33-kosong"><b>Tidak ada yang cocok</b>Coba kata lain.</div>';
      };
      inp.addEventListener('input', function () { gambar(inp.value); }); gambar('');
    });
  }

  // ---------- 6. Tentang aplikasi ----------
  function tentang() {
    const P = window.Pembaruan33, v = P && P.terakhir ? P.terakhir() : null, apk = P && P.apk ? P.apk() : null;
    lembar('Tentang aplikasi', '<div id="t33Tentang"><p style="margin:4px 4px 10px;font-size:14px">Tiga versi membantu kami menelusuri laporan masalah.</p>' +
      '<div class="t33-baris"><span>Tampilan</span><small id="t33VTampilan">' + esc((P && P.versiMuat && P.versiMuat()) || (v && v.versi) || 'tidak diketahui') + '</small></div>' +
      '<div class="t33-baris"><span>Server</span><small id="t33VServer">memeriksa…</small></div>' +
      '<div class="t33-baris"><span>Aplikasi Android</span><small>' + (apk != null ? 'versi ' + apk : 'dibuka lewat peramban') + '</small></div>' +
      '<button type="button" class="t33-baris" id="t33CekBaru" style="justify-content:center;font-weight:700">Cek pembaruan</button><div id="t33CekHasil" style="font-size:13px;padding:6px 8px"></div></div>', function (isi) {
      try {
        const kirim = typeof apiPost === 'function' ? apiPost('versiBackend', {}, 20000) : Promise.reject(new Error('x'));
        kirim.then(function (r) { const d = r && r.data ? r.data : r; isi.querySelector('#t33VServer').textContent = (d && d.versi) || 'tidak diketahui'; }).catch(function () { isi.querySelector('#t33VServer').textContent = 'tidak terbaca'; });
      } catch (e) { isi.querySelector('#t33VServer').textContent = 'tidak terbaca'; }
      isi.querySelector('#t33CekBaru').addEventListener('click', function () {
        const h = isi.querySelector('#t33CekHasil'); h.textContent = 'Memeriksa…';
        (P && P.periksa ? P.periksa() : Promise.resolve(null)).then(function (x) {
          const muat = P && P.versiMuat && P.versiMuat();
          h.textContent = !x ? 'Tidak bisa memeriksa sekarang.' : (muat && x.versi !== muat ? 'Ada pembaruan. Ketuk "Muat ulang" pada spanduk yang muncul.' : 'Sudah versi terbaru.');
        });
      });
    });
  }

  // ---------- jalankan ----------
  try { susunMenu(); bangunHub(); } catch (e) { console.warn('Beranda33:', e && e.message); }
  const ob = new MutationObserver(function () { segarkanGrup(); segarkanBar(); segarkanUbin(); });
  ob.observe(nav, { attributes: true, subtree: true, attributeFilter: ['class', 'style'] });
  const dash = document.getElementById('dashboardWrap'); if (dash) new MutationObserver(sinkronBar).observe(dash, { attributes: true, attributeFilter: ['class'] });
  sinkronBar();
  window.addEventListener('resize', function () { /* CSS yang menampilkan/menyembunyikan bilah */ });
  window.Beranda33 = { GRUP: GRUP, buka: buka, bukaGrup: bukaGrup, cari: cari, susunMenu: susunMenu, segarkan: function () { segarkanGrup(); segarkanBar(); segarkanUbin(); }, bantuan: bantuan, tentang: tentang };
})();
