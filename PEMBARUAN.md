# 📌 PEMBARUAN PROYEK

## Jejak Perang: Detektif Sumber WW2

---

### 🔄 Pembaruan 1: Progressive Web App (PWA) Implementation

**Tanggal:** 09 Desember 2026

#### Daftar Pembaruan

| No | Komponen | Deskripsi |
|----|----------|-----------|
| 1 | `sw.js` | **Ditambahkan** - Service Worker baru untuk implementasi PWA dengan caching assets untuk akses offline |
| 2 | `manifest.webmanifest` | **Ditambahkan** - Web App Manifest untuk menjadikan aplikasi installable di perangkat |
| 3 | `index.html` | **Diupdate** - Menambahkan meta tag PWA (manifest, theme-color, description) dan ikon Apple Touch |
| 4 | `assets/icons/` | **Ditambahkan** - Direktori ikon dengan file icon-192.png, icon-512.png, maskable-512.png, apple-touch-icon.png |

#### Fitur yang Ditambahkan

✅ **Service Worker** (`sw.js`)
- Caching semua assets penting (HTML, CSS, JS, data)
- Caching eksternal (Leaflet CSS, Google Fonts)
- Support offline mode untuk seluruh aplikasi
- Network-first strategy untuk konten dinamis
- Cache-first strategy untuk aset statis
- Auto-update cache saat ada versi baru

✅ **Web App Manifest**
- Aplikasi dapat di-install di desktop/mobile
- Dukungan full-screen mode (standalone)
- Theme color dan background color sesuai tema vintage
- Ikon responsif untuk berbagai ukuran layar

✅ **Meta Tag PWA**
- `theme-color`: #F2EAD8 (warna parchment)
- `background-color`: #F2EAD8
- `description`: Ringkasan aplikasi untuk SEO
- Apple-specific meta tags untuk iOS

✅ **Ikon Aplikasi**
- `icon-192.png` (Android)
- `icon-512.png` (Android launcher)
- `maskable-512.png` (adaptive icon dengan masked shape)
- `apple-touch-icon.png` (iOS Home Screen)
- `apple-touch-icon-120.png` (iOS specific size)

#### Manfaat Bagi Pengguna

1. **Akses Offline**: Pengguna dapat mengakses seluruh konten (timeline, kasus, kuis) tanpa koneksi internet
2. **Installable**: Diinstall seperti aplikasi native di Android/iOS
3. **Lebih Cepat**: Load pertama dan berikutnya lebih cepat karena assets sudah ter-cache
4. **Home Screen Shortcut**: Bisa ditambahkan ke layar utama dengan ikon khusus

#### Cara Menggunakan

**Di Chrome/Android:**
1. Buka `index.html` di browser Chrome
2. Klik ikon share -> "+" atau "Add to Home screen"
3. Aplikasi akan ter-install di home screen

**Di iOS Safari:**
1. Buka `index.html` di Safari
2. Klik tombol "Share" -> "Add to Home Screen"
3. Aplikasi akan ter-install di home screen

#### Pengujian

Untuk menguji Service Worker:
```javascript
// Buka Developer Tools -> Application -> Service Workers
//cek status register dan cache yang tersimpan
```

---

### 📋 Catatan Penting

- Service Worker hanya bekerja pada server (tidak untuk file:// lokal)
- Untuk pengujian offline, gunakan `http-server` atau `live-server`
- Setiap pembaruan akan otomatis mengganti cache lama

---

### 🔄 Pembaruan 3: Progress Dashboard & Per-Fase Achievement System

**Tanggal:** 09 Desember 2026

#### Daftar Pembaruan
| No | Komponen | Deskripsi |
|----|----------|-----------|
| 1 | `assets/js/progress-dashboard.js` | **Ditambahkan** - Class ProgressDashboard untuk menghitung dan menampilkan progres per fase, statistik kasus, dan akurasi kuis |
| 2 | `index.html` | **Diupdate** - Menambahkan tombol "Lihat Dashboard Progres" di halaman menu utama |
| 3 | `assets/js/app.js` | **Diupdate** - Menambahkan event listener untuk membuka modal dashboard progres |
| 4 | `assets/css/style.css` | **Diupdate** - Menambahkan styling untuk dashboard cards, stat cards, timeline nodes, serta modal overlay |

#### Fitur yang Ditambahkan
✅ **Progress Dashboard Modal**
- Tampilan modal dengan 3 bagian utama:
  - **Phase Cards**: Kartu untuk setiap fase (1-5) yang menunjukkan status selesai/belum selesai
  - **Stat Cards**: Tiga kartu statistik (tingkat selesai kasus, akurasi kuis, skor kuis)
  - **Timeline Nodes**: Timeline visual dengan lingkaran ber angka fase
- Tombol close (✕) di pojok kanan atas
- Transisi halus dengan efek scale dan backdrop blur
- Dukungan dark mode

✅ **Phase Completion Tracking**
- Setiap fase memiliki kartu yang menunjukkan:
  - Nomor fase (ikon batu)
  - Judul fase
  - Periode sejarah
  - Progress bar
  - Status: "✅ Selesai" atau "⏳ Belum Terselesaikan"

✅ **Statistics Cards**
- **Completion Rate**: Persentase kasus yang selesai
- **Literacy Accuracy**: Persentase jawaban kuis yang benar
- **Quiz Score**: Skor akhir kuis (maks 100)

✅ **Interactive Timeline**
- Timeline horizontal dengan 5 node
- Node aktif berwarna cerah, node tidak aktif lebih gelap
- Hover effect pada semua elemen

---

### 🔄 Pembaruan 4: Perbaikan Menyeluruh Fitur Lanjutan (Timeline 3D, Animasi, AR, Voice & Comparison)

**Tanggal:** 14 Desember 2026

**Status:** ✅ Selesai dan teruji end-to-end di desktop serta mobile

#### Ringkasan

Seluruh fitur pada halaman **Fitur Lanjutan** (`page-advanced`) sebelumnya tidak dapat digunakan. Penyebabnya berlapis: routing kartu mengarah ke halaman yang tidak terdaftar, modul gagal dimuat karena error JavaScript, URL CDN Three.js salah, kontrol animasi berada di luar panel, dan beberapa tombol memanggil fungsi yang tidak ada. Pembaruan ini memperbaiki akar masalah tersebut, menulis ulang empat modul utama, lalu menguji setiap fitur di browser sungguhan.

#### Daftar Pembaruan

| No | Komponen | Deskripsi |
|----|----------|-----------|
| 1 | `index.html` | **Diupdate** - Kartu fitur memakai `data-feature` (bukan `data-page`), controller fitur lanjutan dirapikan, panel detail baru, tombol tutup tiap panel, pemilih kasus Comparison, favicon, dan perbaikan layout mobile |
| 2 | `assets/js/app.js` | **Diupdate** - Menambahkan dukungan halaman `page-advanced` pada router, mengekspos `AppState` untuk dashboard, dan memperbaiki pemanggilan audio dashboard (`playUI` → `playClick` dengan guard) |
| 3 | `assets/js/timeline-3d.js` | **Ditulis ulang** - Loader Three.js `0.152.2` dengan CDN cadangan, inisialisasi lazy, 5 penanda fase, tube timeline, grid, rotasi drag, zoom scroll, klik penanda (raycast), panel detail, kontrol putar/reset, resize observer, dan pesan kegagalan WebGL |
| 4 | `assets/js/timeline-animation.js` | **Ditulis ulang** - Memperbaiki syntax error fatal; kini memiliki stage per fase, progress bar, kontrol lengkap, pemilih kecepatan, rail fase, dan pembersihan listener |
| 5 | `assets/js/ar-module.js` | **Ditulis ulang** - Mode kamera nyata (`getUserMedia`), overlay pemindai, QR otomatis (`BarcodeDetector`) atau manual, panel hologram dokumen, mode demo, serta pelepasan stream kamera yang aman |
| 6 | `assets/js/voice-narration.js` | **Ditulis ulang** - Panel narasi dengan pemilih fase, pemilih suara, pengatur kecepatan, kontrol putar/jeda/lanjut/stop, penyorotan kalimat, progress bar, dan fallback suara |
| 7 | `assets/js/timeline-comparison.js` | **Diupdate** - Menambahkan `renderCaseComparison(caseId, container)` untuk menampilkan hingga 3 sumber dari satu kasus, lengkap dengan bias, konteks, dan kutipan |
| 8 | `assets/css/style.css` | **Diupdate** - Styling stage animasi, panel Voice Narration, AR launcher/kamera/hologram, header Comparison responsif, `scroll-margin` panel detail, tombol nonaktif, dan perbaikan overflow mobile |
| 9 | `sw.js` | **Diupdate** - Cache dinaikkan ke `v1.2.0`, seluruh modul fitur lanjutan masuk daftar cache, dan Three.js jsDelivr masuk cache eksternal |

#### Perbaikan Bug Utama

1. **Timeline 3D blank total** — `new THREE.Clock()` dipanggil saat file dimuat, sebelum Three.js tersedia. Inisialisasi dipindahkan ke dalam `init()` secara lazy.
2. **URL Three.js 404** — `cdnjs.cloudflare.com/ajax/libs/three.js/r152/three.min.js` tidak tersedia. Diganti ke `three@0.152.2` dari jsDelivr dengan unpkg/cdnjs sebagai cadangan.
3. **Data arsip tidak terbaca** — `ARCHIVE_DATA` dideklarasikan dengan `const`, sehingga bukan properti `window`. Semua modul kini memakai lookup global yang aman.
4. **Halaman blank saat kartu diklik** — Kartu memakai `data-page` menuju halaman yang tidak ada di router, sehingga router menyembunyikan semua halaman. Diganti dengan `data-feature`.
5. **Animasi gagal dimuat** — `timeline-animation.js` memiliki syntax error fatal. Modul ditulis ulang.
6. **Kontrol animasi di luar panel** — Tombol play dirender di tempat lain. Kini seluruh kontrol berada di dalam panel animasi.
7. **Tombol demo AR tidak berfungsi** — Memanggil `showARDemo()` yang tidak ada. Diganti dengan `ARModule.showDemo()`.
8. **Dashboard error** — Memanggil `ArchiveAudio.playUI()` yang tidak tersedia. Diganti `playClick()` dengan pengecekan fungsi.
9. **Progress Voice mundur saat “Lanjut”** — Estimasi progress di-reset ke nol. Kini resume melanjutkan dari rasio terakhir.
10. **Layout mobile melebar** — Halaman Fitur Lanjutan memiliki lebar 884px pada layar 390px. Kontainer flex diberi `width: 100%` dan `min-width: 0`, grid dibuat `width: 100%`.
11. **404 favicon** — Ditambahkan ikon PWA sebagai favicon.
12. **Panel tertutup navbar** — Ditambahkan `scroll-margin-top` pada panel detail.

#### Fitur yang Sekarang Berfungsi

✅ **Timeline 3D**
- Kanvas Three.js tampil dan merender 5 fase sejarah.
- Garis waktu berbentuk tube, grid lantai, dan label fase berbasis canvas.
- Rotasi dengan drag, zoom dengan scroll.
- Klik penanda fase membuka panel informasi fase dan peristiwa.
- Tombol **Putar Animasi** dan **Reset**.
- Resize observer menjaga kanvas tetap proporsional.
- Pesan jelas bila WebGL atau CDN tidak tersedia.

✅ **Animasi Garis Waktu**
- Stage fase berisi judul, periode, ringkasan, dan 3 peristiwa kunci.
- Progress bar berjalan otomatis saat panel dibuka.
- Kontrol **sebelumnya, jeda/putar, berikutnya, ulangi**.
- Pemilih kecepatan **0.75×, 1×, 1.5×, 2×**.
- Rail 5 fase yang bisa diklik dan status fase aktif/terlewati.
- Jeda benar-benar membekukan progress; tidak ada listener menumpuk saat panel dibuka berulang.

✅ **Augmented Reality**
- Kamera aktif melalui `getUserMedia` (memprioritaskan kamera belakang bila tersedia) dengan izin pengguna.
- Video live dengan overlay bingkai pemindai, crosshair, scanline, dan label status.
- Pemindaian QR otomatis bila `BarcodeDetector` tersedia; tersedia juga tombol **Pindai Rekonstruksi** manual.
- Panel hologram menampilkan judul dokumen, tanggal, lokasi, dan ringkasan peristiwa.
- **Mode Demo** tanpa kamera untuk perangkat yang tidak mendukung.
- Tombol **Hentikan Kamera** mematikan track dan melepas perangkat.
- Penanganan izin ditolak, kamera tidak ditemukan, kamera dipakai aplikasi lain, dan konteks non-HTTPS.

✅ **Voice Narration**
- Pemilih 5 fase sejarah.
- Pemilih suara yang tersedia di perangkat.
- Pengatur kecepatan 0.6×–1.5×.
- Kontrol **Putar, Jeda, Lanjut, Stop** dengan status SIAP/MEMBACA/DIJEDA/SELESAI.
- Penyorotan kalimat yang sedang dibaca dan progress bar.
- Bila suara Bahasa Indonesia belum terpasang, panel memberi petunjuk penambahan suara dan tidak memaksa suara asing untuk teks Indonesia.

✅ **Timeline Comparison**
- Menampilkan 2–3 sumber sejarah dari kasus yang dipilih.
- Setiap kartu memuat sumber, bias, konteks, dan kutipan.
- Dropdown untuk berganti kasus tanpa memuat ulang halaman.

✅ **Gamifikasi**
- Tombol **Lihat Progres** membuka dashboard progres yang sudah ada.
- Level, XP, jumlah lencana, dan dashboard modal terhubung dengan data `AppState`.

#### Pengujian

Pengujian dilakukan dengan Chrome headless melalui Playwright, termasuk simulasi kamera dan viewport mobile 390×844.

| Fitur | Hasil |
|-------|-------|
| Timeline 3D | Kanvas tampil, 5 fase ter-render, klik penanda membuka panel informasi |
| Animasi Garis Waktu | 5 fase, 3 peristiwa per fase, progress 32,7% setelah 1,8 detik |
| Jeda animasi | Progress tetap (37,0% → 37,0%) selama jeda |
| Next/Restart/Speed | Berpindah ke Fase 2, restart berjalan, kecepatan 2× berfungsi |
| Voice Narration | 5 fase, 15 kalimat, transisi MEMBACA → DIJEDA → MEMBACA → SIAP |
| AR kamera | Video 1280×720, 1 track aktif, status kamera tampil |
| AR pemindaian | Hologram muncul setelah pemindaian, judul dokumen sesuai data |
| AR stop | Kamera berhenti dan kembali ke launcher |
| Comparison | 3 kartu sumber, ganti kasus berhasil |
| Gamifikasi | Dashboard modal terbuka |
| Mobile 390px | Tidak ada overflow horizontal, stage AR 342×428 |
| Error JavaScript | Tidak ada |

#### Cara Menggunakan

1. Jalankan aplikasi melalui server lokal, misalnya `python -m http.server 8765`, lalu buka `http://localhost:8765`.
2. Lakukan **hard refresh** sekali (`Ctrl + Shift + R`) agar service worker memakai cache `v1.2.0`.
3. Masuk ke **Menu Utama → Fitur Lanjutan**.
4. Pilih kartu fitur yang ingin dibuka:
   - **Timeline 3D**: drag untuk memutar, scroll untuk zoom, klik penanda fase.
   - **Animasi Garis Waktu**: animasi langsung berjalan; gunakan kontrol untuk jeda dan berpindah fase.
   - **Augmented Reality**: pilih **Aktifkan Kamera** lalu izinkan akses, atau pilih **Mode Demo**.
   - **Voice Narration**: pilih fase, suara, dan kecepatan, lalu tekan **Putar Narasi**.
   - **Timeline Comparison**: pilih kasus dari dropdown.
   - **Gamifikasi**: tekan **Lihat Progres**.
5. Gunakan tombol **✕ Tutup** pada setiap panel untuk menghentikan fitur dan kembali ke daftar kartu.

#### Catatan Penting

- Three.js dimuat dari CDN pada pemuatan pertama, setelah itu tersimpan di cache service worker. Diperlukan koneksi internet saat pertama kali membuka Timeline 3D.
- Kamera hanya bekerja pada **HTTPS atau localhost** dan memerlukan izin browser.
- Suara Bahasa Indonesia bergantung pada voice yang terpasang di sistem. Di Windows, tambahkan melalui **Settings → Time & Language → Speech → Add voices**.
- Service worker menggunakan strategi cache-first untuk JavaScript. Bila tampilan masih versi lama, lakukan hard refresh atau hapus cache situs.
- Tidak ada dependensi npm baru; satu-satunya pustaka eksternal tambahan adalah Three.js dari CDN.

---

### 🔜 Pembaruan Selanjutnya (Rencana)

Berikutnya akan ditambahkan:
1. **Export Results** - Unduh laporan investigasi sebagai PDF atau gambar.
2. **AR Marker Nyata** - Integrasi penanda/QR arsip yang benar-benar terhubung ke basis data dokumen.
3. **Penyempurnaan Voice Narration** - Deteksi otomatis suara Indonesia dan panduan instalasi suara di dalam panel.
4. **Penyempurnaan Mode Kolaboratif** - Sinkronisasi sesi dan kursor peserta secara real-time.

---

### ✅ Status Fitur Lanjutan

- [x] **Timeline 3D:** Selesai (`assets/js/timeline-3d.js`)
- [x] **Animasi Garis Waktu:** Selesai (`assets/js/timeline-animation.js`)
- [x] **Augmented Reality:** Selesai, termasuk kamera dan mode demo (`assets/js/ar-module.js`)
- [x] **Voice Narration:** Selesai (`assets/js/voice-narration.js`)
- [x] **Timeline Comparison:** Selesai (`assets/js/timeline-comparison.js`)
- [x] **Gamifikasi & Dashboard:** Terhubung (`assets/js/gamification.js`, `assets/js/progress-dashboard.js`)
- [x] **Routing Fitur Lanjutan:** Selesai (`index.html`, `assets/js/app.js`)
- [x] **Cache PWA:** Diperbarui ke `v1.2.0` (`sw.js`)

---

### ✅ Status PWA (Progressive Web App) - TAMBAHAN:
- [x] **Service Worker:** Selesai (`sw.js` - Caching assets untuk akses offline)
- [x] **Web App Manifest:** Selesai (`manifest.webmanifest` - Installable di perangkat)
- [x] **Ikon Aplikasi:** Selesai (`assets/icons/` - PNG 192x192, 512x512, maskable)
- [x] **Meta Tag PWA:** Selesai (theme-color, description, Apple icons di `index.html`)

---

### 📋 Catatan Penting

- Service Worker hanya bekerja pada server (tidak untuk file:// lokal)
- Untuk pengujian offline, gunakan `http-server` atau `live-server`
- Setiap pembaruan akan otomatis mengganti cache lama
- Progress Dashboard menggunakan data dari `window.AppState.completedCases`, `window.AppState.quizScore`, dan `window.AppState.quizAnswers`