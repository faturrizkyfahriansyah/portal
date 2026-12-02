# Cangkang APK SPPG Jeungjing

APK tipis (WebView) yang membuka portal dari alamat web. Tidak membundel berkas portal; pembaruan tampilan sampai tanpa memasang ulang APK.
Dibangun oleh GitHub Actions (W5 Bangun APK), ditandatangani kunci dari GitHub Secrets (W6 Buat Kunci APK). Lihat Panduan Deploy bagian APK.

Hanya bila isi folder ini berubah (izin, ikon, nama, alamat, perilaku WebView) APK perlu dibangun ulang dan dibagikan lagi.
Tidak ada jembatan JavaScript; kamera dan lokasi hanya diberikan kepada alamat portal sendiri; tautan lain dibuka di aplikasi luar.
