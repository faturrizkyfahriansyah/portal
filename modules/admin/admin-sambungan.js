// admin-sambungan.js — "Sambungan Sistem" + "Tentang aplikasi" (34b, 2 Des 2026). HANYA MEMBACA.
// Menjawab dengan bahasa sehari-hari: apakah Portal, SIPANDU, SIPENDOK, SIRAGA, dan 3B tersambung dan lengkap; apakah status instansi di SIPENDOK
// sama dengan SIPANDU (sumber tunggal); divisi mana yang aturan hari kehadirannya belum diisi. Backend: Fondasi34b.gs (getSambunganSistem).
(function () {
  const root = document.getElementById('smbRoot');
  if (!root) return;
  const VERSI_TAMPILAN = '2026-12-02d';
  const $ = function (id) { return document.getElementById(id); };
  const esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  const api = function (aksi, payload) { return apiPost(aksi, Object.assign({ token: ambilSesiAdmin().token }, payload || {})); };
  const tombol = document.querySelector('.admin-tab-btn[data-panel="panelSambungan"]');
  const LABEL = { OK: 'Tersambung', PERINGATAN: 'Perlu dicek', GAGAL: 'Bermasalah', BELUM: 'Belum disambungkan' };
  const WARNA = { OK: '#2e7d32', PERINGATAN: '#b26a00', GAGAL: '#c0392b', BELUM: '#6b7685' };
  const LATAR = { OK: '#e8f5e9', PERINGATAN: '#fff4e0', GAGAL: '#fdecea', BELUM: '#eef1f5' };
  const BANNER = {
    SEMUA_BAIK: { w: 'OK', t: 'Semua tersambung dengan baik', k: 'Tidak ada yang perlu dilakukan.' },
    PERLU_PERHATIAN: { w: 'PERINGATAN', t: 'Ada yang perlu diperhatikan', k: 'Aplikasi tetap berjalan. Lihat bagian yang bertanda kuning atau abu-abu di bawah.' },
    ADA_YANG_GAGAL: { w: 'GAGAL', t: 'Ada sambungan yang bermasalah', k: 'Lihat bagian yang bertanda merah di bawah dan ikuti petunjuknya.' }
  };
  const ATURAN = {
    MULAI_SHIFT: 'Hari kerja = hari shift mulai',
    HARI_BERIKUTNYA: 'Hadir dihitung hari berikutnya',
    CAMPUR: 'Campur dalam satu divisi — perlu dirapikan',
    '': 'Belum diatur'
  };
  let sedang = false;

  function lencana(status, label) { return '<span class="smb-lencana" style="background:' + LATAR[status] + ';color:' + WARNA[status] + ';">' + esc(label || LABEL[status] || status) + '</span>'; }

  function kerangka() {
    root.innerHTML =
      '<style>.smb-lencana{display:inline-block;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap}' +
      '.smb-kartu{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border:1px solid var(--color-border,#d5dbe3);border-radius:12px;background:#fff;margin-bottom:10px}' +
      '.smb-titik{width:12px;height:12px;border-radius:50%;margin-top:5px;flex:none}.smb-kartu h3{margin:0 0 2px;font-size:14.5px;color:var(--color-navy)}' +
      '.smb-kartu p{margin:2px 0;font-size:13px}.smb-kartu ul{margin:4px 0 0;padding-left:18px;font-size:12.5px;color:var(--color-text-muted)}' +
      '.smb-banner{padding:14px 16px;border-radius:12px;margin-bottom:14px}.smb-banner b{font-size:16px}.smb-banner span{display:block;font-size:13px;margin-top:2px}' +
      '.smb-baris{display:flex;flex-direction:column;gap:2px;padding:10px 14px;border:1px solid var(--color-border,#d5dbe3);border-radius:12px;background:#fff;margin-bottom:8px;font-size:13px}.smb-bagian{margin:18px 0 8px;font-size:14px;font-weight:800;color:var(--color-navy)}.smb-catatan{font-size:12.5px;color:var(--color-text-muted);margin:0 0 8px}' +
      '.smb-tentang{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.smb-tentang div{border:1px solid var(--color-border,#d5dbe3);border-radius:10px;padding:8px 12px;background:#fff}' +
      '.smb-tentang small{display:block;font-size:11.5px;color:var(--color-text-muted)}.smb-tentang b{font-size:13.5px;word-break:break-word}</style>' +
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px;"><button type="button" class="btn-mini primary" id="smbUlang">Periksa ulang</button><span id="smbWaktu" style="font-size:12px;color:var(--color-text-muted);"></span></div>' +
      '<div id="smbIsi"><div class="empty-state">Memeriksa sambungan...</div></div>';
    $('smbUlang').addEventListener('click', muat);
  }

  function gambarBanner(d) {
    const b = BANNER[d.kesimpulan] || BANNER.PERLU_PERHATIAN;
    return '<div class="smb-banner" id="smbBanner" style="background:' + LATAR[b.w] + ';color:' + WARNA[b.w] + ';"><b>' + esc(b.t) + '</b><span>' + esc(b.k) + '</span></div>';
  }
  function gambarSambungan(d) {
    return '<div class="smb-bagian">Sambungan antar aplikasi</div>' + d.sambungan.map(function (o) {
      return '<div class="smb-kartu" data-kode="' + esc(o.kode) + '"><span class="smb-titik" style="background:' + WARNA[o.status] + ';"></span><div style="flex:1;min-width:0;">' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><h3>' + esc(o.nama) + '</h3>' + lencana(o.status) + '</div><p>' + esc(o.pesan) + '</p>' +
        (o.rincian && o.rincian.length ? '<ul>' + o.rincian.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div></div>';
    }).join('');
  }
  function gambarInstansi(d) {
    const s = d.sinkronInstansi || {};
    let h = '<div class="smb-bagian">Status instansi penerima manfaat: SIPANDU dan SIPENDOK</div>';
    if (!s.dibandingkan) return h + '<p class="smb-catatan">Belum bisa dibandingkan karena SIPANDU atau SIPENDOK belum terbaca. Perbaiki sambungannya dulu.</p>';
    h += '<p class="smb-catatan">SIPANDU adalah <b>satu-satunya sumber</b> status instansi. Setelah paket 34b dipasang di SIPENDOK, dokumen memakai status dari SIPANDU. Bila ada yang berbeda, ubah di SIPANDU (menu Master Instansi), bukan di SIPENDOK.</p>';
    if (!s.berbeda.length && !s.hanyaDiSipandu.length && !s.hanyaDiSipendok.length) return h + '<div class="smb-banner" style="background:' + LATAR.OK + ';color:' + WARNA.OK + ';"><b>Semua instansi sama di kedua aplikasi</b></div>';
    if (s.berbeda.length) {
      h += '<div id="smbBeda">' + s.berbeda.map(function (b) { return '<div class="smb-baris"><b>' + esc(b.nama) + '</b><span>Menurut SIPANDU: <b>' + esc(b.sipandu) + '</b></span><span>Menurut SIPENDOK (arsip lama): ' + esc(b.sipendok) + '</span></div>'; }).join('') + '</div>';
    }
    if (s.hanyaDiSipandu.length) h += '<p class="smb-catatan"><b>' + s.hanyaDiSipandu.length + '</b> instansi aktif di SIPANDU belum tercatat di SIPENDOK: ' + esc(s.hanyaDiSipandu.map(function (x) { return x.nama || x.id; }).join(', ')) + '.</p>';
    if (s.hanyaDiSipendok.length) h += '<p class="smb-catatan"><b>' + s.hanyaDiSipendok.length + '</b> instansi hanya ada di arsip SIPENDOK, tidak ada di SIPANDU: ' + esc(s.hanyaDiSipendok.map(function (x) { return x.nama || x.id; }).join(', ')) + '.</p>';
    return h;
  }
  function gambarHari(d) {
    const hk = d.hariKehadiran || { divisi: [] };
    let h = '<div class="smb-bagian">Hari kehadiran per divisi</div><p class="smb-catatan">Presensi dicatat di <b>hari operasional</b>, walaupun kerja fisiknya dimulai malam sebelumnya. Aturan ini diatur per shift di menu Jadwal &amp; Penugasan › Shift.</p>';
    if (/^AKTIF/.test(hk.kebijakanPusat25Nov || '')) h += '<div class="smb-banner" id="smbPusat" style="background:' + LATAR.PERINGATAN + ';color:' + WARNA.PERINGATAN + ';"><b>Kebijakan pusat 25 Nov masih menyala</b><span>Aturan ini sudah diputuskan pensiun. Matikan lewat langkah Pemulihan 34a.</span></div>';
    if (!hk.divisi.length) return h + '<p class="smb-catatan">Belum ada divisi berisi relawan aktif.</p>';
    h += '<div id="smbHari">' + hk.divisi.map(function (x) {
      const st = x.status === 'DIATUR' ? 'OK' : (x.status === 'CAMPUR' ? 'PERINGATAN' : 'BELUM'), ket = x.status === 'TIDAK_DIATUR' ? 'Belum diatur (hari kerja ditebak dari jam masuk)' : (ATURAN[x.aturan] || ATURAN['']);
      return '<div class="smb-baris" data-divisi="' + esc(x.divisi) + '"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between;"><b>' + esc(x.divisi) + '</b>' + lencana(st, st === 'OK' ? 'Sudah diatur' : (st === 'PERINGATAN' ? 'Perlu dirapikan' : 'Belum diatur')) + '</div><span>' + esc(x.relawan) + ' relawan aktif</span><span>' + esc(ket) + '</span></div>';
    }).join('') + '</div>';
    if (hk.tanpaPengaturan.length) h += '<p class="smb-catatan">Divisi yang belum diatur memakai tebakan dari jam masuk. Isi aturannya di Jadwal &amp; Penugasan › Shift agar tidak bergantung pada tebakan.</p>';
    return h;
  }

  const NAMA_CEK = { RUANG: 'Ruang database', PEMICU: 'Pekerjaan terjadwal', KUOTA: 'Kuota surel', GALAT: 'Kendala di server', KODE: 'Kelengkapan kode server' };
  function gambarKesehatan(k) {
    let h = '<div class="smb-bagian">Kesehatan teknis</div>';
    if (!k || !Array.isArray(k.cek)) return h + '<p class="smb-catatan" id="smbKesehatanTak">Pemeriksaan kesehatan teknis belum tersedia. Tempel berkas <b>Terpadu35.gs</b> dan Code.gs terbaru di Apps Script Portal, lalu Deploy sebagai versi baru.</p>';
    h += '<div id="smbKesehatan">' + k.cek.map(function (o) {
      return '<div class="smb-kartu" data-kode="' + esc(o.kode) + '"><span class="smb-titik" style="background:' + WARNA[o.status] + ';"></span><div style="flex:1;min-width:0;">' +
        '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;"><h3>' + esc(NAMA_CEK[o.kode] || o.nama) + '</h3>' + lencana(o.status, o.status === 'OK' ? 'Baik' : null) + '</div><p>' + esc(o.pesan) + '</p>' +
        (o.rincian && o.rincian.length ? '<ul>' + o.rincian.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div></div>';
    }).join('') + '</div>';
    if (k.ruang) h += '<p class="smb-catatan">Batas Google: 10 juta sel per spreadsheet. Saat ini terpakai <b>' + esc(k.ruang.persen) + '%</b> (' + Number(k.ruang.totalSel).toLocaleString('id-ID') + ' sel di ' + esc(k.ruang.jumlahSheet) + ' sheet). Sheet terbesar: ' + esc((k.sheet || []).slice(0, 3).map(function (x) { return x.nama; }).join(', ')) + '.</p>';
    return h;
  }
  function gambarTentang(d) {
    const t = d.tentang || {};
    const kotak = function (k, v) { return '<div><small>' + esc(k) + '</small><b>' + esc(v === '' || v == null ? '-' : v) + '</b></div>'; };
    let h = '<div class="smb-bagian">Tentang aplikasi</div><div class="smb-tentang" id="smbTentang">' +
      kotak('Versi server (Apps Script)', t.versi) + kotak('Versi tampilan (halaman ini)', VERSI_TAMPILAN) + kotak('Jam server', t.waktuServer ? t.waktuServer + ' WIB' : '') +
      kotak('Zona waktu', t.zona) + kotak('Database utama', t.spreadsheet) + kotak('Relawan aktif', t.relawanAktif) + '</div>';
    if (d.fungsiHilang && d.fungsiHilang.length) h += '<div class="smb-banner" id="smbHilang" style="margin-top:12px;background:' + LATAR.GAGAL + ';color:' + WARNA.GAGAL + ';"><b>Ada berkas server yang belum ditempel</b><span>' + esc(d.fungsiHilang.join(', ')) + '</span></div>';
    return h;
  }

  async function muat() {
    if (sedang) return; sedang = true;
    const tb = $('smbUlang'); if (tb) { tb.disabled = true; tb.textContent = 'Memeriksa...'; }
    try {
      const d = await api('getSambunganSistem');
      let k = null; try { k = await api('getKesehatanSistem35'); } catch (e) { k = null; }
      if (k && !Array.isArray(k.cek)) k = null;   // 35: tidak boleh menggagalkan halaman bila server belum diperbarui
      if (k && k.ringkas && k.ringkas.GAGAL && d.kesimpulan === 'SEMUA_BAIK') d.kesimpulan = 'ADA_YANG_GAGAL';
      else if (k && k.ringkas && (k.ringkas.PERINGATAN || k.ringkas.BELUM) && d.kesimpulan === 'SEMUA_BAIK') d.kesimpulan = 'PERLU_PERHATIAN';
      $('smbIsi').innerHTML = gambarBanner(d) + gambarSambungan(d) + gambarKesehatan(k) + gambarInstansi(d) + gambarHari(d) + gambarTentang(d);
      $('smbWaktu').textContent = 'Diperiksa ' + new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      $('smbIsi').innerHTML = '<div class="smb-banner" id="smbGalat" style="background:' + LATAR.GAGAL + ';color:' + WARNA.GAGAL + ';"><b>Pemeriksaan tidak berhasil</b><span>' + esc(e && e.message ? e.message : e) + '</span></div>' +
        '<p class="smb-catatan">Bila pesannya menyebut aksi tidak dikenal, berkas Code.gs dan Fondasi34b.gs dari paket 34b belum ditempel di Apps Script Portal.</p>';
    } finally { sedang = false; if (tb) { tb.disabled = false; tb.textContent = 'Periksa ulang'; } }
  }

  kerangka();
  if (tombol) tombol.addEventListener('click', function () { if (!root.dataset.dimuat) { root.dataset.dimuat = '1'; muat(); } });
  window.muatSambunganSistem = muat;
})();
