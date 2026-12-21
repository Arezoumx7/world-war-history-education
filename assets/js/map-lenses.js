/* ==========================================================================
   JEJAK PERANG: DETEKTIF SUMBER WW2
   Data Lensa Informasi Peta: "Berita Saat Itu" vs "Arsip Terungkap"
   ==========================================================================
   Catatan historiografis:
   Teks pada bagian "contemporary" merupakan ringkasan pembingkaian/narasi
   publik yang umum muncul di pers resmi, radio, atau dokumen pemerintah
   pada masa peristiwa berlangsung (bukan kutipan verbatim satu koran).
   Bagian "declassified" merangkum temuan arsip dan konsensus sejarawan
   setelah dokumen resmi dibuka pascaperang.
   ========================================================================== */

(function () {
  window.MAP_LENS_DATA = {
    // ----------------------------------------------------------------------
    // FASE 1: JALAN MENUJU PERANG (1919–1939)
    // ----------------------------------------------------------------------
    'e1-1': {
      distortionLevel: 'sedang',
      contemporary: {
        source: 'Pers Sekutu & Berita Resmi (1919)',
        headline: 'Perdamaian Abadi Diteken di Versailles',
        narrative: 'Surat kabar negara pemenang memuji perjanjian ini sebagai jaminan berakhirnya perang besar dan penegakan keadilan terhadap pihak yang dianggap memicu konflik.',
        blindSpot: 'Dampak ekonomi berat dan kemarahan politik yang kelak dimanfaatkan gerakan ekstremis di Jerman belum dianggap ancaman mendesak.'
      },
      declassified: {
        source: 'Arsip Diplomatik & Kajian Pascaperang',
        revealYear: '1930-an – 1950-an',
        headline: 'Damai Rapuh yang Menyisakan Ketegangan Struktural',
        narrative: 'Catatan diplomatik dan studi ekonomi menunjukkan klausul reparasi serta rasa penghinaan nasional di Jerman menjadi bahan bakar kuat bagi bangkitnya revanchisme dan radikalisasi politik.'
      }
    },
    'e1-2': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Komunike Militer Kekaisaran Jepang (1931)',
        headline: 'Tentara Bertindak Menjaga Keamanan Jalur Kereta Manchuria',
        narrative: 'Pemberitaan resmi Jepang menggambarkan ledakan rel sebagai sabotase pihak Tiongkok yang memaksa pasukan melakukan pengamanan darurat dan mendirikan negara "merdeka" Manchukuo.',
        blindSpot: 'Fakta bahwa ledakan rel direkayasa sendiri oleh perwira Tentara Kwantung disembunyikan dari publik.'
      },
      declassified: {
        source: 'Temuan Komisi Lytton & Pengadilan Tokyo',
        revealYear: '1932 / 1946–1948',
        headline: 'Operasi Bendera Palsu Memicu Pendudukan',
        narrative: 'Penyelidikan internasional dan kesaksian pascaperang memastikan Insiden Mukden adalah rekayasa militer Jepang sendiri sebagai dalih menganeksasi Manchuria.'
      }
    },
    'e1-3': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Kawat Pers Jepang vs Nasionalis Tiongkok (1937)',
        headline: 'Bentrokan Perbatasan Akibat Provokasi Pihak Lawan',
        narrative: 'Kedua kubu saling menuduh melalui surat kabar masing-masing; media Jepang menurunkannya sebagai "insiden lokal" untuk memulihkan ketertiban, sementara pers Tiongkok menyerukan pertahanan kedaulatan.',
        blindSpot: 'Skala ekspansi militer penuh yang segera menyusul dan pembantaian warga sipil di Tiongkok belum dilaporkan secara utuh.'
      },
      declassified: {
        source: 'Arsip Militer & Historiografi Asia Timur',
        revealYear: '1945 – 1960-an',
        headline: 'Titik Awal Perang Tiongkok-Jepang Skala Penuh',
        narrative: 'Banyak sejarawan modern menilai insiden ini sebagai pembuka babak perang total di Asia yang kemudian menyatu ke dalam Perang Dunia II.'
      }
    },
    'e1-4': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Pers Inggris & Prancis (September 1938)',
        headline: 'Kesepakatan Munich Selamatkan Eropa dari Perang',
        narrative: 'Pemimpin Sekutu disambut meriah dan digambarkan berhasil meraih "perdamaian untuk zaman kita" lewat diplomasi tegas di Munich.',
        blindSpot: 'Cekoslowakia tidak diajak berunding, dan penyerahan Sudetenland justru melemahkan pertahanan Eropa Tengah.'
      },
      declassified: {
        source: 'Arsip Kabinet Inggris & Dokumen Jerman',
        revealYear: '1945 – 1970-an',
        headline: 'Appeasement Hanya Menunda dan Memperbesar Konflik',
        narrative: 'Catatan internal Jerman memperlihatkan bahwa kompromi di Munich tidak menghentikan ambisi ekspansi Hitler; justru memperkuat keyakinan bahwa Sekutu enggan berperang.'
      }
    },
    'e1-5': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Pengumuman Resmi Moskwa & Berlin (Agustus 1939)',
        headline: 'Jerman dan Uni Soviet Sepakati Pakta Non-Agresi',
        narrative: 'Komunike publik menonjolkan komitmen kedua negara untuk tidak saling menyerang demi menjaga stabilitas hubungan bilateral.',
        blindSpot: 'Keberadaan protokol rahasia pembagian wilayah Eropa Timur (Polandia, negara Baltik, Bessarabia) dirahasiakan total.'
      },
      declassified: {
        source: 'Arsip Nuremberg & Konfirmasi Soviet',
        revealYear: '1946 / 1989',
        headline: 'Protokol Rahasia Membagi Eropa Timur',
        narrative: 'Salinan protokol rahasia terungkap di sidang Nuremberg dan akhirnya diakui secara resmi oleh Uni Soviet pada 1989, membuktikan pakta tersebut membuka jalan invasi Polandia.'
      }
    },

    // ----------------------------------------------------------------------
    // FASE 2: PERANG DI EROPA (1939–1945)
    // ----------------------------------------------------------------------
    'e2-1': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Propaganda Radio Reich Jerman (1 September 1939)',
        headline: 'Pasukan Jerman "Membalas Tembakan" dari Perbatasan Polandia',
        narrative: 'Media Jerman mengklaim Polandia menyerang fasilitas radio Jerman (Insiden Gleiwitz) sehingga invasi dikemas sebagai tindakan membela diri.',
        blindSpot: 'Serangan di stasiun radio Gleiwitz sebenarnya dilakukan oleh personel SS yang menyamar mengenakan seragam Polandia.'
      },
      declassified: {
        source: 'Pengadilan Nuremberg & Arsip Polandia',
        revealYear: '1945 – 1946',
        headline: 'Invasi Terencana yang Didahului Serangan Rekayasa',
        narrative: 'Bukti arsip Jerman dan kesaksian pelaku memastikan serangan Gleiwitz adalah operasi bendera palsu untuk membenarkan invasi Polandia dan serangan udara ke kota sipil seperti Wieluń.'
      }
    },
    'e2-2': {
      distortionLevel: 'sedang',
      contemporary: {
        source: 'Pers Inggris vs Propaganda Jerman (Juni 1940)',
        headline: '"Keajaiban Dunkirk" Selamatkan Ratusan Ribu Prajurit',
        narrative: 'Di Inggris, evakuasi diberitakan sebagai mukjizat persatuan rakyat dan kemenangan moral; di Jerman, peristiwa itu dirayakan sebagai bukti hancurnya kekuatan Sekutu di darat.',
        blindSpot: 'Pers Inggris menahan berita besar tentang hilangnya hampir seluruh senjata berat, tank, serta ketegangan dengan sekutu Prancis.'
      },
      declassified: {
        source: 'Buku Harian Komando Jerman & Arsip Admiralty',
        revealYear: '1945 – 1960-an',
        headline: 'Evakuasi Sukses di Tengah Keputusan "Halt Order" Jerman',
        narrative: 'Arsip menunjukkan perintah berhenti sementara dari Hitler serta kelelahan pasukan lapis baja Jerman memberi jendela krusial bagi armada kecil Inggris-Prancis menyelamatkan ±338.000 tentara.'
      }
    },
    'e2-3': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Kementerian Propaganda Jerman (Juni 1941)',
        headline: 'Kampanye Kilat untuk Mencegah Ancaman dari Timur',
        narrative: 'Berita resmi Jerman menggambarkan invasi ke Uni Soviet sebagai serangan pendahuluan defensif yang akan tuntas sebelum musim dingin.',
        blindSpot: 'Rencana kolonialisme brutal dan penghancuran massal warga sipil (Generalplan Ost) tidak diumumkan kepada publik.'
      },
      declassified: {
        source: 'Arsip Wehrmacht & Arsip Negara Rusia',
        revealYear: '1946 – 1990-an',
        headline: 'Perang Ideologi dan Pemusnahan Berskala Raksasa',
        narrative: 'Dokumen militer membuktikan Barbarossa adalah invasi terencana tanpa dasar ancaman segera, memicu front paling mematikan dalam sejarah dengan jutaan korban sipil dan tawanan perang.'
      }
    },
    'e2-4': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Komunike Militer Jerman & Soviet (1942–1943)',
        headline: 'Kemajuan Strategis Berlanjut di Sektor Volga',
        narrative: 'Hingga awal 1943, laporan resmi Jerman mengecilkan krisis pengepungan Tentara ke-6 demi menjaga moral dalam negeri; di sisi lain, media Soviet menekankan kemenangan heroik rakyat.',
        blindSpot: 'Ratusan ribu prajurit terjebak dalam kelaparan ekstrem dan jumlah korban aktual di kedua pihak ditutup-tutupi.'
      },
      declassified: {
        source: 'Arsip Militer Soviet & Surat Prajurit Jerman',
        revealYear: '1945 – 1990-an',
        headline: 'Titik Balik Mematikan di Front Timur',
        narrative: 'Catatan pascaperang menempatkan total korban tewas, luka, dan tertawan mendekati dua juta jiwa, mengakhiri inisiatif strategis besar Jerman di Eropa.'
      }
    },
    'e2-5': {
      distortionLevel: 'sedang',
      contemporary: {
        source: 'Radio Sekutu & Koresponden Perang (6 Juni 1944)',
        headline: 'Pendaratan Bersejarah di Normandia Berjalan Sesuai Rencana',
        narrative: 'Siaran Sekutu menonjolkan keberhasilan pendaratan besar-besaran dan kerja sama internasional untuk membebaskan Eropa Barat.',
        blindSpot: 'Tingkat korban berat di sektor seperti Pantai Omaha serta operasi tipu daya intelijen (Operasi Fortitude) masih dirahasiakan.'
      },
      declassified: {
        source: 'Arsip Intelijen Sekutu (Ultra / Fortitude)',
        revealYear: '1970-an',
        headline: 'Keberhasilan Ditopang Penipuan Intelijen Massal',
        narrative: 'Deklasifikasi berkas intelijen menunjukkan tentara bayangan palsu dan pemecahan kode Enigma berperan besar membuat komando Jerman terlambat mengirim bala bantuan ke Normandia.'
      }
    },

    // ----------------------------------------------------------------------
    // FASE 3: PERANG PASIFIK & ASIA (1941–1945)
    // ----------------------------------------------------------------------
    'e3-1': {
      distortionLevel: 'sedang',
      contemporary: {
        source: 'Siaran Radio AS & Pers Amerika (Desember 1941)',
        headline: 'Serangan Mendadak ke Pearl Harbor Tanpa Peringatan',
        narrative: 'Berita AS langsung menyatukan opini publik untuk berperang, tetapi rincian jumlah kapal dan pesawat yang hancur disensor ketat oleh militer.',
        blindSpot: 'Kerusakan armada Pasifik AS sebenarnya jauh lebih parah daripada yang dilaporkan pada minggu-minggu pertama.'
      },
      declassified: {
        source: 'Laporan Investigasi Kongres AS & Arsip Jepang',
        revealYear: '1945 – 1946',
        headline: 'Peringatan Diplomatik Gagal & Keterlambatan Pesan',
        narrative: 'Investigasi resmi membuktikan kerusakan masif armada dan menguak masalah koordinasi intelijen, meski tidak menemukan bukti teori konspirasi bahwa pimpinan AS sengaja membiarkan serangan.'
      }
    },
    'e3-2': {
      distortionLevel: 'sedang',
      contemporary: {
        source: 'Radio Tentara Pendudukan Jepang (Maret 1942)',
        headline: '"Saudara Tua" Datang Membebaskan Asia dari Penjajahan Barat',
        narrative: 'Propaganda Jepang menampilkan menyerahnya Hindia Belanda sebagai awal era "Kemakmuran Bersama Asia Timur Raya" yang menjanjikan kemerdekaan dan kesejahteraan.',
        blindSpot: 'Tujuan utama Jepang adalah mengamankan minyak bumi, sumber daya alam, dan tenaga kerja untuk mesin perang.'
      },
      declassified: {
        source: 'Arsip Kapitulasi & Kesaksian Nasional',
        revealYear: '1945 – 1960-an',
        headline: 'Peralihan Kekuasaan ke Pemerintahan Militer Ekstraktif',
        narrative: 'Dokumen administrasi pendudukan memperlihatkan kebijakan militerisasi ketat, pembatasan pers, dan eksploitasi sumber daya yang sangat membebani rakyat Indonesia.'
      }
    },
    'e3-3': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Komunike Angkatan Laut Kekaisaran Jepang (Juni 1942)',
        headline: 'Armada Pasifik Mencatat Kemenangan Taktis Penting',
        narrative: 'Demi menjaga moral publik dan kaisar, kantor berita resmi Jepang menutupi kehilangan empat kapal induk utama di Midway dan melaporkan kerugian Amerika secara berlebihan.',
        blindSpot: 'Kekalahan telak ini justru dirahasiakan dari rakyat Jepang dan bahkan sebagian perwira militer mereka sendiri.'
      },
      declassified: {
        source: 'Arsip AL AS & Kesaksian Perwira Jepang',
        revealYear: '1945 – 1950-an',
        headline: 'Kekalahan Fatal yang Membalik Perang Pasifik',
        narrative: 'Pemecahan kode Jepang (JN-25) memungkinkan AS menyergap armada Jepang dan menenggelamkan empat kapal induk intinya sekaligus, menghentikan laju ekspansi Jepang.'
      }
    },
    'e3-4': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Poster & Koran Sensor Jepang (1943–1945)',
        headline: '"Pahlawan Ekonomi" Sukarela Membangun Asia Raya',
        narrative: 'Propaganda menggambarkan tenaga kerja romusha sebagai relawan terhormat yang berangkat demi kemajuan bersama dengan jaminan makan dan upah layak.',
        blindSpot: 'Paksaan, penipuan perekrutan, kelaparan, wabah penyakit, serta angka kematian yang sangat tinggi disensor rapat.'
      },
      declassified: {
        source: 'Laporan Palang Merah, PBB & Kesaksian Penyintas',
        revealYear: '1946 – 1980-an',
        headline: 'Eksploitasi Kerja Paksa dengan Korban Ratusan Ribu Jiwa',
        narrative: 'Kajian sejarawan dan kesaksian penyintas memastikan mayoritas romusha direkrut secara paksa dan dikirim ke lokasi berbahaya seperti jalur kereta Burma-Siam dengan tingkat kematian sangat tinggi.'
      }
    },
    'e3-5': {
      distortionLevel: 'sedang',
      contemporary: {
        source: 'Pengumuman Pemerintahan Militer Jepang (Februari 1945)',
        headline: 'Insiden Ketertiban Lokal di Blitar Berhasil Dipadamkan',
        narrative: 'Media yang dikontrol Jepang meredam pemberitaan pemberontakan PETA agar semangat perlawanan serupa tidak menjalar ke garnisun lain di Jawa.',
        blindSpot: 'Aksi ini mencerminkan meluasnya ketidakpuasan terhadap penindasan Jepang dan kesengsaraan rakyat.'
      },
      declassified: {
        source: 'Arsip Sejarah Nasional Indonesia & Kesaksian Eks-PETA',
        revealYear: '1945 – 1970-an',
        headline: 'Perlawanan Bersenjata Pertama Skala Besar Pasukan Didikan Jepang',
        narrative: 'Meski dipadamkan dan sebagian pemimpinnya dihukum mati, pemberontakan Supriyadi menjadi simbol penting perlawanan menuju kemerdekaan Indonesia.'
      }
    },

    // ----------------------------------------------------------------------
    // FASE 4: DAMPAK KEMANUSIAAN
    // ----------------------------------------------------------------------
    'e4-1': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Notulen Rahasia Nazi (Januari 1942)',
        headline: 'Tidak Ada Pemberitaan Publik; Istilah Eufemisme Digunakan',
        narrative: 'Rapat ini sama sekali tidak diketahui publik. Di dalam dokumen internal pun digunakan istilah terselubung seperti "relokasi ke timur" dan "Solusi Akhir".',
        blindSpot: 'Publik Eropa hanya melihat pengusiran bertahap tanpa mengetahui rencana sistematis pemusnahan jutaan manusia.'
      },
      declassified: {
        source: 'Dokumen "Protokol Wannsee" (Ditemukan 1947)',
        revealYear: '1947',
        headline: 'Cetak Biru Birokratis Genosida Holocaust',
        narrative: 'Satu salinan notulen yang lolos dari pemusnahan (Salinan ke-16) ditemukan di arsip Kementerian Luar Negeri Jerman, membuktikan koordinasi penuh antarlembaga negara untuk melakukan genosida.'
      }
    },
    'e4-2': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Propaganda Resmi & Rumor Terbatas (1940–1944)',
        headline: 'Fasilitas Kerja dan Pemukiman Ulang di Polandia',
        narrative: 'Rezim Nazi menampilkan kamp sebagai pusat kerja industri; bahkan laporan awal yang bocor keluar Eropa kerap diragukan karena dianggap terlalu ekstrem oleh sebagian pihak.',
        blindSpot: 'Operasi kamar gas dan pembantaian massal sistematis di Auschwitz-Birkenau disembunyikan secara ketat.'
      },
      declassified: {
        source: 'Pembebasan Kamp 1945 & Arsip Pengadilan Nuremberg',
        revealYear: '1945 – 1950-an',
        headline: 'Pusat Pemusnahan Terbesar dengan ±1,1 Juta Korban Jiwa',
        narrative: 'Bukti fisik, foto udara, dokumen administrasi Nazi, dan kesaksian ribuan penyintas membuktikan skala kejahatan kemanusiaan yang tak terbantahkan.'
      }
    },
    'e4-3': {
      distortionLevel: 'sedang',
      contemporary: {
        source: 'Propaganda Goebbels vs Siaran Sekutu (Februari 1945)',
        headline: 'Angka Korban Berbeda Tajam Antara Berlin dan London',
        narrative: 'Propaganda Jerman menggelembungkan korban hingga ratusan ribu jiwa untuk menggalang simpati dan kebencian; siaran Sekutu membingkainya sebagai penghancuran pusat komunikasi militer.',
        blindSpot: 'Dampak kehancuran dahsyat terhadap kawasan kota tua dan ribuan pengungsi sipil menjadi perdebatan moral.'
      },
      declassified: {
        source: 'Komisi Sejarawan Kota Dresden',
        revealYear: '2010',
        headline: 'Verifikasi Ilmiah Menetapkan ±22.700–25.000 Korban Tewas',
        narrative: 'Penelitian arsip pemakaman dan catatan kepolisian yang memakan waktu bertahun-tahun mengoreksi klaim propaganda lama yang terlalu tinggi sekaligus memvalidasi beratnya tragedi sipil.'
      }
    },
    'e4-4': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Sensor Pers Kolonial Inggris di India (1943–1944)',
        headline: 'Kekurangan Pangan Akibat Cuaca dan Gangguan Perang',
        narrative: 'Otoritas kolonial melarang penerbitan foto dan laporan tajam mengenai kelaparan Bengal serta menyebutnya terutama sebagai bencana alam dan kegagalan panen.',
        blindSpot: 'Kebijakan ekspor pangan, inflasi masa perang, dan penundaan bantuan dari pemerintah pusat London disembunyikan dari publik.'
      },
      declassified: {
        source: 'Komisi Penyelidikan Famine & Studi Amartya Sen',
        revealYear: '1945 / 1981',
        headline: 'Kegagalan Kebijakan dan Distribusi Memperparah Kelaparan',
        narrative: 'Analisis ekonomi dan arsip kolonial membuktikan kelaparan yang menewaskan 2–3 juta jiwa itu terutama dipicu kegagalan distribusi, kenaikan harga, dan kebijakan masa perang Inggris—bukan semata kurangnya panen.'
      }
    },
    'e4-5': {
      distortionLevel: 'sedang',
      contemporary: {
        source: 'Headline Utama Kemenangan & Peta Front (1944–1945)',
        headline: 'Fokus Publik Tertuju pada Kemenangan Militer, Bukan Pengungsi',
        narrative: 'Pada akhir perang, liputan utama media besar lebih memusatkan perhatian pada perebutan kota dan parade kemenangan daripada gelombang jutaan orang telantar.',
        blindSpot: 'Skala krisis pengungsi lintas batas Eropa dan Asia kerap tersisih dari narasi heroik kemenangan perang.'
      },
      declassified: {
        source: 'Arsip UNRRA & UNHCR Pascaperang',
        revealYear: '1945 – 1951',
        headline: 'Krisis Kemanusiaan yang Melahirkan Hukum Pengungsi Modern',
        narrative: 'Lebih dari 60 juta orang di Eropa dan Asia terusir dari rumah mereka, memaksa masyarakat internasional merumuskan Konvensi Pengungsi 1951.'
      }
    },

    // ----------------------------------------------------------------------
    // FASE 5: AKHIR PERANG & PASCAPERANG
    // ----------------------------------------------------------------------
    'e5-1': {
      distortionLevel: 'rendah',
      contemporary: {
        source: 'Radio & Surat Kabar Dunia (8 Mei 1945)',
        headline: 'Perang di Eropa Berakhir, Jutaan Warga Bersorak',
        narrative: 'Sebagian besar media melaporkan penyerahan tanpa syarat Jerman sebagai akhir penderitaan panjang di Benua Eropa.',
        blindSpot: 'Perang masih berkecamuk hebat di Asia-Pasifik, dan ketegangan awal antara Sekutu Barat dan Uni Soviet mulai mengeras.'
      },
      declassified: {
        source: 'Arsip Konferensi Yalta & Potsdam',
        revealYear: '1945 – 1950-an',
        headline: 'Kemenangan Bersama yang Sekaligus Membuka Perang Dingin',
        narrative: 'Catatan pertemuan Sekutu memperlihatkan perbedaan kepentingan tajam atas masa depan Eropa Timur dan Jerman yang kelak membelah dunia menjadi dua blok.'
      }
    },
    'e5-2': {
      distortionLevel: 'tinggi',
      contemporary: {
        source: 'Siaran Presiden AS & Sensor Pendudukan (Agustus 1945)',
        headline: 'Senjata Baru Mempercepat Berakhirnya Perang',
        narrative: 'Laporan resmi menonjolkan bom atom sebagai langkah tegas untuk menghindari invasi darat yang memakan banyak korban tentara Sekutu.',
        blindSpot: 'Foto dampak radiasi jangka panjang serta kondisi warga sipil Jepang disensor ketat selama masa pendudukan Sekutu.'
      },
      declassified: {
        source: 'Arsip Proyek Manhattan & Dokumen Jepang',
        revealYear: '1950-an – 1970-an',
        headline: 'Perdebatan Kompleks antara Militer, Kemanusiaan, dan Geopolitik',
        narrative: 'Arsip menunjukkan selain pertimbangan menghindari invasi darat, faktor diplomasi terhadap Uni Soviet dan dorongan menguji efek senjata baru turut mewarnai keputusan pimpinan AS.'
      }
    },
    'e5-3': {
      distortionLevel: 'sedang',
      contemporary: {
        source: 'Radio Tersembunyi vs Siaran Resmi Jepang/Belanda (1945)',
        headline: 'Kabar Kemerdekaan Menyebar Terbatas di Tengah Sensor',
        narrative: 'Tentara pendudukan Jepang berusaha meredam siaran Proklamasi di Jakarta, sementara berita awal di luar negeri sempat membingkainya sebagai gerakan politik lokal semata.',
        blindSpot: 'Kuatnya dukungan rakyat lintas daerah dan struktur pemerintahan baru Indonesia diremehkan oleh laporan kolonial.'
      },
      declassified: {
        source: 'Arsip Nasional RI, Dokumen Belanda & PBB',
        revealYear: '1945 – 1949',
        headline: 'Tonggak Kedaulatan yang Diuji lewat Diplomasi dan Revolusi',
        narrative: 'Dokumen internasional membuktikan Proklamasi 17 Agustus 1945 menjadi fondasi perjuangan kemerdekaan yang puncaknya diakui dunia melalui Konferensi Meja Bundar 1949.'
      }
    },
    'e5-4': {
      distortionLevel: 'rendah',
      contemporary: {
        source: 'Pers Internasional (Oktober 1945)',
        headline: 'Piagam PBB Resmi Berlaku untuk Mencegah Perang Dunia III',
        narrative: 'Media global menyambut kelahiran PBB dengan optimisme tinggi sebagai forum damai yang akan menggantikan kegagalan Liga Bangsa-Bangsa.',
        blindSpot: 'Kompromi hak veto lima negara pemenang perang sejak awal sudah menanamkan keterbatasan struktural dalam menyelesaikan konflik antarblok.'
      },
      declassified: {
        source: 'Arsip Negosiasi Dumbarton Oaks & San Francisco',
        revealYear: '1946 – 1960-an',
        headline: 'Kompromi Realpolitik di Balik Idealisme Perdamaian',
        narrative: 'Catatan perundingan menunjukkan negara-negara besar hanya bersedia bergabung jika hak veto melindungi kepentingan vital mereka, menjelaskan dinamika buntu PBB selama Perang Dingin.'
      }
    },
    'e5-5': {
      distortionLevel: 'rendah',
      contemporary: {
        source: 'Liputan Internasional Sidang Nuremberg (1945–1946)',
        headline: 'Pemimpin Rezim Nazi Diadili atas Kejahatan Perang',
        narrative: 'Pers global menyoroti sidang ini sebagai langkah bersejarah yang menegaskan bahwa pelaku kejahatan kemanusiaan tidak kebal hukum.',
        blindSpot: 'Sebagian kritikus saat itu mencatat hanya pihak kalah yang diadili ("keadilan pemenang") sementara beberapa tindakan keras Sekutu tidak dibahas.'
      },
      declassified: {
        source: 'Arsip Hukum Internasional & Transkrip Lengkap',
        revealYear: '1946 – 1990-an',
        headline: 'Preseden Utama Hukum Kemanusiaan Modern',
        narrative: 'Meski memiliki keterbatasan politik pada masanya, Prinsip Nuremberg menjadi fondasi utama Mahkamah Pidana Internasional (ICC) dan larangan kejahatan terhadap kemanusiaan hingga hari ini.'
      }
    }
  };
})();
