# 📚 PANDUAN PENGGUNAAN - JEJAK PERANG: DETEKTIF SUMBER WW2

Versi: 2.0 (Dengan Fitur Lanjutan)
Tanggal: 13 Desember 2026

---

## 🔧 PRASARANA PENTING

### 1. Server Lokal (Wajib)
Fitur-fitur baru memerlukan server lokal untuk berjalan sempurna:

```bash
# Menggunakan http-server (Node.js)
npx http-server
# Akses di browser: http://localhost:8080

# Atau menggunakan Python
python -m http.server
# Akses di browser: http://localhost:8000
```
*Catatan: Jangan buka file HTML langsung dengan double klik (`file://`) karena PWA, AR, dan 3D memerlukan protokol HTTP/HTTPS.*

---

## 🗺️ PANDUAN FITUR UTAMA

### 1. Progressive Web App (PWA) & Akses Offline
- **Install di Android/PC:** Buka menu browser Chrome → pilih **"Install Jejak Perang..."**
- **Uji Offline:** 
  1. Buka DevTools (`F12`) → tab **Application** → **Service Workers** (pastikan *Active*).
  2. Pindah ke tab **Network** → centang **Offline**.
  3. Refresh halaman (`F5`) → aplikasi tetap berjalan normal tanpa internet.

### 2. Dark Mode Toggle
- **Lokasi:** Ikon 🌙/☀️ di bilah navigasi atas (kanan).
- **Fungsi:** Mengubah tampilan menjadi tema malam (*Midnight Archive*). Preferensi tersimpan otomatis di `localStorage`.

### 3. Progress Dashboard
- **Lokasi:** Kotak **STATUS INVESTIGASI ANDA** di halaman menu utama.
- **Cara:** Klik tombol **📊 "Lihat Dashboard Progres"** untuk melihat detail per fase, akurasi kuis, dan statistik kasus.

### 4. Peta Dunia Kearsipan (Map Improvements)
- **Legend Peta:** Muncul di pojok kanan atas peta untuk membedakan warna penanda per fase (1-5).
- **Search Bar:** Ketik lokasi/tahun di pojok kiri atas peta untuk mencari titik peristiwa secara instan.
- **Marker XP:** Setiap kali marker diklik, Anda mendapat bonus XP yang terhubung ke sistem gamifikasi.

---

## 🚀 PANDUAN FITUR LANJUTAN (ADVANCED)

### 1. Timeline 3D (Three.js)
- **Akses:** Halaman Fitur Lanjutan → Klik **"Mulai Timeline 3D"**.
- **Fungsi:** Visualisasi garis waktu 3D interaktif dengan efek lighting dinamis dan silinder penanda fase.

### 2. Timeline Animation
- **Akses:** Halaman Fitur Lanjutan → Klik **"Mulai Animasi"**.
- **Fungsi:** Memutar peristiwa secara otomatis (auto-play) dengan kontrol Play/Pause dan indikator progres kronologis.

### 3. Augmented Reality (AR Mode)
- **Akses:** Halaman Fitur Lanjutan → Klik **"Buka AR Mode"**.
- **Fungsi:** Mode kamera AR untuk memindai QR code arsip dan merekonstruksi dokumen sejarah (Mendukung WebXR).

### 4. Voice Narration (Text-to-Speech)
- **Akses:** Halaman Fitur Lanjutan → Klik **"Dengarkan Narasi"**.
- **Fungsi:** Mendengarkan narasi teks arsip dibacakan secara otomatis oleh sistem peramban (*Web Speech API*).

### 5. Historical Timeline Comparison
- **Akses:** Halaman Fitur Lanjutan → Klik **"Buka Perbandingan"**.
- **Fungsi:** Perbandingan *side-by-side* dua sumber sejarah berbeda untuk menganalisis bias dan propaganda.

### 6. Gamification System
- **Akses:** Halaman Fitur Lanjutan → Klik **"Lihat Progres"**.
- **Fungsi:** Sistem level, XP (Experience Points), quest harian, dan lencana kehormatan yang terbuka seiring kemajuan riset Anda.
