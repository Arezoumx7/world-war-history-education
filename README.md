# Jejak Perang: Detektif Sumber WW2

Aplikasi web interaktif untuk pembelajaran sejarah Perang Dunia II dan literasi sumber sejarah. Pengguna berperan sebagai peneliti arsip baru di Balai Arsip Perang: membaca garis waktu, memeriksa dokumen yang saling bertentangan, menilai kredibilitas sumber, lalu menguji pemahaman melalui kuis.

Proyek ini sepenuhnya statis (HTML, CSS, JavaScript) dan dapat dijalankan tanpa proses build.

## Fitur Utama

- **Mode Jelajah**: garis waktu 5 fase, catatan arsip, ilustrasi lokal, referensi per fase, dan peta Leaflet dengan filter peristiwa.
- **Mode Detektif Sumber**: 5 kasus investigasi, kartu sumber 3D, tabel perbandingan, slider kredibilitas, alasan wajib, dan putusan sejarawan.
- **Mode Kuis**: 10 soal pilihan ganda, masing-masing dengan ilustrasi sendiri dan keterangan gambar (`imageTitle`), umpan balik instan, jawaban terkunci setelah dipilih, serta pembahasan di halaman skor.
- **Progres & Skor**: progres global berbobot (Jelajah 20%, Kasus 40%, Kuis 40%), rincian skor kasus, lencana, dan rekomendasi personal.
- **Audio prosedural**: efek ketikan, klik, kartu, benar/salah, serta suara latar (ambient: dengung rendah dan desir angin yang sangat pelan) menggunakan Web Audio API tanpa berkas MP3. Ambient mulai setelah interaksi pertama, berhenti saat tombol mute ditekan atau tab disembunyikan, dan mengikuti preferensi mute yang tersimpan.
- **Aksesibilitas**: skip link, landmark, fokus yang terlihat, navigasi keyboard, pengumuman status, dukungan `prefers-reduced-motion`, dan label ARIA pada kontrol interaktif.
- **Aset lokal**: Leaflet, ilustrasi fase, ikon, dan favicon disimpan di repositori. Peta dasar tetap memerlukan koneksi internet; jika tile gagal dimuat, aplikasi menampilkan status dan konten lain tetap dapat digunakan.

## Menjalankan Proyek

Cara paling aman adalah memakai server lokal:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

Alternatif: gunakan ekstensi Live Server di VS Code, `npx http-server`, atau buka `index.html` langsung. Membuka file langsung umumnya berfungsi, tetapi server lokal lebih konsisten untuk pemuatan aset, Service Worker (PWA), dan `localStorage`.

## Progressive Web App (PWA) & Fitur Lanjutan

Proyek ini mendukung **Progressive Web App** sehingga dapat:
- **Di-install** di desktop/mobile seperti aplikasi native (`manifest.webmanifest`)
- **Diakses offline** menggunakan Service Worker (`sw.js`)
- **Load lebih cepat** karena aset inti sudah ter-cache di browser
- **Home Screen Shortcut** dengan ikon khusus (`assets/icons/`)

Fitur lanjutan yang tersedia di menu **Fitur Lanjutan** (`#page-advanced`):
- Timeline 3D (`assets/js/timeline-3d.js`)
- Timeline Animation (`assets/js/timeline-animation.js`)
- AR Mode (`assets/js/ar-module.js`)
- Voice Narration (`assets/js/voice-narration.js`)
- Timeline Comparison (`assets/js/timeline-comparison.js`)
- Progress Dashboard & Gamification (`assets/js/progress-dashboard.js`, `assets/js/gamification.js`)
- Mode Kolaboratif (`assets/js/collaborative-mode.js`)
- Dark Mode toggle (`#btn-dark-mode`)

Lihat `PEMBARUAN.md` dan `USER_GUIDE.md` untuk detail fitur tambahan.

## Struktur Direktori

```text
Projek_Tekmul_Akhit/
├── index.html                  # Antarmuka web utama (+ PWA meta tags)
├── manifest.webmanifest        # Web App Manifest untuk PWA
├── sw.js                       # Service Worker untuk caching & offline
├── PEMBARUAN.md                # Dokumentasi pembaruan fitur lanjutan & PWA
├── USER_GUIDE.md               # Panduan penggunaan fitur
├── README.md
├── PROJECT_CHECKLIST.md
├── LICENSE
└── assets/
    ├── css/
    │   ├── style.css
    │   └── map-improvements.css
    ├── js/
    │   ├── data.js             # fase, kasus, kuis
    │   ├── references.js       # referensi per fase dan per kasus
    │   ├── audio.js            # mesin audio Web Audio API
    │   ├── app.js              # state, navigasi, timeline, kasus, kuis, peta
    │   ├── timeline-3d.js
    │   ├── timeline-animation.js
    │   ├── ar-module.js
    │   ├── voice-narration.js
    │   ├── timeline-comparison.js
    │   ├── gamification.js
    │   ├── collaborative-mode.js
    │   └── progress-dashboard.js
    ├── icons/                  # ikon PWA (192, 512, maskable, Apple touch)
    ├── images/                 # ilustrasi fase (fase-N.svg), ilustrasi soal (quiz-NN.svg), favicon
    └── vendor/
        └── leaflet/            # Leaflet lokal + gambar kontrol
```

## Gambar Kuis

Setiap soal di `assets/js/data.js` memiliki tiga field gambar:

```js
imageTitle: "Insiden Jembatan Marco Polo (1937)",  // keterangan di bawah gambar
image: "assets/images/quiz-01.svg",                 // opsional
imageAlt: "Deskripsi gambar untuk pembaca layar."   // opsional, dipakai sebagai alt
```

- `imageTitle` selalu tampil bila ada. Awalan keterangan membedakan jenis gambar: "Ilustrasi Arsip" untuk gambar khusus soal, "Ilustrasi Fase N" untuk fallback.
- Bila `image` kosong atau gagal dimuat, aplikasi memakai `assets/images/fase-N.svg`. Bila itu juga gagal, gambar disembunyikan tetapi `imageTitle` tetap tampil.
- Untuk mengganti ilustrasi dengan foto arsip domain publik, taruh berkasnya di `assets/images/`, ubah `image`, dan catat sumber serta lisensinya di bagian "Catatan Data dan Hak Cipta". Sumber yang lazim: Wikimedia Commons, Library of Congress, US National Archives, dan Imperial War Museums (cek lisensi tiap berkas).

## Catatan Data dan Hak Cipta

- Seluruh ilustrasi fase (`fase-N.svg`) dan ilustrasi soal kuis (`quiz-NN.svg`) adalah gambar SVG orisinal yang dibuat untuk proyek ini, bukan foto atau reproduksi arsip asli. Setiap ilustrasi soal memuat catatan tersebut pada gambarnya.
- Teks sejarah disusun ulang untuk tujuan edukasi. Referensi bacaan tersedia di `assets/js/references.js` dan ditampilkan di dalam aplikasi.
- Peta memakai tile CARTO/OpenStreetMap dengan atribusi yang tampil di peta. Ketersediaan tile bergantung pada layanan eksternal.

## Pengujian

Pemeriksaan sintaks JavaScript:

```bash
node --check assets/js/app.js
node --check assets/js/audio.js
node --check assets/js/data.js
node --check assets/js/references.js
```

Smoke test manual yang disarankan:

1. Buka Mode Jelajah dan pastikan 5 fase, ilustrasi, dan referensi tampil.
2. Selesaikan satu kasus detektif; pastikan alasan minimal 30 karakter divalidasi dan skor kasus muncul.
3. Buka Mode Kuis dan pastikan tiap soal menampilkan gambar serta keterangan `imageTitle`. Jawab satu soal kuis, muat ulang halaman, lalu pastikan jawaban tetap terkunci dan skor tidak bertambah dua kali.
4. Buka halaman skor dan periksa pembahasan kuis.
5. Tekan tombol mute: suara latar harus berhenti dan kembali saat diaktifkan lagi. Uji navigasi keyboard, menu mobile, tombol mute, dan mode `prefers-reduced-motion`.

## Lisensi

MIT. Lihat `LICENSE`.
