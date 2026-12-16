# Jejak Perang: Detektif Sumber WW2

Aplikasi web interaktif untuk pembelajaran sejarah Perang Dunia II dan literasi sumber sejarah. Pengguna berperan sebagai peneliti arsip baru di Balai Arsip Perang: membaca garis waktu, memeriksa dokumen yang saling bertentangan, menilai kredibilitas sumber, lalu menguji pemahaman melalui kuis.

Proyek ini sepenuhnya statis (HTML, CSS, JavaScript) dan dapat dijalankan tanpa proses build.

## Fitur Utama

- **Mode Jelajah**: garis waktu 5 fase, catatan arsip, ilustrasi lokal, referensi per fase, dan peta Leaflet dengan filter peristiwa.
- **Mode Detektif Sumber**: 5 kasus investigasi, kartu sumber 3D, tabel perbandingan, slider kredibilitas, alasan wajib, dan putusan sejarawan.
- **Mode Kuis**: 10 soal pilihan ganda, umpan balik instan, jawaban terkunci setelah dipilih, serta pembahasan di halaman skor.
- **Progres & Skor**: progres global berbobot (Jelajah 20%, Kasus 40%, Kuis 40%), rincian skor kasus, lencana, dan rekomendasi personal.
- **Audio prosedural**: efek ketikan, klik, kartu, benar/salah, dan ambient menggunakan Web Audio API tanpa berkas MP3.
- **Aksesibilitas**: skip link, landmark, fokus yang terlihat, navigasi keyboard, pengumuman status, dukungan `prefers-reduced-motion`, dan label ARIA pada kontrol interaktif.
- **Aset lokal**: Leaflet, ilustrasi fase, ikon, dan favicon disimpan di repositori. Peta dasar tetap memerlukan koneksi internet; jika tile gagal dimuat, aplikasi menampilkan status dan konten lain tetap dapat digunakan.

## Menjalankan Proyek

Cara paling aman adalah memakai server lokal:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

Alternatif: gunakan ekstensi Live Server di VS Code, atau buka `index.html` langsung. Membuka file langsung umumnya berfungsi, tetapi server lokal lebih konsisten untuk pemuatan aset dan localStorage.

## Struktur Direktori

```text
world-war-history-education/
├── index.html
├── README.md
├── PROJECT_CHECKLIST.md
├── LICENSE
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── data.js          # fase, kasus, kuis
    │   ├── references.js    # referensi per fase dan per kasus
    │   ├── audio.js         # mesin audio Web Audio API
    │   └── app.js           # state, navigasi, timeline, kasus, kuis, peta
    ├── images/              # ilustrasi fase dan favicon
    └── vendor/
        └── leaflet/         # Leaflet lokal + gambar kontrol
```

## Cara Menambah Gambar Kuis

Simpan gambar di `assets/images/`, lalu tambahkan field `image` pada soal di `assets/js/data.js`:

```js
image: "assets/images/nama-file.jpg"
```

Soal tanpa field `image` akan memakai ilustrasi fase sebagai fallback.

## Catatan Data dan Hak Cipta

- Seluruh ilustrasi fase adalah gambar SVG orisinal yang dibuat untuk proyek ini, bukan foto peristiwa.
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
3. Jawab satu soal kuis, muat ulang halaman, lalu pastikan jawaban tetap terkunci dan skor tidak bertambah dua kali.
4. Buka halaman skor dan periksa pembahasan kuis.
5. Uji navigasi keyboard, menu mobile, tombol mute, dan mode `prefers-reduced-motion`.

## Lisensi

MIT. Lihat `LICENSE`.
