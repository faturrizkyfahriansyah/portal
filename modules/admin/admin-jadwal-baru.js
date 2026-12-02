// SPPG JEUNGJING — ADMIN: SIKOP › Jadwal & Penugasan (panelShift). DIBANGUN ULANG 5 Nov 2026 (konsep disetujui Admin), tanpa tab, tanpa periode:
// (1) Buat Jadwal (30a: 3 langkah, bahasa sehari-hari): Siapa (satu orang / satu divisi / satu kelompok) -> Kapan (hari ini, besok, lusa, tanggal lain; 1 hari atau 7 hari) -> Jam berapa; pratinjau dengan lampu hijau/kuning/merah lalu "Buat jadwal";
// (2) Periksa Jadwal: pilih tanggal, lihat yang sudah / belum dijadwalkan, ubah jadwal. Tab lama (Pembuatan, Pemeriksaan, Penetapan) disembunyikan.
// Backend: JadwalBaru.gs (getOpsiJadwalBaru, pratinjauPenugasanBaru, buatPenugasanBaru, getJadwalRentangV2) + ubah/hapus/buatJadwalIndividu.
(function () {
  const panel = document.getElementById('panelShift'); if (!panel) return;
  const $ = function (id) { return document.getElementById(id); };
  const esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  const api = function (aksi, payload) { return apiPost(aksi, Object.assign({ token: ambilSesiAdmin().token }, payload || {})); };
  const z = function (n) { return String(n).padStart(2, '0'); };
  const isoLokal = function (d) { return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  const dari = function (iso) { const p = iso.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const tglPendek = function (iso) { const d = dari(iso); return d.getDate() + ' ' + BULAN[d.getMonth()]; };
  const tglPanjang = function (iso) { const d = dari(iso); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  const hm = function (v) { const m = String(v || '').match(/^(\d{1,2}):(\d{2})/); return m ? z(m[1]) + ':' + m[2] : ''; };
  const f = function (n) { return Number(n || 0).toLocaleString('id-ID'); };
  let opsi = null, mulai = false, jamDiubah = false, urutPv = 0, urutData = 0, pv = null, data = null, timer = null;

  // ---- sembunyikan konten lama (tab Pembuatan / Multi-Shift / Pemeriksaan / Penetapan) tanpa menghapus, agar skrip lama tetap menemukan elemennya ----
  const kepala = panel.querySelector('.shell-page-head'), lama = document.createElement('div'); lama.id = 'jbLegacy'; lama.style.display = 'none';
  Array.from(panel.children).forEach(function (c) { if (c !== kepala) lama.appendChild(c); });
  panel.appendChild(lama);
  if (kepala) { const p = kepala.querySelector('p'); if (p) p.remove(); }
  const root = document.createElement('div'); root.id = 'jbRoot'; panel.insertBefore(root, lama);
  const inp = 'padding:7px;border:1px solid var(--color-border,#d5dbe3);border-radius:8px;';
  root.innerHTML =
    '<div id="jwKartu" data-staff-hide="1"></div>' +
    '<div class="admin-stat-card" style="padding:14px;text-align:left;margin-bottom:14px;"><div style="font-weight:700;font-size:15px;margin-bottom:10px;">Periksa Jadwal</div>' +
    '<div class="filter-bar"><select id="jxMode" aria-label="Rentang"><option value="1">Harian</option><option value="7">Mingguan</option></select><label style="font-size:12px;">Tanggal <input type="date" id="jxAwal"></label><select id="jxDivisi" aria-label="Divisi"><option value="">Semua Divisi</option></select><select id="jxStatus" aria-label="Status"><option value="">Semua Status</option><option value="SUDAH">Sudah dijadwalkan</option><option value="BELUM">Belum dijadwalkan</option></select></div>' +
    '<div class="rmg-chips" id="jxChips"></div><div id="jxPesan" style="font-size:13px;margin:4px 0;"></div><div class="table-wrap"><table class="rmg-tabel"><thead id="jxThead"></thead><tbody id="jxTbody"></tbody></table></div><div id="jxAksi" style="display:none;margin-top:12px;padding-top:12px;border-top:1px solid var(--color-border,#e8ebef);"></div></div>' +
    '<details style="margin-bottom:14px;"><summary style="cursor:pointer;font-size:13px;font-weight:600;">Jadwal otomatis lama</summary><div id="jbOto" class="admin-stat-card" style="padding:12px 14px;text-align:left;margin-top:8px;font-size:13px;">Memuat…</div></details>';

  // ---------------- Buat Jadwal: 3 langkah (30a): Siapa -> Kapan -> Jam berapa ----------------
  // Tidak ada istilah teknis. Pratinjau tampil di langkah 2 dan 3 dengan lampu kesiapan: hijau (siap), kuning (bisa, ada yang perlu diperhatikan), merah (belum bisa).
  const W = { langkah: 1, cak: 'INDIVIDU', idRelawan: '', divisi: '', kelompok: {}, tanggal: '', hari: 1, jamMasuk: '08:00', jamPulang: '16:00', catatan: '', selesai: null, saran: null };
  if (!document.getElementById('jwGaya')) {
    const st = document.createElement('style'); st.id = 'jwGaya'; st.textContent =
      '.jw-kartu{padding:14px;text-align:left;margin-bottom:14px}.jw-judul{font-weight:700;font-size:16px;margin:0 0 4px}'
      + '.jw-langkah{display:flex;gap:6px;margin:8px 0 12px;flex-wrap:wrap}.jw-langkah span{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--color-border,#d5dbe3);border-radius:999px;padding:4px 12px;font-size:13px;color:var(--color-text-muted,#55606f)}'
      + '.jw-langkah span.aktif{background:var(--color-primary,#1f6feb);border-color:var(--color-primary,#1f6feb);color:#fff;font-weight:600}.jw-langkah span.lewat{border-color:#2e7d32;color:#2e7d32}'
      + '.jw-ringkas{font-size:13px;color:var(--color-text-muted,#55606f);margin:0 0 10px;min-height:18px}'
      + '.jw-pilih{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:0 0 12px}'
      + '.jw-pilih button,.jw-pil button{min-height:48px;border-radius:12px;border:1px solid var(--color-border,#d5dbe3);background:var(--color-surface-raised,#fff);font:inherit;font-size:15px;cursor:pointer;padding:6px 12px;transition:background .15s,transform .1s}'
      + '.jw-pilih button:active,.jw-pil button:active{transform:scale(.97)}.jw-pilih button[aria-pressed="true"],.jw-pil button[aria-pressed="true"]{background:var(--color-primary,#1f6feb);border-color:var(--color-primary,#1f6feb);color:#fff;font-weight:600}'
      + '.jw-pil{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}.jw-pil button{border-radius:999px}'
      + '.jw-isi label{display:block;font-size:13px;font-weight:600;margin:0 0 4px}.jw-isi select,.jw-isi input[type=date],.jw-isi input[type=time],.jw-isi input[type=text]{width:100%;min-height:48px;font-size:16px;padding:0 12px;border:1px solid var(--color-border,#d5dbe3);border-radius:10px;box-sizing:border-box;background:var(--color-surface-raised,#fff)}'
      + '.jw-dua{display:grid;grid-template-columns:1fr 1fr;gap:10px}.jw-kel{border:1px solid var(--color-border,#e8ebef);border-radius:12px;padding:10px 12px;margin:0 0 8px}.jw-kel.mati{opacity:.5}'
      + '.jw-kel-h{display:flex;align-items:center;gap:10px;min-height:44px;font-weight:700;cursor:pointer}.jw-kel-h input{width:22px;height:22px}.jw-kel-a{font-size:12.5px;color:var(--color-text-muted,#55606f);line-height:1.45;margin:0 0 8px}'
      + '.jw-lampu{display:flex;gap:10px;align-items:flex-start;border-radius:12px;padding:12px 14px;margin:10px 0;font-size:14px;line-height:1.5;border:1px solid var(--color-border,#d5dbe3)}'
      + '.jw-lampu i{flex:0 0 14px;height:14px;border-radius:50%;margin-top:4px}.jw-lampu.hijau{background:#eef8f0;border-color:#b7dfc0}.jw-lampu.hijau i{background:#2e9d4f}'
      + '.jw-lampu.kuning{background:#fff8e6;border-color:#f0d58a}.jw-lampu.kuning i{background:#e0a100}.jw-lampu.merah{background:#fdeeec;border-color:#f1b5ae}.jw-lampu.merah i{background:#c8372d}.jw-lampu.abu{background:var(--color-surface,#f6f8fb)}.jw-lampu.abu i{background:#9aa5b1}'
      + '.jw-aksi{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.jw-aksi button{min-height:48px;padding:0 20px;border-radius:12px;font:inherit;font-size:15px;cursor:pointer;border:1px solid var(--color-border,#d5dbe3);background:var(--color-surface-raised,#fff)}'
      + '.jw-aksi button.utama{background:var(--color-primary,#1f6feb);border-color:var(--color-primary,#1f6feb);color:#fff;font-weight:600}.jw-aksi button:disabled{opacity:.45;cursor:not-allowed}'
      + '.jw-selesai{border:1px solid #b7dfc0;background:#eef8f0;border-radius:14px;padding:16px;text-align:center}.jw-selesai b{font-size:17px}'
      + '@media (prefers-reduced-motion:reduce){.jw-pilih button,.jw-pil button{transition:none}}@media (max-width:420px){.jw-dua{grid-template-columns:1fr}}';
    document.head.appendChild(st);
  }
  const NAMA_LANGKAH = ['Siapa', 'Kapan', 'Jam berapa'];
  const tglIso = function (d) { return isoLokal(d); };
  const geserHari = function (n) { const d = new Date(); d.setDate(d.getDate() + n); return tglIso(d); };
  const dayName = function (iso) { return ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][dari(iso).getDay()]; };
  const jamTampil = function (v) { return hm(v).replace(':', '.'); };
  const divTerpilih = function () { return opsi ? opsi.divisi.filter(function (x) { return x.nama === W.divisi; })[0] : null; };
  const adaKelompok = function () { return !!(opsi && opsi.divisi.some(function (d) { return d.kelompok && d.kelompok.length; })); };
  function siapaTeks() {
    if (W.cak === 'INDIVIDU') { const r = opsi && opsi.relawan.filter(function (x) { return x.id === W.idRelawan; })[0]; return r ? r.nama : ''; }
    if (!W.divisi) return '';
    if (W.cak === 'DIVISI') return 'Seluruh divisi ' + W.divisi;
    const k = Object.keys(W.kelompok).filter(function (n) { return W.kelompok[n].aktif; }); return k.length ? 'Kelompok ' + k.join(', ') + ' (' + W.divisi + ')' : '';
  }
  function kapanTeks() { if (!W.tanggal) return ''; return W.hari === 7 ? dayName(W.tanggal) + ' ' + tglPendek(W.tanggal) + ' sampai ' + tglPendek(isoLokal(new Date(dari(W.tanggal).getTime() + 6 * 86400000))) + ' (7 hari)' : dayName(W.tanggal) + ', ' + tglPanjang(W.tanggal).replace(/^[^,]+, /, ''); }
  function siapaLengkap() {
    if (W.cak === 'INDIVIDU') return !!W.idRelawan;
    if (!W.divisi) return false;
    if (W.cak === 'KELOMPOK') return Object.keys(W.kelompok).some(function (n) { return W.kelompok[n].aktif; });
    return true;
  }
  function bodyJadwal() {
    const b = { tanggalMulai: W.tanggal, hari: W.hari, cakupan: W.cak, jamMasuk: W.jamMasuk, jamPulang: W.jamPulang, catatan: W.catatan.trim() };
    if (W.cak === 'INDIVIDU') b.idRelawan = W.idRelawan; else b.namaDivisi = W.divisi;
    if (W.cak === 'KELOMPOK') { b.kelompok = Object.keys(W.kelompok).filter(function (n) { return W.kelompok[n].aktif; }); b.kelompokJam = {}; b.kelompok.forEach(function (n) { b.kelompokJam[n] = { jamMasuk: W.kelompok[n].jamMasuk, jamPulang: W.kelompok[n].jamPulang }; }); }
    return b;
  }
  const jamValid = function (j) { return /^\d{2}:\d{2}$/.test(j || ''); };
  function jamLengkap(b) { if (b.cakupan === 'KELOMPOK') return b.kelompok.length > 0 && b.kelompok.every(function (n) { return jamValid(b.kelompokJam[n].jamMasuk) && jamValid(b.kelompokJam[n].jamPulang); }); return jamValid(b.jamMasuk) && jamValid(b.jamPulang); }
  function gambarJadwal() {
    const k = $('jwKartu'); if (!k) return;
    if (W.selesai) {
      k.innerHTML = '<div class="admin-stat-card jw-kartu"><div class="jw-selesai"><div style="font-size:30px">✅</div><b>' + esc(W.selesai.teks) + '</b><div class="jw-ringkas" style="margin-top:6px">' + esc(W.selesai.sub) + '</div>'
        + '<div class="jw-aksi" style="justify-content:center"><button type="button" class="utama" data-jw="lihat">Lihat di Periksa Jadwal</button><button type="button" data-jw="baru">Buat jadwal lain</button></div></div></div>'; return;
    }
    const ringkas = [siapaTeks(), W.langkah >= 3 ? kapanTeks() : '', W.langkah >= 3 && jamValid(W.jamMasuk) && W.cak !== 'KELOMPOK' ? jamTampil(W.jamMasuk) + '–' + jamTampil(W.jamPulang) : ''].filter(Boolean);
    let isi = '';
    if (W.langkah === 1) {
      const pilihan = [['INDIVIDU', 'Satu orang'], ['DIVISI', 'Satu divisi']].concat(adaKelompok() ? [['KELOMPOK', 'Satu kelompok']] : []);
      isi = '<div class="jw-pilih" role="group" aria-label="Untuk siapa">' + pilihan.map(function (p) { return '<button type="button" data-cak="' + p[0] + '" aria-pressed="' + (W.cak === p[0]) + '">' + p[1] + '</button>'; }).join('') + '</div><div class="jw-isi">';
      if (W.cak === 'INDIVIDU') isi += '<label for="jwRelawan">Pilih relawan</label><select id="jwRelawan"><option value="">Pilih nama…</option>' + (opsi ? opsi.relawan.map(function (r) { return '<option value="' + esc(r.id) + '"' + (r.id === W.idRelawan ? ' selected' : '') + '>' + esc(r.nama) + ' — ' + esc(r.divisi) + '</option>'; }).join('') : '') + '</select>';
      else {
        const dv = opsi ? (W.cak === 'KELOMPOK' ? opsi.divisi.filter(function (d) { return d.kelompok && d.kelompok.length; }) : opsi.divisi) : [];
        isi += '<label for="jwDivisi">Pilih divisi</label><select id="jwDivisi"><option value="">Pilih divisi…</option>' + dv.map(function (d) { return '<option value="' + esc(d.nama) + '"' + (d.nama === W.divisi ? ' selected' : '') + '>' + esc(d.nama) + ' (' + d.jumlah + ' orang)</option>'; }).join('') + '</select>';
        const d = divTerpilih();
        if (W.cak === 'KELOMPOK' && d) isi += '<div style="margin-top:10px">' + d.kelompok.map(function (kl) { const s = W.kelompok[kl.nama] || { aktif: true }; return '<div class="jw-kel' + (s.aktif ? '' : ' mati') + '"><label class="jw-kel-h"><input type="checkbox" data-kel="' + esc(kl.nama) + '"' + (s.aktif ? ' checked' : '') + '> Kelompok ' + esc(kl.nama) + ' (' + kl.jumlah + ' orang)</label><div class="jw-kel-a">' + kl.anggota.map(function (a) { return esc(a.nama); }).join(', ') + '</div></div>'; }).join('') + '</div>';
      }
      isi += '</div><div class="jw-aksi"><button type="button" class="utama" data-jw="lanjut"' + (siapaLengkap() ? '' : ' disabled') + '>Lanjut: pilih tanggal</button></div>';
    } else if (W.langkah === 2) {
      const h0 = geserHari(0), h1 = geserHari(1), h2 = geserHari(2);
      isi = '<div class="jw-pil" role="group" aria-label="Tanggal cepat"><button type="button" data-tgl="' + h0 + '" aria-pressed="' + (W.tanggal === h0) + '">Hari ini</button><button type="button" data-tgl="' + h1 + '" aria-pressed="' + (W.tanggal === h1) + '">Besok</button><button type="button" data-tgl="' + h2 + '" aria-pressed="' + (W.tanggal === h2) + '">Lusa</button></div>'
        + '<div class="jw-isi"><label for="jwTanggal">Atau pilih tanggal lain</label><input type="date" id="jwTanggal" value="' + esc(W.tanggal) + '"></div>'
        + '<div class="jw-pil" style="margin-top:12px" role="group" aria-label="Berapa hari"><button type="button" data-hari="1" aria-pressed="' + (W.hari === 1) + '">Hanya hari itu</button><button type="button" data-hari="7" aria-pressed="' + (W.hari === 7) + '">7 hari, mulai tanggal itu</button></div>'
        + '<div id="jwPv"></div><div class="jw-aksi"><button type="button" data-jw="kembali">Kembali</button><button type="button" class="utama" data-jw="lanjut"' + (W.tanggal ? '' : ' disabled') + '>Lanjut: atur jam</button></div>';
    } else {
      if (W.cak === 'KELOMPOK') isi = '<div class="jw-isi">' + Object.keys(W.kelompok).filter(function (n) { return W.kelompok[n].aktif; }).map(function (n) { const s = W.kelompok[n]; return '<div class="jw-kel"><div class="jw-kel-h" style="cursor:default">Kelompok ' + esc(n) + '</div><div class="jw-dua"><div><label>Masuk</label><input type="time" data-kjm="' + esc(n) + '" value="' + esc(s.jamMasuk) + '"></div><div><label>Pulang</label><input type="time" data-kjp="' + esc(n) + '" value="' + esc(s.jamPulang) + '"></div></div></div>'; }).join('') + '</div>';
      else isi = '<div class="jw-isi"><div class="jw-dua"><div><label for="jwJm">Jam masuk</label><input type="time" id="jwJm" value="' + esc(W.jamMasuk) + '"></div><div><label for="jwJp">Jam pulang</label><input type="time" id="jwJp" value="' + esc(W.jamPulang) + '"></div></div>'
        + (W.saran ? '<div class="jw-pil" style="margin-top:10px"><button type="button" data-saran="1">Pakai jam yang biasa: ' + jamTampil(W.saran.jamMasuk) + '–' + jamTampil(W.saran.jamPulang) + '</button></div>' : '') + '</div>';
      isi += '<div class="jw-isi" style="margin-top:10px"><label for="jwCatatan">Catatan (boleh dikosongkan)</label><input type="text" id="jwCatatan" maxlength="200" value="' + esc(W.catatan) + '"></div><div id="jwPv"></div>'
        + '<div class="jw-aksi"><button type="button" data-jw="kembali">Kembali</button><button type="button" class="utama" data-jw="buat" id="jwBuat" disabled>Buat jadwal</button></div>';
    }
    k.innerHTML = '<div class="admin-stat-card jw-kartu"><p class="jw-judul">Buat Jadwal</p><div class="jw-langkah">' + NAMA_LANGKAH.map(function (n, i) { return '<span class="' + (W.langkah === i + 1 ? 'aktif' : (W.langkah > i + 1 ? 'lewat' : '')) + '">' + (W.langkah > i + 1 ? '✓' : (i + 1)) + ' ' + n + '</span>'; }).join('') + '</div><p class="jw-ringkas">' + esc(ringkas.join(' · ')) + '</p>' + isi + '</div>';
    if (W.langkah >= 2) jadwalkanPratinjau();
  }
  function lampu(kelas, judul, rincian) { return '<div class="jw-lampu ' + kelas + '" role="status"><i aria-hidden="true"></i><div><b>' + judul + '</b>' + (rincian ? '<div>' + rincian + '</div>' : '') + '</div></div>'; }
  function jadwalkanPratinjau() { clearTimeout(timer); const el = $('jwPv'); if (el) el.innerHTML = lampu('abu', 'Memeriksa…', ''); timer = setTimeout(pratinjau, 250); }
  async function pratinjau() {
    const box = $('jwPv'), tombol = $('jwBuat'); if (tombol) tombol.disabled = true; pv = null;
    const b = bodyJadwal(); if (!box) return;
    if (!W.tanggal || !siapaLengkap()) { box.innerHTML = lampu('abu', 'Lengkapi pilihan dulu', ''); return; }
    const giliran = ++urutPv;
    try {
      const r = await api('pratinjauPenugasanBaru', b); if (giliran !== urutPv) return; pv = r;
      if (W.cak !== 'KELOMPOK' && r.jamSaran) W.saran = r.jamSaran;
      if (W.cak !== 'KELOMPOK' && r.jamSaran && !jamDiubah && W.langkah === 3) { W.jamMasuk = hm(r.jamSaran.jamMasuk) || W.jamMasuk; W.jamPulang = hm(r.jamSaran.jamPulang) || W.jamPulang; const a = $('jwJm'), c = $('jwJp'); if (a) a.value = W.jamMasuk; if (c) c.value = W.jamPulang; }
      if (W.cak === 'KELOMPOK' && r.perKelompok) r.perKelompok.forEach(function (k) { const s = W.kelompok[k.nama]; if (s && !s.diubah && k.jamMasuk && W.langkah === 3) { /* jam kelompok sudah disarankan saat kelompok dipilih */ } });
      const dipakai = r.hari.filter(function (h) { return h.dipakai; }), dilewat = r.hari.filter(function (h) { return !h.dipakai; });
      if (!r.jumlahTarget) { box.innerHTML = lampu('merah', 'Belum bisa dibuat', 'Tidak ada hari operasional pada tanggal ini' + (dilewat.length ? ' (' + dilewat.map(function (h) { return tglPendek(h.iso) + ': ' + esc(h.alasan); }).join(', ') + ')' : '') + '. Atur dulu di Kalender Operasional atau pilih tanggal lain.'); return; }
      const peringatan = [];
      if (r.jumlahSudahAbsen) peringatan.push(f(r.jumlahSudahAbsen) + ' jadwal sudah ada absennya; jam absen tidak diubah.');
      if (dilewat.length) peringatan.push('Hari dilewati: ' + dilewat.map(function (h) { return tglPendek(h.iso) + ' (' + esc(h.alasan) + ')'; }).join(', ') + '.');
      if (r.dilewatiDivisi) peringatan.push(f(r.dilewatiDivisi) + ' orang dilewati karena hari khusus divisi lain.');
      const ringkas = f(r.jumlahRelawan) + ' orang × ' + dipakai.length + ' hari = <b>' + f(r.jumlahTarget) + ' jadwal</b> (' + f(r.jumlahBaru) + ' baru' + (r.jumlahDiperbarui ? ', ' + f(r.jumlahDiperbarui) + ' diperbarui' : '') + ').' + (r.contoh && r.contoh.length ? ' ' + esc(r.contoh.slice(0, 4).join(', ')) + (r.jumlahRelawan > 4 ? ', …' : '') : '');
      const jamSalah = W.langkah === 3 && !jamLengkap(b);
      if (jamSalah) { box.innerHTML = lampu('merah', 'Isi jam masuk dan jam pulang', ringkas); return; }
      box.innerHTML = lampu(peringatan.length ? 'kuning' : 'hijau', peringatan.length ? 'Bisa dibuat, ada yang perlu diperhatikan' : (W.langkah === 3 ? 'Siap dibuat' : 'Tanggal ini bisa dipakai'), ringkas + (peringatan.length ? '<br>' + peringatan.join('<br>') : ''));
      if (tombol && W.langkah === 3) tombol.disabled = false;
    } catch (err) { if (giliran !== urutPv) return; box.innerHTML = lampu('merah', 'Belum bisa dibuat', esc(err.message || 'Gagal memeriksa.')); }
  }
  async function buat() {
    if (!pv) return; const b = bodyJadwal(); if (!jamLengkap(b)) return;
    const baris = pv.perKelompok ? pv.perKelompok.map(function (k) { return 'Kelompok ' + k.nama + ': ' + f(k.jumlahRelawan) + ' orang, jam ' + k.jamMasuk + '–' + k.jamPulang; }).join('\n') : 'Jam ' + jamTampil(b.jamMasuk) + '–' + jamTampil(b.jamPulang);
    if (!confirm('Buat ' + f(pv.jumlahTarget) + ' jadwal untuk ' + f(pv.jumlahRelawan) + ' orang?\n\n' + siapaTeks() + '\n' + kapanTeks() + '\n' + baris + '\n\nRelawan akan menerima notifikasi.')) return;
    const tombol = $('jwBuat'); if (tombol) { tombol.disabled = true; tombol.textContent = 'Membuat…'; }
    try {
      const h = await api('buatPenugasanBaru', Object.assign(b, { konfirmasi: true }));
      W.selesai = { teks: f(h.jumlah) + ' jadwal berhasil dibuat', sub: f(h.jumlahBaru) + ' baru' + (h.jumlahDiperbarui ? ', ' + f(h.jumlahDiperbarui) + ' diperbarui' : '') + ' · ' + siapaTeks() + ' · ' + kapanTeks(), tanggal: W.tanggal };
      gambarJadwal(); muatData();
    } catch (err) { const el = $('jwPv'); if (el) el.innerHTML = lampu('merah', 'Gagal membuat jadwal', esc(err.message || 'Coba lagi.')); if (tombol) { tombol.disabled = false; tombol.textContent = 'Buat jadwal'; } }
  }
  function ulang() { Object.assign(W, { langkah: 1, idRelawan: '', divisi: '', kelompok: {}, tanggal: isoLokal(new Date()), hari: 1, catatan: '', selesai: null, saran: null }); jamDiubah = false; pv = null; gambarJadwal(); }
  function pasangKartu() {
    const k = $('jwKartu'); if (!k) return;
    k.addEventListener('click', function (e) {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.cak) { W.cak = t.dataset.cak; W.divisi = ''; W.kelompok = {}; gambarJadwal(); return; }
      if (t.dataset.tgl) { W.tanggal = t.dataset.tgl; gambarJadwal(); return; }
      if (t.dataset.hari) { W.hari = Number(t.dataset.hari); gambarJadwal(); return; }
      if (t.dataset.saran && W.saran) { W.jamMasuk = hm(W.saran.jamMasuk); W.jamPulang = hm(W.saran.jamPulang); jamDiubah = true; gambarJadwal(); return; }
      const j = t.dataset.jw; if (!j) return;
      if (j === 'lanjut') { W.langkah = Math.min(3, W.langkah + 1); gambarJadwal(); }
      else if (j === 'kembali') { W.langkah = Math.max(1, W.langkah - 1); gambarJadwal(); }
      else if (j === 'buat') buat();
      else if (j === 'baru') ulang();
      else if (j === 'lihat') { const tg = W.selesai && W.selesai.tanggal; if (tg) { $('jxAwal').value = tg; $('jxMode').value = '1'; muatData(); } const p = $('jxTbody'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    k.addEventListener('change', function (e) {
      const t = e.target;
      if (t.id === 'jwRelawan') { W.idRelawan = t.value; gambarJadwal(); }
      else if (t.id === 'jwDivisi') {
        W.divisi = t.value; W.kelompok = {}; const d = divTerpilih();
        if (W.cak === 'KELOMPOK' && d) d.kelompok.forEach(function (kl) { W.kelompok[kl.nama] = { aktif: true, jamMasuk: hm(kl.jamSaran && kl.jamSaran.jamMasuk) || '08:00', jamPulang: hm(kl.jamSaran && kl.jamSaran.jamPulang) || '16:00' }; });
        gambarJadwal();
      }
      else if (t.dataset && t.dataset.kel) { W.kelompok[t.dataset.kel].aktif = t.checked; gambarJadwal(); }
      else if (t.id === 'jwTanggal') { if (/^\d{4}-\d{2}-\d{2}$/.test(t.value)) { W.tanggal = t.value; gambarJadwal(); } }
    });
    k.addEventListener('input', function (e) {
      const t = e.target;
      if (t.id === 'jwJm') { W.jamMasuk = t.value; jamDiubah = true; jadwalkanPratinjau(); }
      else if (t.id === 'jwJp') { W.jamPulang = t.value; jamDiubah = true; jadwalkanPratinjau(); }
      else if (t.id === 'jwCatatan') { W.catatan = t.value; }
      else if (t.dataset && t.dataset.kjm) { W.kelompok[t.dataset.kjm].jamMasuk = t.value; jadwalkanPratinjau(); }
      else if (t.dataset && t.dataset.kjp) { W.kelompok[t.dataset.kjp].jamPulang = t.value; jadwalkanPratinjau(); }
    });
  }
  function isiOpsi() {
    const d = Array.from(new Set(opsi.divisi.map(function (x) { return x.nama; })));
    $('jxDivisi').innerHTML = '<option value="">Semua Divisi</option>' + d.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('');
    gambarJadwal();
  }

  // ---------------- Periksa Jadwal ----------------
  function barisData() {
    if (!data) return []; const st = $('jxStatus').value;
    return data.relawan.filter(function (r) { const s = Object.keys(r.hari).map(function (k) { return r.hari[k]; }); return !st || (st === 'SUDAH' ? s.some(function (c) { return c.adaJadwal; }) : s.some(function (c) { return c.perluDibuat; })); });
  }
  async function muatData() {
    const awal = $('jxAwal').value; if (!awal) return; const giliran = ++urutData;
    try { const d = await api('getJadwalRentangV2', { tanggalMulai: awal, hari: Number($('jxMode').value), namaDivisi: $('jxDivisi').value }); if (giliran !== urutData) return; data = d; renderData(); }
    catch (err) { if (giliran !== urutData) return; data = null; $('jxTbody').innerHTML = '<tr><td colspan="9"><div class="empty-state" style="color:#c0392b;">' + esc(err.message || 'Gagal memuat.') + '</div></td></tr>'; }
  }
  function renderData() {
    const baris = barisData(), hari = data.hari; let sudah = 0, belum = 0;
    baris.forEach(function (r) { hari.forEach(function (h) { const c = r.hari[h.iso]; if (c && c.adaJadwal) sudah++; if (c && c.perluDibuat) belum++; }); });
    $('jxChips').innerHTML = '<span class="rmg-chip"><b>' + f(sudah) + '</b> Sudah dijadwalkan</span><span class="rmg-chip"><b>' + f(belum) + '</b> Belum dijadwalkan</span>';
    $('jxThead').innerHTML = '<tr><th>No</th><th style="text-align:left;">Nama</th><th>Divisi</th>' + hari.map(function (h) { return '<th class="' + (h.status === 'LIBUR' ? 'rmg-libur' : '') + '">' + HARI[dari(h.iso).getDay()] + '<small>' + tglPendek(h.iso) + '</small></th>'; }).join('') + '</tr>';
    $('jxTbody').innerHTML = baris.length ? baris.map(function (r, i) {
      return '<tr><td class="rmg-tengah">' + (i + 1) + '</td><td class="rmg-nama">' + esc(r.nama) + '</td><td class="rmg-div">' + esc(r.divisi) + '</td>' + hari.map(function (h) {
        const c = r.hari[h.iso] || {}, dapat = c.adaJadwal || c.perluDibuat;
        const isi = c.adaJadwal ? hm(c.jamMasuk).slice(0, 5).replace(/^0/, '') + '–' + hm(c.jamPulang).slice(0, 5).replace(/^0/, '') : (c.perluDibuat ? 'Belum' : '');
        return '<td class="' + (h.status === 'LIBUR' && !dapat ? 'rmg-libur' : '') + '" style="text-align:center;white-space:nowrap;font-size:11.5px;' + (c.perluDibuat ? 'color:#c0392b;font-weight:700;' : (c.adaJadwal ? 'font-weight:600;' : '')) + (dapat ? 'cursor:pointer;' : '') + '"' + (dapat ? ' data-pilih="1" data-r="' + esc(r.id) + '" data-t="' + h.iso + '"' : '') + '>' + isi + '</td>';
      }).join('') + '</tr>';
    }).join('') : '<tr><td colspan="' + (3 + hari.length) + '"><div class="empty-state">Tidak ada relawan sesuai pilihan.</div></td></tr>';
  }
  function bukaAksi(idR, iso) {
    const r = data.relawan.filter(function (x) { return x.id === idR; })[0], c = r.hari[iso], box = $('jxAksi'), ada = c.adaJadwal; box.style.display = 'block';
    box.innerHTML = '<div style="font-weight:700;">' + esc(r.nama) + ' <span style="font-weight:500;color:var(--color-text-muted);">· ' + esc(r.divisi) + ' · ' + tglPanjang(iso) + '</span></div>' +
      (ada && c.statusMasuk && c.statusMasuk !== 'BELUM' ? '<div style="font-size:12px;color:#b26a00;margin-top:4px;">Relawan ini sudah absen pada tanggal itu. Mengubah jadwal tidak mengubah jam absen; gunakan Koreksi Presensi untuk koreksi absen.</div>' : '') +
      '<div class="filter-bar" style="margin-top:8px;"><label style="font-size:12px;">Jam masuk <input type="time" id="jxJamM" value="' + (hm(c.jamMasuk) || '08:00') + '"></label><label style="font-size:12px;">Jam pulang <input type="time" id="jxJamP" value="' + (hm(c.jamPulang) || '16:00') + '"></label><input id="jxCat" maxlength="200" placeholder="Catatan (opsional)" value="' + esc(c.catatan || '') + '" style="' + inp + 'flex:1;min-width:140px;"></div>' +
      '<div><button class="btn-mini primary" id="jxSimpan" type="button">' + (ada ? 'Ubah Jadwal' : 'Buat Jadwal') + '</button> ' + (ada ? '<button class="btn-mini" id="jxHapus" type="button" style="color:var(--color-danger);">Hapus</button> ' : '') + '<button class="btn-mini" id="jxBatal" type="button">Batal</button></div>';
    $('jxBatal').addEventListener('click', function () { box.style.display = 'none'; });
    $('jxSimpan').addEventListener('click', async function () {
      const jm = $('jxJamM').value, jp = $('jxJamP').value, cat = $('jxCat').value.trim(); if (!jm || !jp) { $('jxPesan').style.color = '#c0392b'; $('jxPesan').textContent = 'Jam masuk dan jam pulang wajib diisi.'; return; }
      try { if (ada) await api('ubahJadwalIndividu', { idAbsensi: c.idAbsensi, jamMasuk: jm, jamPulang: jp, catatan: cat }); else await api('buatJadwalIndividu', { idOperasional: c.idOperasional, idRelawan: r.id, jamMasuk: jm, jamPulang: jp, catatan: cat });
        $('jxPesan').style.color = '#2e7d32'; $('jxPesan').textContent = 'Jadwal tersimpan.'; box.style.display = 'none'; await muatData(); } catch (err) { $('jxPesan').style.color = '#c0392b'; $('jxPesan').textContent = err.message || 'Gagal menyimpan.'; }
    });
    if ($('jxHapus')) $('jxHapus').addEventListener('click', async function () {
      if (!confirm('Hapus jadwal ' + r.nama + ' pada ' + tglPanjang(iso) + '?')) return;
      try { await api('hapusJadwalIndividu', { idAbsensi: c.idAbsensi }); $('jxPesan').style.color = '#2e7d32'; $('jxPesan').textContent = 'Jadwal dihapus.'; box.style.display = 'none'; await muatData(); } catch (err) { $('jxPesan').style.color = '#c0392b'; $('jxPesan').textContent = err.message || 'Gagal menghapus.'; }
    });
    box.scrollIntoView({ block: 'nearest' });
  }

  // ---------------- jadwal otomatis lama (satu kali: dijadikan penugasan lalu dimatikan) ----------------
  async function muatOto() {
    const k = $('jbOto');
    try {
      const s = await api('getStatusJadwalOtomatis');
      if (s.otomatisAktif) {
        k.style.borderLeft = '4px solid #e65100';
        k.innerHTML = '<b>Jadwal otomatis per divisi masih AKTIF.</b> Jadwal kini hanya dari penugasan. ' + (s.perluDimigrasi ? '<b>' + s.perluDimigrasi + '</b> jadwal akan dijadikan penugasan per relawan (jam dan aturan tanggal sama persis) lalu jadwal otomatis dimatikan.' : 'Tidak ada jadwal yang bergantung padanya; aman dimatikan.') + '<div style="margin-top:8px;"><button class="btn-mini primary" id="jbOtoMatikan" type="button">Jadikan penugasan &amp; matikan jadwal otomatis</button> <span id="jbOtoPesan" style="margin-left:8px;"></span></div>';
        $('jbOtoMatikan').addEventListener('click', async function () {
          if (!confirm('Matikan jadwal otomatis per divisi?\n\nSetiap jadwal yang sekarang berasal dari pengaturan divisi dijadikan penugasan per relawan dengan jam yang sama.')) return;
          const p = $('jbOtoPesan'); p.textContent = 'Memproses…';
          try { const h = await api('matikanJadwalOtomatis', { konfirmasi: true }); await muatOto(); const q = $('jbOtoPesan'); if (q) { q.style.color = '#2e7d32'; q.textContent = h.sudahMati ? 'Sudah mati sebelumnya.' : 'Selesai: ' + h.dibuat + ' jadwal dijadikan penugasan.'; } } catch (err) { p.style.color = '#c0392b'; p.textContent = err.message || 'Gagal.'; }
        });
      } else {
        k.style.borderLeft = '4px solid #2e7d32';
        k.innerHTML = '<b>Jadwal hanya dari penugasan.</b> Jadwal otomatis per divisi sudah dimatikan. <button class="btn-mini" id="jbOtoHidup" type="button" style="margin-left:8px;">Hidupkan kembali (darurat)</button> <span id="jbOtoPesan" style="margin-left:8px;"></span>';
        $('jbOtoHidup').addEventListener('click', async function () { if (!confirm('Hidupkan kembali jadwal otomatis per divisi?')) return; try { await api('hidupkanJadwalOtomatis'); await muatOto(); } catch (err) { alert(err.message || 'Gagal.'); } });
      }
    } catch (err) { k.innerHTML = '<span style="color:#c0392b;">' + esc(err.message || 'Gagal memeriksa status.') + '</span>'; }
  }

  // ---------------- pemasangan ----------------
  const hariIni = isoLokal(new Date()); $('jxAwal').value = hariIni; W.tanggal = hariIni; pasangKartu(); gambarJadwal();
  ['jxMode', 'jxAwal', 'jxDivisi'].forEach(function (i) { $(i).addEventListener('change', muatData); }); $('jxStatus').addEventListener('change', function () { if (data) renderData(); });
  $('jxTbody').addEventListener('click', function (e) { const c = e.target.closest('td[data-pilih]'); if (c && data) bukaAksi(c.dataset.r, c.dataset.t); });
  async function init() {
    if (mulai) return; mulai = true;
    try { opsi = await api('getOpsiJadwalBaru'); isiOpsi(); } catch (err) { const k = $('jwKartu'); if (k) k.innerHTML = '<div class="admin-stat-card" style="padding:14px;color:#c0392b;">' + esc(err.message || 'Gagal memuat pilihan.') + '</div>'; }
    muatData(); muatOto();
  }
  document.querySelectorAll('[data-panel="panelShift"]').forEach(function (t) { t.addEventListener('click', function () { setTimeout(init, 50); }); });
})();
