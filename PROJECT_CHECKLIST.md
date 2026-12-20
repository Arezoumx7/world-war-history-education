# Lembar Kontrol Proyek (Project Checklist)

## Jejak Perang: Detektif Sumber WW2

**Mata Kuliah:** IFB-303 Teknik Multimedia - Institut Teknologi Nasional Bandung (2026)  
**Tema:** Aplikasi Web Interaktif Arsip Sejarah Perang Dunia II & Literasi Kritis Sumber Sejarah

## Status Keseluruhan

- [x] Konsep dan storyline
- [x] Desain sistem visual: palet kertas arsip, tipografi serif/sans, micro-interactions
- [x] Struktur folder dan aset lokal
- [x] Styling CSS responsif dan anti-overlap
- [x] Basis data 5 fase, 5 kasus, dan 10 kuis (`assets/js/data.js`)
- [x] Referensi sumber per fase dan per kasus (`assets/js/references.js`)
- [x] Mesin audio prosedural Web Audio API (`assets/js/audio.js`)
- [x] Logika aplikasi, state, progres, dan interaktivitas (`assets/js/app.js`)
- [x] Halaman utama HTML5 dengan landmark dan atribut ARIA
- [x] Leaflet dan aset gambar disimpan lokal
- [x] Dokumentasi dan lisensi

## Detail Verifikasi Fitur

| No | Modul / Fitur | Kebutuhan Spesifikasi | Status | Catatan Implementasi |
|:--:|:---|:---|:---:|:---|
| 1 | Intro dan Landing | Hero arsip sepia, teks typewriter, peringatan konten sensitif, tombol mulai | Selesai | Partikel debu menghormati `prefers-reduced-motion`; typewriter dapat dilewati dengan keyboard |
| 2 | Menu Utama | Tiga kartu mode, progres global realtime, desain kertas arsip | Selesai | Bobot progres: Jelajah 20%, Kasus 40%, Kuis 40%; bar tiap mode tersinkron |
| 3 | Mode Jelajah: Garis Waktu | 5 fase sejarah, kartu peristiwa akordeon, ilustrasi, dan referensi | Selesai | Fase yang dibuka ditandai sebagai explored dan disimpan di localStorage |
| 4 | Mode Jelajah: Peta | Peta Leaflet, pin peristiwa, filter fase | Selesai | Leaflet lokal; tile memerlukan internet dan status fallback tersedia |
| 5 | Mode Detektif Sumber | 5 kasus, flip card 3D, tabel perbandingan, slider kredibilitas, verdict | Selesai | Alasan minimal 30 karakter; skor kasus 0-100; dukungan keyboard dan ARIA |
| 6 | Mode Kuis | 10 soal pilihan ganda, umpan balik instan, penjelasan | Selesai | Satu jawaban per soal, tersimpan di localStorage, skor dihitung ulang saat dimuat |
| 7 | Skor dan Lencana | Lencana dinamis, rincian skor, rekomendasi, pembahasan kuis | Selesai | Counter skor aman untuk nilai 0; pembahasan 10 soal tampil di halaman skor |
| 8 | Audio dan Efek Suara | Web Audio API tanpa MP3, tombol mute global | Selesai | AudioContext dibuka pada gesture pertama; status mute disinkronkan ke `aria-pressed` |
| 9 | Navigasi dan Tata Letak | Navbar responsif, mobile drawer, skip link | Selesai | Focus trap menu mobile, Escape untuk menutup, fokus kembali ke tombol menu |
| 10 | Aksesibilitas | Struktur semantik, fokus terlihat, status live region | Selesai | `main`, skip link, page announcer, label form, `aria-live`, dan navigasi keyboard |
| 11 | Aset dan Offline | Tidak bergantung CDN untuk kode aplikasi | Selesai | Leaflet lokal, ilustrasi SVG lokal; peta dasar tetap butuh koneksi internet |

## Cara Menguji dan Menjalankan

1. Jalankan `python -m http.server 8000` dari folder proyek.
2. Buka `http://localhost:8000`.
3. Uji alur: Jelajah -> Detektif Sumber -> Kuis -> Skor.
4. Uji validasi alasan, reload setelah menjawab kuis, navigasi keyboard, menu mobile, tombol mute, dan mode reduced motion.
5. Periksa konsol browser tidak menampilkan error JavaScript.

## Status PWA (Progressive Web App) & Fitur Lanjutan

- [x] **Service Worker:** Selesai (`sw.js` - Caching assets untuk akses offline)
- [x] **Web App Manifest:** Selesai (`manifest.webmanifest` - Installable di perangkat)
- [x] **Ikon Aplikasi:** Selesai (`assets/icons/` - PNG 192x192, 512x512, maskable)
- [x] **Meta Tag PWA:** Selesai (theme-color, description, Apple icons di `index.html`)
- [x] **Fitur Lanjutan:** Timeline 3D, Timeline Animation, AR Mode, Voice Narration, Timeline Comparison, Progress Dashboard, Gamification, dan Dark Mode

### Cara Menguji dengan Offline Mode:
1. Jalankan server lokal: `npx http-server` atau `python -m http.server 8000`
2. Buka alamat lokal di browser (mis. `http://localhost:8080` atau `http://localhost:8000`)
3. Buka DevTools → Application → Service Workers (cek "Active")
4. Refresh halaman - semua assets sudah ter-cache
5. Nonaktifkan jaringan di DevTools → Network → Offline
6. Refresh lagi - aplikasi tetap berfungsi!

## Pemeriksaan Teknis

```bash
node --check assets/js/app.js
node --check assets/js/audio.js
node --check assets/js/data.js
node --check assets/js/references.js
```

Smoke test headless Chrome telah dijalankan untuk alur dasar: navigasi timeline, flip card, penyelesaian satu kasus, jawaban kuis, reload tanpa duplikasi skor, dan pembahasan di halaman skor.
