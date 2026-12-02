# Catatan Perubahan

## 2 Des 2026 (sore) — Paket 37: kuota libur per giliran (semua divisi) + bundel gabungan
- **Kuota libur per giliran** (SIMSDM → Pergiliran → Pengaturan): untuk **setiap divisi**, termasuk divisi yang biasanya selalu masuk (mis. Distribusi), Admin dapat memilih **Otomatis** (mengikuti dana dan standar pita, bawaan), **Maksimal N** (libur tidak lebih dari N orang), atau **Tepat N** (libur N orang bila memungkinkan). Satu giliran = satu hari kerja dalam rencana. Pemilihan siapa yang libur tetap adil (giliran), koordinator dan kepala tetap tidak diliburkan, dan hanya yang belum absen yang bisa diliburkan.
- Rencana Pergiliran menampilkan lencana "kuota Admin: tepat N / maks. N" dan peringatan bila jumlah libur mengikuti kuota, bukan dana. Validasi memberi peringatan (bukan penolakan) bila libur manual melebihi kuota.
- Disimpan di Script Properties (`PERG_KUOTA`), tanpa sheet atau tabel baru. Tanpa kuota, hasil perhitungan **sama persis** dengan sebelumnya.
- Server baru bernomor `2026-12-02d`. Fungsi baru: `getKuotaPergiliranAdmin`, `simpanKuotaPergiliran`.
- **Bundel gabungan:** satu paket berisi seluruh kode server dan seluruh repositori (Paket 25 sampai 37) dan satu panduan deploy dari awal.

---
## 2 Des 2026 (sore) — Paket 36: rapi di semua halaman dan animasi halus
- **Audit HP otomatis** pada 87 halaman (relawan, koordinator, pengelola, PIC, Admin dan semua panelnya) di lebar 320 / 360 / 390 / 412 / 768 px. Hasil akhir: tidak ada halaman melebar ke samping, tidak ada teks di bawah 12 px, tidak ada galat JavaScript.
- **Halaman koordinator** (Jadwal Relawan, Monitoring Kehadiran, Pembagian Tugas, Laporan & Kendala, Pengajuan Kebutuhan, Retur Barang): tombol, kolom isian, dan pilihan yang tadinya tampil polos bawaan peramban kini bergaya seperti portal lain.
- **Admin:** formulir Master Lokasi tidak lagi keluar layar; grafik Beranda bertumpuk di HP; tabel lebar bisa digeser di dalam kartunya (Hak Akses, Master Tarif, dsb.); angka ikhtisar terbaca di atas foto; koma nyasar pada sapaan dihapus.
- **Bilah atas di HP sempit** (320–360 px): tombol pengaturan tidak lagi terdorong keluar layar.
- **Sasaran sentuh** minimal 38–40 px pada tombol tutup menu, avatar, "Kembali", tab, dan tombol kecil; teks minimal 12 px.
- **Toast galat** tidak tertutup bilah bawah dan tidak pernah menampilkan pesan teknis (bahkan bila Kamus belum selesai dimuat).
- **Animasi halus:** isi halaman masuk berurutan, riak cahaya saat mengetuk tombol, "Memuat..." berdenyut, peralihan memudar antarhalaman, getar singkat (Android). Pengaturan Akun → **Animasi dan Getar → Kurangi** mematikan semuanya; pengaturan "kurangi gerakan" milik sistem juga dihormati.
- **Perbaikan lain:** halaman Pendataan 3B tidak lagi menampilkan logo sebesar layar; `push-notif.js` tidak lagi galat bila pustaka Firebase gagal dimuat.

---
## 2 Des 2026 (siang) — Paket 35
- **Shift Saya:** halaman jadwal relawan menjadi "Shift Saya" (shift berikutnya, jam buka presensi, daftar pekan ini dan berikutnya). Data dari aksi baru `getShiftSaya`; bila server belum diperbarui, halaman memakai cara lama.
- **Antrean tindakan terpadu (Admin):** pengajuan, pendaftaran menunggu, pergiliran diajukan, dan masalah data dalam satu kartu; Setujui pengajuan langsung dari kartu (dua ketukan). Lencana angka pada ubin Beranda.
- **Kesehatan sistem:** Pengaturan > Sambungan Sistem menampilkan lima pemeriksaan (ruang spreadsheet, pemicu, kuota surel, galat server, berkas kode).
- **Notifikasi dikelompokkan:** Hari ini / Kemarin / 7 hari terakhir / Lebih lama (relawan dan Admin).
- **Bilah bawah untuk relawan** (Beranda, Presensi, Shift, Notifikasi, Menu) dan **Kamus pesan** untuk semua halaman: pesan teknis diganti kalimat biasa.
- **Pemulihan isian:** isian teks yang belum terkirim disimpan di perangkat 12 jam dan bisa dipulihkan (bukan sandi/PIN/NIK).
- **SIRAGA:** tab panjang dikelompokkan; perbaikan galat JavaScript lama pada halaman SIRAGA relawan.
- **34e — fungsi lama dipensiunkan:** `koreksiHariShiftMalamAdmin` dan `aturAturanHariHadirAdmin` (dan rute orphan `updateProfilRelawan`) dihapus; gantinya Koreksi Kehadiran (34c).
- Tidak dikerjakan sesuai permintaan: animasi gerakan, umpan balik ketukan, perbaikan tanggal absensi tergeser.

---
## 2 Des 2026 — paket gabungan 30a, 34a–34c, 33
- **Tarif harian (30a):** angka "Tarif saat ini" dianggap tarif di PM 1.900–1.999 (83,3%), tidak lagi dipotong dua kali. Riwayat Pergiliran (1/7 hari). Buat Jadwal 3 langkah.
- **Satu sumber status instansi (34b):** SIPENDOK membaca status instansi dan PIC dari SIPANDU. Layar Pengaturan > Sambungan Sistem.
- **Satu definisi alfa, Papan Kehadiran, Koreksi Kehadiran (34c):** alfa hanya setelah jendela presensi berakhir; Periksa Masalah baca-saja; koreksi dengan pratinjau, alasan, dan Batalkan.
- **Tampilan (33):** Beranda sebagai pusat (pencarian menu, 11 ubin), 12 grup menu (menu lama disembunyikan, tidak dihapus), bilah bawah di HP, Pusat Bantuan, Tentang aplikasi; kolom isian 16 px, tabel lebar menjadi kartu, umpan balik ketukan; tanpa zoom di portal PIC.
- **Pembaruan otomatis (33a):** `versi.json` + pemeriksa versi (tiga tingkat, aman saat presensi/isian, kill switch). Service worker v3.
- **Workflow (33b–33d):** W1 Periksa, W2 Terbitkan Web, W3 Paket Apps Script, W4 Kembalikan, W5 Bangun APK, W6 Buat Kunci APK; cangkang APK di `apk/`.

---

## [Unreleased] — 2026-09-21/22

### Added — Roster-First Attendance (paralel, opt-in)
- `Roster.gs`, `AbsensiV2.gs`, `MigrasiRosterV2.gs`, `RekapV2.gs`
- Sheet baru `03_DATA_ABSENSI_V2`
- Hook otomatis pembuatan roster di Kalender.gs/Shift.gs

### Added — Master Tarif & Fondasi Penggajian (backend/database saja, TANPA UI)
- `MasterTarif.gs` — sheet baru `31_MASTER_TARIF`
- Hook auto-populate saat periode dibuat (Periode.gs: `addPeriode`)
- `getRekapPenggajian_` — reuse `getRekapDuaMinggu` existing, digabung dengan tarif

### Added — Pengajuan Ketidakhadiran (alur persetujuan BARU)
- `PengajuanKetidakhadiran.gs` — sheet baru `32_PENGAJUAN_KETIDAKHADIRAN`
- Alur MENUNGGU → DISETUJUI/DITOLAK/DIBATALKAN
- Saat DISETUJUI: memperbarui STATUS_KEHADIRAN di roster V2 (03_DATA_ABSENSI_V2) untuk setiap tanggal dalam rentang
- Upload dokumen pendukung (gambar/PDF) ke Drive
- Notifikasi ke relawan saat diproses
- **BEDA dari `ajukanIzinSakit()` lama** (Absensi.gs) — fungsi lama TIDAK dihapus/diubah, tapi tidak lagi dipakai alur baru ini

### Unchanged (dipertahankan penuh)
- `Absensi.gs` (submitAbsensi, getRekapHarian, dst — versi lama)
- Seluruh UI relawan/Admin existing — endpoint baru belum dipasang ke UI

Lihat `SIPRES_SPPG_JEUNGJING_AUDIT_TEST_DEPLOY.md` untuk detail lengkap.
