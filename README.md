# Jejak Perang: Detektif Sumber WW2

Aplikasi web interaktif untuk pembelajaran sejarah Perang Dunia II dan literasi sumber sejarah. Pengguna berperan sebagai peneliti arsip baru di Balai Arsip Perang: membaca garis waktu, memeriksa dokumen yang saling bertentangan, menilai kredibilitas sumber, lalu menguji pemahaman melalui kuis.

Proyek ini sepenuhnya statis (HTML, CSS, JavaScript) dan dapat dijalankan tanpa proses build.

## Fitur Utama

- **Mode Jelajah**: garis waktu 5 fase, foto arsip lokal pada tiap peristiwa, catatan arsip, referensi per fase, dan peta Leaflet dengan filter peristiwa.
- **Mode Detektif Sumber**: 5 kasus investigasi, kartu sumber 3D, tabel perbandingan, slider kredibilitas, alasan wajib, dan putusan sejarawan.
- **Mode Kuis**: 10 soal pilihan ganda, masing-masing dengan foto arsip dan kredit sumber, keterangan gambar (`imageTitle`), umpan balik instan, jawaban terkunci setelah dipilih, serta pembahasan di halaman skor.
- **Progres & Skor**: progres global berbobot (Jelajah 20%, Kasus 40%, Kuis 40%), rincian skor kasus, lencana, dan rekomendasi personal.
- **Audio prosedural**: efek ketikan, klik, kartu, benar/salah, serta suara latar (ambient: dengung rendah dan desir angin yang sangat pelan) menggunakan Web Audio API tanpa berkas MP3. Ambient mulai setelah interaksi pertama, berhenti saat tombol mute ditekan atau tab disembunyikan, dan mengikuti preferensi mute yang tersimpan.
- **Aksesibilitas**: skip link, landmark, fokus yang terlihat, navigasi keyboard, pengumuman status, dukungan `prefers-reduced-motion`, dan label ARIA pada kontrol interaktif.
- **Aset lokal**: Leaflet, foto arsip, ilustrasi fase, ikon, dan favicon disimpan di repositori. Peta dasar tetap memerlukan koneksi internet; jika tile gagal dimuat, aplikasi menampilkan status dan konten lain tetap dapat digunakan.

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
    ├── images/                 # foto arsip (events/*.webp, quiz/*.webp), ilustrasi fase (fase-N.svg), ilustrasi fallback kuis (quiz-NN.svg), favicon
    └── vendor/
        └── leaflet/            # Leaflet lokal + gambar kontrol
```

## Foto Arsip pada Peristiwa & Kuis

Setiap peristiwa timeline dan soal kuis di `assets/js/data.js` memakai foto arsip lokal (WebP) di `assets/images/events/` dan `assets/images/quiz/`. Field yang dipakai:

```js
image: "assets/images/events/e1-1.webp",   // foto arsip lokal
imageAlt: "Deskripsi foto untuk pembaca layar.",
imageCredit: "Foto: ... · Wikimedia Commons · Public Domain",
imageCreditUrl: "https://commons.wikimedia.org/wiki/File:..."
```

- **Peristiwa timeline**: foto tampil di panel detail kartu peristiwa. Bila foto gagal dimuat, aplikasi beralih ke ilustrasi fase `assets/images/fase-N.svg`; bila itu juga gagal, figure disembunyikan.
- **Kuis**: keterangan `imageTitle` tampil di atas foto dan kredit sumber tampil di bawahnya. Rantai fallback: foto soal → ilustrasi SVG soal `quiz-NN.svg` → ilustrasi fase `fase-N.svg` → gambar disembunyikan.
- Ilustrasi fase (`fase-N.svg`) dan ilustrasi soal lama (`quiz-NN.svg`) tetap disimpan sebagai fallback. Ilustrasi vektor orisinal tersebut bukan foto peristiwa.

## Catatan Data dan Hak Cipta

- Foto arsip pada timeline dan kuis berasal dari Wikimedia Commons dengan status domain publik, CC0, atau CC BY (rincian di tabel kredit di bawah). Semua berkas diunduh ulang, dikonversi ke WebP, dan disimpan lokal agar aplikasi dapat dipakai offline.
- Foto tidak mengubah lisensi MIT proyek; tiap foto tunduk pada lisensi yang tercantum. Atribusi untuk berkas CC BY/CC0 ditampilkan di dalam aplikasi pada keterangan gambar dan dicantumkan pada tabel berikut.
- Seluruh ilustrasi fase (`fase-N.svg`) dan ilustrasi soal kuis (`quiz-NN.svg`) adalah gambar SVG orisinal yang dibuat untuk proyek ini dan kini dipakai sebagai fallback, bukan foto atau reproduksi arsip asli.
- Teks sejarah disusun ulang untuk tujuan edukasi. Referensi bacaan tersedia di `assets/js/references.js` dan ditampilkan di dalam aplikasi.
- Peta memakai tile CARTO/OpenStreetMap dengan atribusi yang tampil di peta. Ketersediaan tile bergantung pada layanan eksternal.
- Beberapa foto menampilkan materi sensitif (korban perang, Holocaust, kelaparan, bom atom). Peringatan konten ditampilkan di halaman utama, dan foto dipilih seminimal mungkin grafis untuk tujuan edukasi.

### Kredit Foto Arsip

| Berkas | Deskripsi | Sumber, penulis & lisensi |
|---|---|---|
| `events/e1-1.webp` | Foto hitam-putih empat pemimpin utama Konferensi Perdamaian Paris 1919 (Lloyd George, Clemenceau, Wilson, dan Orlando) duduk bersama di meja perundingan. | [Foto: Edward N. Jackson (US Army Signal Corps) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Big_four.jpg) |
| `events/e1-2.webp` | Foto hitam-putih para ahli Jepang memeriksa lokasi sabotase rel Kereta Api Manchuria Selatan dekat Mukden, September 1931. | [Foto: Tidak diketahui · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:193109_mukden_incident_railway_sabotage.jpg) |
| `events/e1-3.webp` | Foto hitam-putih prajurit Tiongkok berlari keluar dari gerbang Kota Wanping menuju posisi tempur dalam Insiden Jembatan Marco Polo, Juli 1937. | [Foto: Tidak diketahui · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Chinese_Soldier_Went_Out_of_Wanping.jpg) |
| `events/e1-4.webp` | Perdana Menteri Inggris Neville Chamberlain mengangkat lembar Perjanjian Munich di depan kerumunan setelah kembali dari Jerman, 30 September 1938. | [Foto: Ministry of Information official photographer · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:MunichAgreement.jpg) |
| `events/e1-5.webp` | Vyacheslav Molotov menandatangani dokumen pakta Jerman–Soviet di Moskwa, September 1939, disaksikan Josef Stalin dan Joachim von Ribbentrop. | [Foto: Tidak diketahui · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:MolotovRibbentropStalin.jpg) |
| `events/e2-1.webp` | Prajurit Polandia dari unit artileri antipesawat bertempur mempertahankan Warsawa saat invasi Jerman, September 1939. | [Foto: Central Photographic Agency / Military Photographic Agency, Warsawa · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Defenders_of_Warsaw_%281939%29.jpg) |
| `events/e2-2.webp` | Tentara Ekspedisi Inggris menembakkan senjata ke arah pesawat Jerman yang terbang rendah selama evakuasi Dunkirk, 1940. | [Foto: Tidak diketahui · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Soldados_brit%C3%A1nicos_en_Dunkerque_en_1940.jpg) |
| `events/e2-3.webp` | Pasukan Jerman dengan meriam infanteri menyeberangi perbatasan Uni Soviet saat Operasi Barbarossa, Juni 1941. | [Foto: Johannes Hähle · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:German_troops_crossing_the_Soviet_border.jpg) |
| `events/e2-4.webp` | Prajurit Soviet merangkak di antara reruntuhan bangunan kota Stalingrad yang hancur, 1942–1943. | [Foto: Georgij Zelma · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Stalingrad_-_ruined_city.jpg) |
| `events/e2-5.webp` | Pasukan Sekutu turun dari kapal pendarat LCVP di Pantai Omaha, Normandia, pada D-Day 6 Juni 1944. | [Foto: Robert F. Sargent (US Coast Guard) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Into_the_Jaws_of_Death_23-0455M_edit.jpg) |
| `events/e3-1.webp` | Kapal perang USS Arizona terbakar dan tenggelam setelah serangan udara Jepang di Pearl Harbor, 7 Desember 1941. | [Foto: Fotografer Angkatan Laut A.S. (NARA) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:The_USS_Arizona_%28BB-39%29_burning_after_the_Japanese_attack_on_Pearl_Harbor_-_NARA_195617_-_Edit.jpg) |
| `events/e3-2.webp` | Letnan Jenderal H. ter Poorten (kiri) saat penyerahan tanpa syarat KNIL kepada Jepang di Kalijati, 8 Maret 1942. | [Foto: Anonim, koleksi KITLV · Wikimedia Commons · CC BY 4.0](https://commons.wikimedia.org/wiki/File:Luitenant-generaal_H._ter_Poorten_%28links%29_tijdens_de_capitulatie_van_het_KNIL_te_Kalidjati,_KITLV_2625.tiff) |
| `events/e3-3.webp` | Kapal induk Jepang Hiryu terbakar dan terombang-ambing di laut setelah Pertempuran Midway, 5 Juni 1942. | [Foto: Angkatan Laut Kekaisaran Jepang (NH 73065) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Japanese_aircraft_carrier_Hiryu_adrift_and_burning_on_5_June_1942_%28NH_73065%29.jpg) |
| `events/e3-4.webp` | Foto arsip hitam-putih kerumunan romusha Indonesia yang baru tiba kembali dari Jepang, koleksi Anefo. | [Foto: Anefo · Wikimedia Commons · CC0](https://commons.wikimedia.org/wiki/File:Aankomst_Romushas_uit_Japan_in_Nederlands-Indi%C3%AB,_Bestanddeelnr_901-9655.jpg) |
| `events/e3-5.webp` | Pembacaan vonis mahkamah militer Jepang terhadap anggota PETA yang terlibat Pemberontakan Blitar, 1945. | [Foto: Tidak diketahui · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Hukuman_Peta_Blitar.jpg) |
| `events/e4-1.webp` | Surat undangan Konferensi Wannsee bertanggal 6 Januari 1942 dari Reinhard Heydrich kepada Martin Luther, Auswärtiges Amt. | [Dokumen: Reinhard Heydrich, 1942 · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Wannsee_Conference_-_Letter_from_Reinhard_Heydrich_to_Martin_Luther_%28Invitation%29.JPG) |
| `events/e4-2.webp` | Foto udara pengintaian Sekutu atas kamp konsentrasi Auschwitz, 1944. | [Foto: Skuadron 60 Angkatan Udara Afrika Selatan · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:AerialAuschwitz1944.jpg) |
| `events/e4-3.webp` | Foto udara RAF atas Dresden pada malam serangan bom 13 Februari 1945. | [Foto: Royal Air Force · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:RAF-luftbild_dresden_13021945.jpg) |
| `events/e4-4.webp` | Seorang ibu dan anaknya yang miskin duduk di trotoar Kalkuta selama Bencana Kelaparan Bengal 1943–1944. | [Foto: Koleksi Servants of Bengal Society · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Destitute_mother_and_child_Bengal_famine_1943.jpg) |
| `events/e4-5.webp` | Warga sipil dengan barang bawaan mengungsi dari garis depan Front Timur, 1944–1945. | [Foto: Dieck · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Uciekaj%C4%85ca_wraz_z_dobytkiem_ludno%C5%9B%C4%87_na_froncie_wschodnim_%282-1912%29.jpg) |
| `events/e5-1.webp` | Perdana Menteri Winston Churchill melambai kepada kerumunan di Whitehall, London, saat perayaan Hari Kemenangan di Eropa (V-E Day), 8 Mei 1945. | [Foto: Mayor W. G. Horton, War Office · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Winston_Churchill_waves_to_crowds_in_Whitehall_in_London_as_they_celebrate_VE_Day,_8_May_1945._H41849.jpg) |
| `events/e5-2.webp` | Komposit dua foto jamur atom: ledakan bom atom Hiroshima (kiri) dan Nagasaki (kanan), Agustus 1945. | [Foto: George R. Caron / Charles Levy (USAAF) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Atomic_bombing_of_Japan.jpg) |
| `events/e5-3.webp` | Ir. Soekarno didampingi Mohammad Hatta membacakan teks Proklamasi Kemerdekaan Indonesia di Pegangsaan Timur 56, Jakarta, 17 Agustus 1945. | [Foto: Frans Mendur · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Indonesia_declaration_of_independence_17_August_1945.jpg) |
| `events/e5-4.webp` | Lembar pembukaan Piagam Perserikatan Bangsa-Bangsa yang diawali 'We the Peoples of the United Nations', 1945. | [Dokumen: Arsip Nasional Amerika Serikat (NARA) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:UNITED_NATIONS_-_PREAMBLE_TO_THE_CHARTER_OF_THE_UNITED_NATIONS_-_NARA_-_515901.jpg) |
| `events/e5-5.webp` | Para terdakwa utama Nazi duduk bersama di kursi terdakwa pada Pengadilan Militer Internasional Nuremberg, 1945–1946. | [Foto: Raymond D'Addario (US Army) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Defendants_in_the_dock_at_nuremberg_trials.jpg) |
| `quiz/q1.webp` | Foto prajurit Angkatan Darat ke-29 Tiongkok bertempur melawan tentara Jepang pada Insiden Jembatan Marco Polo, 1937. | [Foto: Tidak diketahui · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Army_29_Fighting_1937.jpg) |
| `quiz/q2.webp` | Petugas perpustakaan bekerja di antara laci-laci katalog kartu Perpustakaan Kongres Amerika Serikat. | [Foto: Perpustakaan Kongres Amerika Serikat · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Card_Division_of_the_Library_of_Congress_3c18631u_original.jpg) |
| `quiz/q3.webp` | Tentara Inggris berbaris di pantai Dunkirk menunggu evakuasi, 26–29 Mei 1940. | [Foto: Tidak diketahui (koleksi NYPL) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Dunkirk_26-29_May_1940_NYP68075.jpg) |
| `quiz/q4.webp` | Pasukan Divisi Infanteri ke-305 Jerman bertempur di dalam pabrik yang hancur di Stalingrad, 1942. | [Foto: Tidak diketahui · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:305._ID_dentro_una_fabbrica_a_Stalingrado.jpg) |
| `quiz/q5.webp` | Penyerahan tanpa syarat Hindia Belanda kepada Jepang di Kalijati, 8 Maret 1942. | [Foto: Tidak diketahui · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Dutch_Surrender_at_Kalijati.jpg) |
| `quiz/q6.webp` | Halaman depan koran Asia Raya edisi 23 Juli 1942 dengan propaganda pendudukan Jepang. | [Koran: Asia Raya (tidak dikreditkan) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Asia_Raya,_23_July_1942.jpg) |
| `quiz/q7.webp` | Dokumen daftar jumlah penduduk Yahudi di berbagai negara Eropa yang dibahas dalam Konferensi Wannsee, 20 Januari 1942. | [Dokumen: Konferensi Wannsee, 1942 · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:WannseeList.jpg) |
| `quiz/q8.webp` | Patung raksasa The Motherland Calls di Mamayev Kurgan, Volgograd, monumen Pertempuran Stalingrad, saat diterangi lampu malam. | [Foto: GennadyL · Wikimedia Commons · CC0](https://commons.wikimedia.org/wiki/File:%D0%A0%D0%BE%D0%B4%D0%B8%D0%BD%D0%B0-%D0%BC%D0%B0%D1%82%D1%8C_%28%D0%92%D0%BE%D0%BB%D0%B3%D0%BE%D0%B3%D1%80%D0%B0%D0%B4,_2026%29.jpg) |
| `quiz/q9.webp` | Menteri Luar Negeri Jepang Mamoru Shigemitsu menandatangani Instrumen Kapitulasi di atas kapal USS Missouri, 2 September 1945. | [Foto: Lt. Stephen E. Korpanty (US Army Signal Corps) · Wikimedia Commons · Public Domain](https://commons.wikimedia.org/wiki/File:Mamoru_Shigemitsu_signs_the_Instrument_of_Surrender,_officially_ending_the_Second_World_War.jpg) |
| `quiz/q10.webp` | Ruang Baca Utama Perpustakaan Kongres Amerika Serikat di Gedung Thomas Jefferson, Washington, D.C. | [Foto: Carol M. Highsmith · Perpustakaan Kongres A.S. · Public Domain](https://commons.wikimedia.org/wiki/File:LOC_Main_Reading_Room_Highsmith.jpg) |

## Pengujian

Pemeriksaan sintaks JavaScript:

```bash
node --check assets/js/app.js
node --check assets/js/audio.js
node --check assets/js/data.js
node --check assets/js/references.js
```

Smoke test manual yang disarankan:

1. Buka Mode Jelajah, buka kartu peristiwa, dan pastikan foto arsip beserta kreditnya tampil. Uji juga fallback dengan mengganti sementara nama berkas foto: ilustrasi fase `fase-N.svg` harus tampil.
2. Selesaikan satu kasus detektif; pastikan alasan minimal 30 karakter divalidasi dan skor kasus muncul.
3. Buka Mode Kuis dan pastikan tiap soal menampilkan foto arsip, keterangan `imageTitle`, dan kredit sumber. Uji fallback: foto → `quiz-NN.svg` → `fase-N.svg`. Jawab satu soal kuis, muat ulang halaman, lalu pastikan jawaban tetap terkunci dan skor tidak bertambah dua kali.
4. Buka halaman skor dan periksa pembahasan kuis.
5. Tekan tombol mute: suara latar harus berhenti dan kembali saat diaktifkan lagi. Uji navigasi keyboard, menu mobile, tombol mute, dan mode `prefers-reduced-motion`.

## Lisensi

MIT. Lihat `LICENSE`.
