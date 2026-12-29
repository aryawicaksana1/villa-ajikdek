/* =====================================================================
   VILLA AJIDEK — LOVINA, BULELENG, BALI
   Konfigurasi Pemilik (Ubah di sini dengan mudah!)
   ===================================================================== */
const VILLA_CONFIG = {
  name: "Villa Ajidek",
  location: "Lovina, Buleleng, Bali",
  whatsappNumber: "6281234567890", // Format internasional tanpa + atau spasi
  email: "hello@villaajidek.com",
  baseRateIDR: 850000,            // Tarif per malam (IDR)
  cleaningFeeIDR: 150000,         // Biaya kebersihan sekali per menginap
  usdExchangeRate: 15800,         // Kurs estimasi konversi tampilan USD
  maxGuests: 6,
  discounts: {
    weekly: { minNights: 7, rate: 0.10 },   // 10% untuk 7+ malam
    monthly: { minNights: 30, rate: 0.20 }, // 20% untuk 30+ malam
  },
  addonsIDR: {
    dolphin: { labelId: "Sunrise Dolphin Tour (perahu)", labelEn: "Sunrise Dolphin Tour (boat)", price: 350000, perNight: false },
    airport: { labelId: "Antar-Jemput Bandara DPS (1 arah)", labelEn: "Airport Transfer DPS (1 way)", price: 650000, perNight: false },
    scooter: { labelId: "Sewa Motor", labelEn: "Scooter Rental", price: 85000, perNight: true },
  },
};

/* =====================================================================
   GALLERY DATA (termasuk foto asli milik pemilik)
   ===================================================================== */
const GALLERY_ITEMS = [
  {
    src: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=85",
    capId: "Fasad Tropis & Teras Pagi (Ilustrasi)",
    capEn: "Tropical Facade & Morning Terrace (Preview)",
  },
  {
    src: "gambar/WhatsApp Image 2026-07-23 at 05.52.35.jpeg",
    capId: "Area TV & Furnitur Kayu Jati (Foto Asli Unit)",
    capEn: "TV Lounge & Natural Teak Furniture (Actual Unit Photo)",
  },
  {
    src: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85",
    capId: "Ruang Tamu Terhubung Dapur Terbuka (Ilustrasi)",
    capEn: "Open-Plan Living Room & Kitchen (Preview)",
  },
  {
    src: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1400&q=85",
    capId: "Kamar Tidur Utama (Ilustrasi)",
    capEn: "Master Bedroom (Preview)",
  },
  {
    src: "https://images.unsplash.com/photo-1605346434674-a440ca4dc4c0?auto=format&fit=crop&w=1400&q=85",
    capId: "Kamar Tidur Kedua (Ilustrasi)",
    capEn: "Second Guest Bedroom (Preview)",
  },
  {
    src: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1400&q=85",
    capId: "Kamar Mandi Modern dengan Rain Shower (Ilustrasi)",
    capEn: "Modern Bathroom with Rain Shower (Preview)",
  },
  {
    src: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=85",
    capId: "Taman Tropis Pribadi & Sudut Kopi (Ilustrasi)",
    capEn: "Private Tropical Garden & Coffee Corner (Preview)",
  },
  {
    src: "https://images.unsplash.com/photo-1553863077-5342c5526545?auto=format&fit=crop&w=1600&q=85",
    capId: "Sunrise di Pantai Lovina (5 Menit)",
    capEn: "Sunrise at Lovina Beach (5 Minutes)",
  },
];

/* =====================================================================
   FLOORPLAN ZONES DATA
   ===================================================================== */
const FLOORPLAN_ZONES = {
  garden: {
    img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=85",
    badge: { id: "Luar Ruang", en: "Outdoor" },
    title: { id: "Taman Tropis Pribadi", en: "Private Tropical Garden" },
    desc: {
      id: "Halaman hijau privat dengan pepohonan tropis, bunga kamboja, dan teras santai untuk menikmati kopi pagi atau bersantai sore di udara segar Lovina.",
      en: "A lush private lawn with tropical palms, frangipani trees, and a shaded terrace ideal for morning coffee or peaceful evenings in Lovina's breeze.",
    },
    tags: {
      id: ["Halaman Privat", "Area Duduk Teras", "Cahaya Alami"],
      en: ["Private Lawn", "Terrace Seating", "Fresh Breeze"],
    },
  },
  living: {
    img: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85",
    badge: { id: "Area Utama", en: "Main Space" },
    title: { id: "Ruang Tamu & Dapur Terbuka", en: "Living Room & Connected Kitchen" },
    desc: {
      id: "Tata ruang tanpa sekat yang menghubungkan area santai (sofa & TV dengan meja kayu jati) langsung ke meja makan dan dapur siap pakai.",
      en: "An inviting open-plan heart of the villa connecting the cozy TV lounge (teak console & sofa) directly to the dining area and equipped kitchen.",
    },
    tags: {
      id: ["Open-Plan", "TV & Kayu Jati", "Kompor & Kulkas"],
      en: ["Open-Plan", "TV & Teak Console", "Stove & Fridge"],
    },
  },
  bedroom1: {
    img: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1400&q=85",
    badge: { id: "Kamar 01", en: "Bedroom 01" },
    title: { id: "Kamar Tidur Utama", en: "Master Bedroom" },
    desc: {
      id: "Kamar tenang dengan tempat tidur queen kayu jati, seprai katun bersih, AC dingin, gorden blackout cokelat, dan pemandangan hijau.",
      en: "A serene master retreat with a natural teak queen bed, crisp white linens, cool air conditioning, blackout curtains, and garden light.",
    },
    tags: {
      id: ["Queen Bed", "AC", "Gorden Blackout"],
      en: ["Queen Bed", "AC", "Blackout Curtains"],
    },
  },
  bedroom2: {
    img: "https://images.unsplash.com/photo-1605346434674-a440ca4dc4c0?auto=format&fit=crop&w=1400&q=85",
    badge: { id: "Kamar 02", en: "Bedroom 02" },
    title: { id: "Kamar Tidur Kedua", en: "Second Bedroom" },
    desc: {
      id: "Sangat nyaman untuk pasangan kedua, teman perjalanan, atau anak-anak. Lengkap dengan AC, lemari kayu, dan jendela menghadap taman.",
      en: "Warm and bright for a second couple, friends, or children—complete with air conditioning, teak accents, and leafy garden views.",
    },
    tags: {
      id: ["Queen Bed", "AC", "Garden View"],
      en: ["Queen Bed", "AC", "Garden View"],
    },
  },
  bathroom1: {
    img: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1400&q=85",
    badge: { id: "Kamar Mandi 01", en: "Bathroom 01" },
    title: { id: "Kamar Mandi 1 (Modern)", en: "Bathroom 1 (Modern)" },
    desc: {
      id: "Dilengkapi rain shower air panas & dingin, cermin bingkai kayu jati, wastafel keramik, handuk bersih, dan pencahayaan hangat.",
      en: "Features a hot/cold rain shower, teak-framed mirror, ceramic vessel sink, fresh white towels, and soft natural daylight.",
    },
    tags: {
      id: ["Air Panas", "Rain Shower", "Handuk Bersih"],
      en: ["Hot Water", "Rain Shower", "Fresh Towels"],
    },
  },
  bathroom2: {
    img: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1400&q=85",
    badge: { id: "Kamar Mandi 02", en: "Bathroom 02" },
    title: { id: "Kamar Mandi 2 (Privat)", en: "Bathroom 2 (Private)" },
    desc: {
      id: "Kamar mandi kedua dengan standar kebersihan hotel, rain shower air panas/dingin, dan akses mudah untuk penghuni kamar kedua & tamu.",
      en: "Second spotless bathroom with hot/cold rain shower and convenient access for bedroom 2 guests—no morning waiting.",
    },
    tags: {
      id: ["Air Panas", "Rain Shower", "Bersih & Luas"],
      en: ["Hot Water", "Rain Shower", "Spotless & Airy"],
    },
  },
};

/* =====================================================================
   BILINGUAL DICTIONARY (ID / EN)
   ===================================================================== */
const I18N = {
  id: {
    skip: "Lewati ke konten utama",
    "nav.about": "Tentang",
    "nav.rooms": "Ruangan",
    "nav.gallery": "Galeri",
    "nav.amenities": "Fasilitas",
    "nav.lovina": "Lovina",
    "nav.rates": "Tarif",
    "nav.reviews": "Ulasan",
    "nav.location": "Lokasi",
    "nav.book": "Pesan",
    "hero.eyebrow": "Lovina • Buleleng • Bali Utara",
    "hero.title": "Ketenangan Tropis di Pesisir Utara Bali",
    "hero.subtitle": "Villa pribadi modern dengan 2 kamar tidur nyaman, 2 kamar mandi bersih, taman tropis asri, serta ruang tamu terbuka yang menyatu dengan dapur—hanya beberapa menit dari Pantai Lovina.",
    "hero.spec1": "2 Kamar Tidur",
    "hero.spec2": "2 Kamar Mandi",
    "hero.spec3": "Taman Pribadi",
    "hero.spec4": "Living & Dapur",
    "hero.ctaExplore": "Jelajahi Ruangan",
    "hero.ctaGallery": "Lihat Galeri",
    "booking.perNight": "/ malam",
    "booking.directBadge": "Booking Langsung",
    "booking.subtitle": "Cek estimasi biaya menginap & kirim reservasi instan langsung ke pemilik.",
    "booking.checkin": "Check-in",
    "booking.checkout": "Check-out",
    "booking.guestName": "Nama (Opsional)",
    "booking.guestContact": "WA / Email",
    "booking.guests": "Jumlah Tamu",
    "booking.guestsHint": "Maks. 6 tamu (ideal 4)",
    "booking.addonsTitle": "Tambahan Opsional",
    "booking.cleaning": "Biaya kebersihan",
    "booking.addonsCost": "Layanan tambahan",
    "booking.total": "Total Estimasi",
    "booking.ctaWhatsapp": "Pesan via WhatsApp",
    "booking.ctaSummary": "Lihat ringkasan & simpan permintaan",
    "booking.trust1": "✓ Tanpa biaya agen",
    "booking.trust2": "✓ Konfirmasi cepat",
    "addons.dolphin": "Sunrise Dolphin Tour",
    "addons.airport": "Antar-Jemput Bandara",
    "addons.scooter": "Sewa Motor / hari",
    "stats.bedrooms": "Kamar Tidur Nyaman",
    "stats.bathrooms": "Kamar Mandi Modern",
    "stats.gardenVal": "Privat",
    "stats.garden": "Taman Tropis Asri",
    "stats.openVal": "Terbuka",
    "stats.open": "Living & Dapur Menyatu",
    "stats.beach": "Ke Pantai Lovina",
    "badges.realPhoto": "Foto Asli Unit",
    "about.eyebrow": "Tentang Villa Ajidek",
    "about.title": "Rumah tropis hangat di mana waktu berjalan lebih pelan",
    "about.p1": "Terletak di kawasan tenang Lovina, Kabupaten Buleleng, Villa Ajidek dirancang bagi wisatawan, pasangan, keluarga kecil, maupun pekerja jarak jauh yang menginginkan suasana Bali autentik—jauh dari keramaian dan dekat dengan keindahan laut utara Bali.",
    "about.p2": "Sentuhan furnitur kayu jati alami, dinding bernuansa krem hangat, serta ruang tamu yang langsung terhubung ke dapur menciptakan kenyamanan seperti rumah sendiri. Di luar, taman tropis pribadi menyambut Anda dengan udara segar setiap pagi sebelum berangkat melihat lumba-lumba di Pantai Lovina.",
    "about.pillar1Title": "Suasana Tenang & Privat",
    "about.pillar1Desc": "Lingkungan aman dan damai, cocok untuk istirahat penuh kualitas.",
    "about.pillar2Title": "Ruang Terbuka & Fungsional",
    "about.pillar2Desc": "Ruang tamu nyaman menyatu langsung dengan dapur lengkap untuk memasak.",
    "about.pillar3Title": "Strategis ke Wisata Buleleng",
    "about.pillar3Desc": "Dekat Pantai Lovina, Air Panas Banjar, Brahmavihara-Arama, & air terjun.",
    "rooms.eyebrow": "Tata Ruang & Kamar",
    "rooms.title": "Dirancang nyaman untuk seluruh tamu",
    "rooms.desc": "Klik area pada denah interaktif atau pilih ruangan di bawah untuk melihat detail 2 kamar tidur, 2 kamar mandi, ruang tamu terhubung dapur, dan taman tropis.",
    "floorplan.title": "Denah Konsep Interaktif (Ilustrasi)",
    "floorplan.hint": "Ketuk atau klik salah satu ruangan pada denah untuk melihat detailnya.",
    "roomCards.bed1Title": "Kamar Tidur Utama",
    "roomCards.bed1Desc": "Tempat tidur queen kayu jati, seprai katun bersih, AC dingin, gorden blackout, dan jendela menghadap taman hijau.",
    "roomCards.bed2Title": "Kamar Tidur Kedua",
    "roomCards.bed2Desc": "Nyaman untuk keluarga atau teman perjalanan. Dilengkapi AC, pencahayaan hangat, lemari kayu, dan pemandangan pepohonan.",
    "roomCards.livingTitle": "Ruang Tamu & Dapur Terbuka",
    "roomCards.livingDesc": "Area berkumpul tanpa sekat dengan sofa nyaman, TV layar datar, meja makan, kompor, kulkas, ketel, dan peralatan masak lengkap.",
    "roomCards.bathTitle": "2 Kamar Mandi Modern",
    "roomCards.bathDesc": "Keduanya bersih dan lapang dengan rain shower air panas/dingin, cermin bingkai kayu jati, wastafel keramik, handuk, dan sabun.",
    "roomCards.ensuite": "Akses KM 1",
    "roomCards.accessBath2": "Akses KM 2",
    "roomCards.fullKitchen": "Dapur Lengkap",
    "roomCards.hotWater": "Air Panas",
    "roomCards.towels": "Handuk",
    "gallery.eyebrow": "Galeri Foto",
    "gallery.title": "Lihat setiap sudut suasana villa",
    "gallery.filterAll": "Semua",
    "gallery.filterInterior": "Interior",
    "gallery.filterRooms": "Kamar & Mandi",
    "gallery.filterGarden": "Taman & Luar",
    "gallery.filterLovina": "Lovina",
    "gallery.cap0": "Fasad Tropis & Teras Pagi",
    "gallery.cap1": "Area TV & Furnitur Kayu Jati (Asli)",
    "gallery.cap2": "Ruang Tamu Terhubung Dapur",
    "gallery.cap3": "Kamar Tidur Utama",
    "gallery.cap4": "Kamar Tidur Kedua",
    "gallery.cap5": "Kamar Mandi Rain Shower",
    "gallery.cap6": "Taman Tropis & Sudut Kopi",
    "gallery.cap7": "Sunrise di Pantai Lovina (5 Menit)",
    "gallery.note": "* Foto bertanda <strong>Foto Asli Unit</strong> berasal dari folder <code>gambar/</code>. Foto lainnya adalah ilustrasi sementara yang dapat diganti dengan foto asli villa kapan saja.",
    "amenities.eyebrow": "Fasilitas Lengkap",
    "amenities.title": "Semua yang Anda butuhkan untuk tinggal nyaman",
    "amenities.desc": "Cocok untuk liburan singkat keluarga maupun tinggal jangka panjang di Bali Utara.",
    "amenities.wifiTitle": "WiFi Cepat",
    "amenities.wifiDesc": "Stabil untuk streaming hiburan maupun remote working / video call.",
    "amenities.acTitle": "AC di Kedua Kamar",
    "amenities.acDesc": "Tidur nyenyak sejuk setiap malam dengan gorden blackout tebal.",
    "amenities.kitchenTitle": "Dapur Siap Pakai",
    "amenities.kitchenDesc": "Kompor gas, kulkas, ketel listrik, panci, wajan, & alat makan lengkap.",
    "amenities.tvTitle": "TV & Meja Jati",
    "amenities.tvDesc": "Area hiburan santai dengan televisi dinding, meja & cermin kayu jati.",
    "amenities.gardenTitle": "Taman Pribadi",
    "amenities.gardenDesc": "Ruang hijau asri dan teras duduk santai untuk kopi pagi atau baca buku.",
    "amenities.bathTitle": "2 KM Air Panas",
    "amenities.bathDesc": "Shower air panas & dingin, handuk segar, dan perlengkapan mandi dasar.",
    "amenities.parkTitle": "Parkir Privat Gratis",
    "amenities.parkDesc": "Akses parkir aman untuk mobil maupun sepeda motor sewaan Anda.",
    "amenities.tourTitle": "Bantuan Tur & Motor",
    "amenities.tourDesc": "Kami bantu atur perahu lumba-lumba, sewa motor, & antar-jemput bandara.",
    "lovina.eyebrow": "Jelajah Lovina & Buleleng",
    "lovina.title": "Gerbang menuju keajaiban Bali Utara",
    "lovina.desc": "Dari matahari terbit bersama lumba-lumba hingga pemandian air panas dan air terjun tersembunyi—semuanya mudah dijangkau.",
    "lovina.spotlightTag": "Pengalaman Wajib • 5 Menit",
    "lovina.spotlightTitle": "Sunrise Dolphin Tour di Pantai Lovina",
    "lovina.spotlightDesc": "Mulai pagi pukul 05.30 dengan perahu tradisional jukung melewati lautan tenang Bali Utara. Saksikan kawanan lumba-lumba liar berenang bebas di bawah warna langit fajar yang memukau—pengalaman tak terlupakan dari Buleleng.",
    "lovina.spotlightCta": "Tambahkan ke Estimasi Menginap",
    "lovina.catRelax": "Relaksasi",
    "lovina.catCulture": "Budaya",
    "lovina.catNature": "Alam",
    "lovina.catDining": "Kuliner & Pantai",
    "lovina.catAdventure": "Laut",
    "lovina.a1Title": "Air Panas Banjar",
    "lovina.a1Desc": "Kolam air panas alami bernuansa taman tropis dengan pancuran naga khas Bali yang menenangkan.",
    "lovina.a2Title": "Brahmavihara-Arama",
    "lovina.a2Desc": "Vihara Buddha terbesar di Bali dengan arsitektur menawan, taman damai, dan panorama perbukitan.",
    "lovina.a3Title": "Air Terjun Gitgit",
    "lovina.a3Desc": "Air terjun ikonik di tengah hutan sejuk Buleleng dengan jalur jalan kaki yang mudah dijangkau.",
    "lovina.a4Title": "Air Terjun Sekumpul",
    "lovina.a4Desc": "Sering disebut sebagai salah satu air terjun terindah di Bali—sempurna untuk pecinta petualangan.",
    "lovina.a5Title": "Kafe & Warung Pesisir",
    "lovina.a5Desc": "Pilihan seafood segar, warung tradisional Bali, serta kafe sunset santai di sepanjang pantai Lovina.",
    "lovina.a6Title": "Snorkeling Terumbu Lovina",
    "lovina.a6Desc": "Perairan tenang dengan visibilitas jernih—ramah untuk pemula maupun keluarga yang ingin snorkeling.",
    "rates.eyebrow": "Pilihan Paket Sewa",
    "rates.title": "Transparan, fleksibel, & hemat untuk tinggal lebih lama",
    "rates.desc": "Seluruh harga mencakup pemakaian penuh 2 kamar tidur, 2 kamar mandi, ruang tamu, dapur lengkap, dan taman pribadi.",
    "rates.t1Name": "Sewa Harian",
    "rates.t1Desc": "Ideal untuk liburan akhir pekan & short escape 1–6 malam.",
    "rates.t2Name": "Paket Mingguan",
    "rates.t2Desc": "Nikmati ritme santai Bali Utara minimal 7–29 malam.",
    "rates.t3Name": "Bulanan & Workation",
    "rates.t3Desc": "Cocok untuk digital nomad, pensiunan, atau long stay 30+ malam.",
    "rates.popular": "Paling Populer • −10%",
    "rates.f1": "Seluruh villa privat (2 KT / 2 KM)",
    "rates.f2": "WiFi, listrik dasar & air panas",
    "rates.f3": "Dapur & ruang tamu lengkap",
    "rates.f4": "Parkir privat & taman pribadi",
    "rates.f5": "Diskon otomatis 10% di kalkulator",
    "rates.f6": "Pembersihan rutin mingguan",
    "rates.f7": "Prioritas bantuan tur & sewa motor",
    "rates.f8": "Diskon otomatis 20% di kalkulator",
    "rates.f9": "Perawatan taman rutin",
    "rates.f10": "Jadwal check-in/out fleksibel",
    "rates.ctaDaily": "Pilih (2 Malam)",
    "rates.ctaWeekly": "Pilih (7 Malam)",
    "rates.ctaMonthly": "Pilih (30 Malam)",
    "rates.footnote": "* Tarif di atas adalah contoh awal yang mudah diubah pemilik melalui file konfigurasi <code>app.js</code>.",
    "reviews.eyebrow": "Kesan Wisatawan",
    "reviews.title": "Kenapa tamu betah menginap di Lovina",
    "reviews.sampleBadge": "Contoh Ulasan Template",
    "reviews.r1": "“Suasananya benar-benar tenang dan bersih. Suka sekali ruang tamunya yang menyatu dengan dapur—kami bisa sarapan santai sebelum berangkat melihat lumba-lumba!”",
    "reviews.r2": "“Pas sekali untuk liburan keluarga kecil berempat. Dua kamar tidur dan dua kamar mandi bikin semuanya nyaman, dan tamannya hijau asri buat anak-anak.”",
    "reviews.r3": "“Menginap dua minggu sambil kerja jarak jauh dari Bali Utara. Lingkungannya damai, aksen kayu hangat, WiFi stabil, dan hanya beberapa menit ke pantai.”",
    "faq.eyebrow": "Pertanyaan Umum",
    "faq.title": "Informasi penting sebelum check-in",
    "faq.desc": "Masih ada pertanyaan lain? Jangan ragu menghubungi kami langsung melalui WhatsApp atau formulir di bawah.",
    "faq.q1": "Jam berapa waktu check-in dan check-out?",
    "faq.a1": "Check-in standar mulai pukul 14.00 WITA dan check-out maksimal pukul 12.00 WITA. Early check-in atau late check-out fleksibel mengikuti ketersediaan jadwal.",
    "faq.q2": "Apakah dapur bisa digunakan untuk memasak penuh?",
    "faq.a2": "Ya! Dapur yang terhubung langsung dengan ruang tamu sudah dilengkapi kompor, kulkas, ketel, panci, wajan, dan peralatan makan untuk tamu.",
    "faq.q3": "Apakah pemilik bisa bantu mengatur Dolphin Tour atau antar-jemput bandara?",
    "faq.a3": "Tentu. Anda cukup mencentang layanan tambahan di kalkulator pemesanan atau sebutkan di pesan WhatsApp—kami bantu koordinasikan dengan pengemudi & nelayan lokal terpercaya di Lovina.",
    "faq.q4": "Berapa kapasitas maksimal tamu?",
    "faq.a4": "Villa sangat ideal untuk 4 tamu dewasa dengan 2 kamar tidur utama dan 2 kamar mandi, serta dapat menampung hingga 6 tamu (dengan pengaturan ekstra kasur bila diperlukan).",
    "faq.q5": "Apakah tersedia parkir untuk mobil dan motor?",
    "faq.a5": "Ya, tersedia area parkir privat gratis yang aman untuk kendaraan tamu maupun motor sewaan selama menginap.",
    "location.eyebrow": "Lokasi & Kontak",
    "location.title": "Lovina, Kabupaten Buleleng, Bali",
    "location.desc": "Berada di kawasan pesisir utara Bali yang terkenal tenang, sejuk, dan ramah wisatawan—mudah diakses dari Singaraja maupun Bandara Ngurah Rai.",
    "location.d1": "Pantai Lovina",
    "location.d2": "Kota Singaraja",
    "location.d3": "Air Panas Banjar",
    "location.d4": "Bandara DPS",
    "location.openMap": "Buka di Google Maps",
    "contact.title": "Tanya Ketersediaan & Negosiasi",
    "contact.subtitle": "Ingin menginap jangka panjang, sewa keluarga, atau ada permintaan khusus? Kirim pesan Anda di sini.",
    "contact.name": "Nama Lengkap",
    "contact.reach": "Email atau Nomor WhatsApp",
    "contact.message": "Pesan / Rencana Tanggal",
    "contact.submit": "Kirim Pesan via WhatsApp",
    "footer.desc": "Villa privat modern 2 kamar tidur & 2 kamar mandi dengan taman tropis asri serta ruang tamu terhubung dapur di Lovina, Bali Utara.",
    "footer.explore": "Navigasi",
    "footer.stay": "Informasi Menginap",
    "footer.contact": "Hubungi Kami",
    "footer.adminLink": "Panel Pemilik",
    "footer.editTip": "Dilindungi backend aman (SQLite + CSRF + Rate Limit)",
    "summary.eyebrow": "Ringkasan Permintaan",
    "summary.title": "Estimasi Reservasi Villa Ajidek",
    "summary.copy": "Salin Teks Ringkasan",
  },
  en: {
    skip: "Skip to main content",
    "nav.about": "About",
    "nav.rooms": "Spaces",
    "nav.gallery": "Gallery",
    "nav.amenities": "Amenities",
    "nav.lovina": "Lovina",
    "nav.rates": "Rates",
    "nav.reviews": "Reviews",
    "nav.location": "Location",
    "nav.book": "Book Now",
    "hero.eyebrow": "Lovina • Buleleng • North Bali",
    "hero.title": "Your Private Tropical Retreat in North Bali",
    "hero.subtitle": "A modern 2-bedroom, 2-bathroom villa with a lush private garden and an open-plan living room connected to a full kitchen—just minutes from calm Lovina Beach.",
    "hero.spec1": "2 Bedrooms",
    "hero.spec2": "2 Bathrooms",
    "hero.spec3": "Private Garden",
    "hero.spec4": "Living & Kitchen",
    "hero.ctaExplore": "Explore Spaces",
    "hero.ctaGallery": "View Gallery",
    "booking.perNight": "/ night",
    "booking.directBadge": "Direct Booking",
    "booking.subtitle": "Check your stay estimate & send an instant reservation request to the host.",
    "booking.checkin": "Check-in",
    "booking.checkout": "Check-out",
    "booking.guestName": "Name (Optional)",
    "booking.guestContact": "WhatsApp / Email",
    "booking.guests": "Guests",
    "booking.guestsHint": "Max 6 guests (ideal for 4)",
    "booking.addonsTitle": "Optional Add-ons",
    "booking.cleaning": "Cleaning fee",
    "booking.addonsCost": "Optional add-ons",
    "booking.total": "Estimated Total",
    "booking.ctaWhatsapp": "Book via WhatsApp",
    "booking.ctaSummary": "View summary & save request",
    "booking.trust1": "✓ No agency fees",
    "booking.trust2": "✓ Fast confirmation",
    "addons.dolphin": "Sunrise Dolphin Tour",
    "addons.airport": "Airport Transfer",
    "addons.scooter": "Scooter / day",
    "stats.bedrooms": "Cozy Bedrooms",
    "stats.bathrooms": "Modern Bathrooms",
    "stats.gardenVal": "Private",
    "stats.garden": "Lush Tropical Garden",
    "stats.openVal": "Open",
    "stats.open": "Living & Kitchen Flow",
    "stats.beach": "To Lovina Beach",
    "badges.realPhoto": "Actual Unit Photo",
    "about.eyebrow": "About Villa Ajidek",
    "about.title": "A warm tropical home where time slows down",
    "about.p1": "Tucked away in peaceful Lovina, Buleleng Regency, Villa Ajidek is designed for travelers, couples, small families, and remote workers looking for authentic Bali—away from heavy crowds and close to North Bali's calm coastline.",
    "about.p2": "Natural teak wood accents, warm cream walls, and a living room flowing directly into the kitchen make it feel effortlessly like home. Outside, a private tropical garden welcomes you every morning before heading out to watch sunrise dolphins at Lovina Beach.",
    "about.pillar1Title": "Quiet & Private Atmosphere",
    "about.pillar1Desc": "A peaceful, safe neighborhood built for deeply restful stays.",
    "about.pillar2Title": "Seamless Open Living",
    "about.pillar2Desc": "Relax in a bright lounge connected directly to a fully equipped kitchen.",
    "about.pillar3Title": "Easy Access to North Bali",
    "about.pillar3Desc": "Close to Lovina Beach, Banjar Hot Springs, temples, and waterfalls.",
    "rooms.eyebrow": "Layout & Spaces",
    "rooms.title": "Thoughtfully designed for comfort",
    "rooms.desc": "Tap any area on the interactive floorplan or browse below to explore the 2 bedrooms, 2 bathrooms, connected living & kitchen, and tropical garden.",
    "floorplan.title": "Interactive Concept Layout (Illustration)",
    "floorplan.hint": "Tap or click any room on the floorplan to view details.",
    "roomCards.bed1Title": "Master Bedroom",
    "roomCards.bed1Desc": "Solid teak queen bed, crisp cotton linens, cool AC, blackout curtains, and daylight overlooking tropical greenery.",
    "roomCards.bed2Title": "Second Guest Bedroom",
    "roomCards.bed2Desc": "Ideal for families or friends traveling together. Equipped with AC, warm lighting, wooden storage, and garden views.",
    "roomCards.livingTitle": "Open Living & Kitchen",
    "roomCards.livingDesc": "Connected gathering space with cozy sofa, wall-mounted TV, dining table, gas stove, fridge, kettle, and cookware.",
    "roomCards.bathTitle": "2 Modern Bathrooms",
    "roomCards.bathDesc": "Both are spotless and bright with hot/cold rain showers, teak-framed mirrors, ceramic vessel sinks, and fresh towels.",
    "roomCards.ensuite": "Bath 1 Access",
    "roomCards.accessBath2": "Bath 2 Access",
    "roomCards.fullKitchen": "Full Kitchen",
    "roomCards.hotWater": "Hot Water",
    "roomCards.towels": "Towels",
    "gallery.eyebrow": "Photo Gallery",
    "gallery.title": "A closer look at every corner",
    "gallery.filterAll": "All",
    "gallery.filterInterior": "Interior",
    "gallery.filterRooms": "Beds & Baths",
    "gallery.filterGarden": "Garden & Exterior",
    "gallery.filterLovina": "Lovina",
    "gallery.cap0": "Tropical Facade & Morning Terrace",
    "gallery.cap1": "TV Lounge & Teak Furniture (Actual Unit)",
    "gallery.cap2": "Living Room Connected to Kitchen",
    "gallery.cap3": "Master Bedroom",
    "gallery.cap4": "Second Guest Bedroom",
    "gallery.cap5": "Rain Shower Bathroom",
    "gallery.cap6": "Tropical Garden & Coffee Corner",
    "gallery.cap7": "Sunrise at Lovina Beach (5 Min)",
    "gallery.note": "* Photos marked <strong>Actual Unit Photo</strong> come from your <code>gambar/</code> folder. Other images are temporary previews ready to be replaced with your own photos.",
    "amenities.eyebrow": "Included Amenities",
    "amenities.title": "Everything you need for an effortless stay",
    "amenities.desc": "Equally comfortable for a short family escape or a month-long workation in North Bali.",
    "amenities.wifiTitle": "High-Speed WiFi",
    "amenities.wifiDesc": "Reliable connection for streaming, browsing, and remote video calls.",
    "amenities.acTitle": "AC in Both Bedrooms",
    "amenities.acDesc": "Sleep cool and soundly every night with thick blackout curtains.",
    "amenities.kitchenTitle": "Equipped Kitchen",
    "amenities.kitchenDesc": "Gas stove, refrigerator, electric kettle, cookware, and tableware.",
    "amenities.tvTitle": "TV & Teak Console",
    "amenities.tvDesc": "Wall-mounted TV paired with natural teak furniture and full-length mirror.",
    "amenities.gardenTitle": "Private Garden",
    "amenities.gardenDesc": "Lush greenery and shaded terrace seating for morning coffee or reading.",
    "amenities.bathTitle": "2 Hot-Water Baths",
    "amenities.bathDesc": "Hot/cold rain showers, clean towels, and starter bath essentials.",
    "amenities.parkTitle": "Free Private Parking",
    "amenities.parkDesc": "Secure on-site parking for your rental scooter or car.",
    "amenities.tourTitle": "Tours & Bike Help",
    "amenities.tourDesc": "We happily help arrange dolphin boats, scooters, and airport transfers.",
    "lovina.eyebrow": "Explore Lovina & Buleleng",
    "lovina.title": "Your gateway to North Bali wonders",
    "lovina.desc": "From sunrise dolphin watching to natural hot springs and jungle waterfalls—everything is within easy reach.",
    "lovina.spotlightTag": "Must-Do Experience • 5 Min",
    "lovina.spotlightTitle": "Sunrise Dolphin Tour at Lovina Beach",
    "lovina.spotlightDesc": "Set off at 05:30 AM aboard a traditional Balinese jukung boat across glassy waters. Watch wild dolphins swim freely beneath pastel sunrise skies—an unforgettable North Bali memory.",
    "lovina.spotlightCta": "Add to Stay Estimate",
    "lovina.catRelax": "Relax",
    "lovina.catCulture": "Culture",
    "lovina.catNature": "Nature",
    "lovina.catDining": "Beach & Dining",
    "lovina.catAdventure": "Ocean",
    "lovina.a1Title": "Banjar Hot Springs",
    "lovina.a1Desc": "Natural thermal pools set in lush tropical gardens with carved Balinese stone spouts.",
    "lovina.a2Title": "Brahmavihara-Arama",
    "lovina.a2Desc": "Bali's largest Buddhist monastery featuring serene courtyards and panoramic hill views.",
    "lovina.a3Title": "Gitgit Waterfall",
    "lovina.a3Desc": "An iconic jungle waterfall in the cool highlands of Buleleng with an easy scenic walk.",
    "lovina.a4Title": "Sekumpul Waterfall",
    "lovina.a4Desc": "Widely admired as one of Bali's most dramatic multi-tier waterfalls for day-trip explorers.",
    "lovina.a5Title": "Beachfront Cafes & Warungs",
    "lovina.a5Desc": "Fresh grilled seafood, Balinese home-cooked meals, and laid-back sunset cafes nearby.",
    "lovina.a6Title": "Lovina Reef Snorkeling",
    "lovina.a6Desc": "Calm coastal water with clear visibility—gentle and welcoming for beginners and families.",
    "rates.eyebrow": "Flexible Stay Packages",
    "rates.title": "Transparent rates with automatic long-stay savings",
    "rates.desc": "Every rate includes exclusive private use of 2 bedrooms, 2 bathrooms, living room, full kitchen, and garden.",
    "rates.t1Name": "Nightly Stay",
    "rates.t1Desc": "Ideal for weekend getaways & short escapes of 1–6 nights.",
    "rates.t2Name": "Weekly Retreat",
    "rates.t2Desc": "Slow down and explore North Bali over 7–29 nights.",
    "rates.t3Name": "Monthly & Workation",
    "rates.t3Desc": "Tailored for digital nomads, retirees, or 30+ night stays.",
    "rates.popular": "Most Popular • −10%",
    "rates.f1": "Entire private villa (2 BR / 2 BA)",
    "rates.f2": "WiFi, base utilities & hot water",
    "rates.f3": "Connected living room & full kitchen",
    "rates.f4": "Private parking & lush garden",
    "rates.f5": "Automatic 10% discount in calculator",
    "rates.f6": "Weekly housekeeping refresh",
    "rates.f7": "Priority dolphin tour & scooter help",
    "rates.f8": "Automatic 20% discount in calculator",
    "rates.f9": "Regular garden maintenance",
    "rates.f10": "Flexible check-in & check-out",
    "rates.ctaDaily": "Select (2 Nights)",
    "rates.ctaWeekly": "Select (7 Nights)",
    "rates.ctaMonthly": "Select (30 Nights)",
    "rates.footnote": "* Sample starting rates—easily editable by the owner inside <code>VILLA_CONFIG</code> in <code>app.js</code>.",
    "reviews.eyebrow": "Guest Impressions",
    "reviews.title": "Why travelers love staying in Lovina",
    "reviews.sampleBadge": "Sample Preview Reviews",
    "reviews.r1": "“So calm and spotless. We loved the living room flowing straight into the kitchen—slow morning breakfasts before catching the sunrise dolphins!”",
    "reviews.r2": "“Perfect fit for our small family of four. Having two bedrooms and two bathrooms made everything effortless, and the garden is wonderfully green.”",
    "reviews.r3": "“Stayed for two weeks to work remotely from North Bali. Super peaceful neighborhood, warm wooden details, reliable WiFi, and only minutes to the beach.”",
    "faq.eyebrow": "Frequently Asked Questions",
    "faq.title": "Helpful details before you arrive",
    "faq.desc": "Have another question? Message us directly on WhatsApp or use the inquiry form below.",
    "faq.q1": "What are the check-in and check-out times?",
    "faq.a1": "Standard check-in starts at 2:00 PM WITA and check-out is by 12:00 PM WITA. Early check-in or late check-out is flexible based on availability.",
    "faq.q2": "Can we cook full meals in the kitchen?",
    "faq.a2": "Yes! The open kitchen connected to the living room includes a gas stove, fridge, electric kettle, pots, pans, and dining tableware.",
    "faq.q3": "Can you arrange dolphin tours or airport transfers from Denpasar?",
    "faq.a3": "Absolutely. Simply toggle the add-ons in the booking calculator or mention them on WhatsApp—we coordinate trusted local captains and drivers.",
    "faq.q4": "How many guests can stay at Villa Ajidek?",
    "faq.a4": "Ideal for 4 adults across the 2 bedrooms and 2 bathrooms, with flexibility for up to 6 guests upon request.",
    "faq.q5": "Is parking available for scooters or a car?",
    "faq.a5": "Yes, complimentary secure private parking is included for your scooter or car during your stay.",
    "location.eyebrow": "Location & Contact",
    "location.title": "Lovina, Buleleng Regency, Bali",
    "location.desc": "Set along Bali's serene northern coast—welcoming, breezy, and easy to reach from Singaraja or Ngurah Rai International Airport.",
    "location.d1": "Lovina Beach",
    "location.d2": "Singaraja Town",
    "location.d3": "Banjar Springs",
    "location.d4": "DPS Airport",
    "location.openMap": "Open in Google Maps",
    "contact.title": "Ask Availability or Long-Stay Offer",
    "contact.subtitle": "Planning a family holiday, extended stay, or special request? Drop us a note anytime.",
    "contact.name": "Full Name",
    "contact.reach": "Email or WhatsApp Number",
    "contact.message": "Message / Preferred Dates",
    "contact.submit": "Send Message via WhatsApp",
    "footer.desc": "Modern private 2-bedroom, 2-bathroom villa with a tropical garden and connected living & kitchen in Lovina, North Bali.",
    "footer.explore": "Explore",
    "footer.stay": "Stay Info",
    "footer.contact": "Contact",
    "footer.adminLink": "Owner Panel",
    "footer.editTip": "Protected by secure backend (SQLite + CSRF + Rate Limit)",
    "summary.eyebrow": "Request Summary",
    "summary.title": "Villa Ajidek Reservation Estimate",
    "summary.copy": "Copy Summary Text",
  },
};

/* =====================================================================
   APP STATE
   ===================================================================== */
const state = {
  lang: "id",
  currency: "IDR",
  guests: 2,
  activeZone: "garden",
  lightboxIndex: 0,
};

/* =====================================================================
   HELPERS
   ===================================================================== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function formatMoney(amountIDR) {
  if (state.currency === "USD") {
    const usd = Math.round(amountIDR / VILLA_CONFIG.usdExchangeRate);
    return `$${usd.toLocaleString("en-US")}`;
  }
  return `Rp ${Math.round(amountIDR).toLocaleString("id-ID")}`;
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}

/* =====================================================================
   INITIALIZE DEFAULT DATES
   ===================================================================== */
function initDates() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const checkout = new Date(tomorrow);
  checkout.setDate(checkout.getDate() + 3);

  const checkinInput = $("#checkin-input");
  const checkoutInput = $("#checkout-input");
  const todayStr = toISODate(new Date());

  checkinInput.min = todayStr;
  checkoutInput.min = toISODate(tomorrow);
  checkinInput.value = toISODate(tomorrow);
  checkoutInput.value = toISODate(checkout);
}

/* =====================================================================
   BOOKING CALCULATION
   ===================================================================== */
function getBookingSnapshot() {
  const checkinVal = $("#checkin-input").value;
  const checkoutVal = $("#checkout-input").value;
  const errEl = $("#booking-error");

  const start = checkinVal ? new Date(`${checkinVal}T00:00:00`) : null;
  const end = checkoutVal ? new Date(`${checkoutVal}T00:00:00`) : null;

  let nights = 0;
  let error = "";

  if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    error = state.lang === "id" ? "Pilih tanggal check-in dan check-out." : "Please select check-in and check-out dates.";
  } else {
    nights = Math.round((end - start) / 86400000);
    if (nights < 1) {
      error = state.lang === "id" ? "Tanggal check-out harus setelah check-in." : "Check-out date must be after check-in.";
    }
  }

  errEl.hidden = !error;
  errEl.textContent = error;

  const safeNights = Math.max(nights, 1);
  const subtotal = safeNights * VILLA_CONFIG.baseRateIDR;

  let discountRate = 0;
  let discountLabel = "";
  if (safeNights >= VILLA_CONFIG.discounts.monthly.minNights) {
    discountRate = VILLA_CONFIG.discounts.monthly.rate;
    discountLabel = state.lang === "id" ? "Diskon Bulanan (20%)" : "Monthly Discount (20%)";
  } else if (safeNights >= VILLA_CONFIG.discounts.weekly.minNights) {
    discountRate = VILLA_CONFIG.discounts.weekly.rate;
    discountLabel = state.lang === "id" ? "Diskon Mingguan (10%)" : "Weekly Discount (10%)";
  }

  const discount = Math.round(subtotal * discountRate);
  const cleaning = VILLA_CONFIG.cleaningFeeIDR;

  const selectedAddons = $$("[data-addon]:checked").map((input) => input.value);
  let addonsTotal = 0;
  const addonLabels = [];
  selectedAddons.forEach((key) => {
    const item = VILLA_CONFIG.addonsIDR[key];
    if (!item) return;
    const cost = item.perNight ? item.price * safeNights : item.price;
    addonsTotal += cost;
    addonLabels.push(state.lang === "id" ? item.labelId : item.labelEn);
  });

  const total = subtotal - discount + cleaning + addonsTotal;

  return {
    valid: !error,
    checkin: checkinVal,
    checkout: checkoutVal,
    nights: safeNights,
    guests: state.guests,
    subtotal,
    discount,
    discountLabel,
    cleaning,
    addonsTotal,
    addonLabels,
    total,
  };
}

function updatePricingUI() {
  const s = getBookingSnapshot();
  const nightWord = state.lang === "id" ? "malam" : s.nights === 1 ? "night" : "nights";

  $("#hero-nightly-rate").textContent = formatMoney(VILLA_CONFIG.baseRateIDR);
  $("#mobile-bar-rate").textContent = formatMoney(VILLA_CONFIG.baseRateIDR);

  // Update tier cards
  $('[data-rate-tier="nightly"]').textContent = formatMoney(VILLA_CONFIG.baseRateIDR);
  $('[data-rate-tier="weekly"]').textContent = formatMoney(VILLA_CONFIG.baseRateIDR * (1 - VILLA_CONFIG.discounts.weekly.rate));
  $('[data-rate-tier="monthly"]').textContent = formatMoney(VILLA_CONFIG.baseRateIDR * (1 - VILLA_CONFIG.discounts.monthly.rate));

  $("#breakdown-nights-label").textContent = `${formatMoney(VILLA_CONFIG.baseRateIDR)} × ${s.nights} ${nightWord}`;
  $("#breakdown-subtotal").textContent = formatMoney(s.subtotal);

  const discountRow = $("#discount-row");
  if (s.discount > 0) {
    discountRow.hidden = false;
    $("#breakdown-discount-label").textContent = s.discountLabel;
    $("#breakdown-discount").textContent = `−${formatMoney(s.discount)}`;
  } else {
    discountRow.hidden = true;
  }

  $("#breakdown-cleaning").textContent = formatMoney(s.cleaning);

  const addonsRow = $("#addons-cost-row");
  if (s.addonsTotal > 0) {
    addonsRow.hidden = false;
    $("#breakdown-addons").textContent = formatMoney(s.addonsTotal);
  } else {
    addonsRow.hidden = true;
  }

  $("#breakdown-total").textContent = formatMoney(s.total);
  updateAvailabilityBadge(s.checkin, s.checkout, s.valid);
}

function buildReservationMessage(s) {
  const isID = state.lang === "id";
  const addonsLine = s.addonLabels.length ? s.addonLabels.join(", ") : (isID ? "Tidak ada" : "None");
  if (isID) {
    return [
      `Halo ${VILLA_CONFIG.name} Lovina!`,
      `Saya tertarik menyewa villa dengan rincian berikut:`,
      `• Check-in: ${s.checkin}`,
      `• Check-out: ${s.checkout} (${s.nights} malam)`,
      `• Jumlah Tamu: ${s.guests} orang`,
      `• Tambahan: ${addonsLine}`,
      `• Estimasi Total: ${formatMoney(s.total)}`,
      ``,
      `Apakah tanggal tersebut masih tersedia? Terima kasih.`,
    ].join("\n");
  }
  return [
    `Hello ${VILLA_CONFIG.name} Lovina!`,
    `I would like to inquire about booking with these details:`,
    `• Check-in: ${s.checkin}`,
    `• Check-out: ${s.checkout} (${s.nights} ${s.nights === 1 ? "night" : "nights"})`,
    `• Guests: ${s.guests}`,
    `• Add-ons: ${addonsLine}`,
    `• Estimated Total: ${formatMoney(s.total)}`,
    ``,
    `Are these dates available? Thank you.`,
  ].join("\n");
}

function openWhatsApp(text) {
  const url = `https://wa.me/${VILLA_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

/* =====================================================================
   BACKEND API HELPERS (Graceful offline fallback)
   ===================================================================== */
const API_AVAILABLE = window.location.protocol === "http:" || window.location.protocol === "https:";
let unavailableRanges = [];

function rangesOverlap(startA, endA, startB, endB) {
  return startA < endB && endA > startB;
}

function updateAvailabilityBadge(checkIn, checkOut, valid) {
  const pill = $("#availability-pill");
  if (!pill) return;
  if (!valid || !API_AVAILABLE) {
    pill.hidden = true;
    return;
  }
  const hasConflict = unavailableRanges.some((r) => rangesOverlap(checkIn, checkOut, r.start, r.end));
  pill.hidden = false;
  pill.classList.toggle("is-ok", !hasConflict);
  pill.classList.toggle("is-busy", hasConflict);
  if (hasConflict) {
    pill.textContent =
      state.lang === "id"
        ? "Tanggal ini sudah terisi / ditutup — silakan pilih tanggal lain."
        : "These dates are already booked or blocked — please choose others.";
  } else {
    pill.textContent =
      state.lang === "id"
        ? "✓ Tanggal tersedia untuk dipesan"
        : "✓ Selected dates are available";
  }
}

async function syncBackendConfigAndAvailability() {
  if (!API_AVAILABLE) return;
  try {
    const [cfgRes, availRes] = await Promise.all([
      fetch("/api/config", { credentials: "same-origin" }),
      fetch("/api/availability", { credentials: "same-origin" }),
    ]);
    if (cfgRes.ok) {
      const cfgData = await cfgRes.json();
      if (cfgData.ok && cfgData.villa) {
        Object.assign(VILLA_CONFIG, cfgData.villa);
        $("#nav-villa-name").textContent = VILLA_CONFIG.name.toUpperCase();
        const formattedWA = formatDisplayPhone(VILLA_CONFIG.whatsappNumber);
        $("#contact-email-link").href = `mailto:${VILLA_CONFIG.email}`;
        $("#contact-email-link").textContent = VILLA_CONFIG.email;
        $("#contact-wa-link").href = `https://wa.me/${VILLA_CONFIG.whatsappNumber}`;
        $("#contact-wa-link").textContent = formattedWA;
        $("#footer-wa-text").textContent = `WhatsApp: ${formattedWA}`;
      }
    }
    if (availRes.ok) {
      const availData = await availRes.json();
      if (availData.ok && Array.isArray(availData.unavailable)) {
        unavailableRanges = availData.unavailable;
      }
    }
    updatePricingUI();
  } catch {
    // Offline or opened without backend — keep defaults gracefully
  }
}

function formatDisplayPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length >= 10) {
    return `+${digits.slice(0, 2)} ${digits.slice(2, 5)}-${digits.slice(5, 9)}-${digits.slice(9)}`;
  }
  return `+${digits}`;
}

/* =====================================================================
   LANGUAGE / I18N
   ===================================================================== */
function applyLanguage(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;
  const dict = I18N[lang];

  $$("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key] !== undefined) {
      if (key === "rates.footnote" || key === "gallery.note") {
        el.innerHTML = dict[key];
      } else {
        el.textContent = dict[key];
      }
    }
  });

  // Update floorplan SVG labels
  const fpText = {
    id: {
      gardenTitle: "Taman Tropis Pribadi",
      gardenSub: "Area santai • Pohon tropis • Teras",
      terrace: "Teras Depan",
      bed1Title: "Kamar Tidur 1",
      bath1Title: "Kamar Mandi 1",
      sofa: "Ruang Tamu & TV",
      kitchen: "Dapur & Meja Makan",
      connected: "↕ Ruang Terhubung Tanpa Sekat",
      bed2Title: "Kamar Tidur 2",
      bath2Title: "Kamar Mandi 2",
    },
    en: {
      gardenTitle: "Private Tropical Garden",
      gardenSub: "Lounge space • Palms • Terrace",
      terrace: "Front Terrace",
      bed1Title: "Bedroom 1",
      bath1Title: "Bathroom 1",
      sofa: "Living Room & TV",
      kitchen: "Kitchen & Dining",
      connected: "↕ Open Connected Space",
      bed2Title: "Bedroom 2",
      bath2Title: "Bathroom 2",
    },
  }[lang];

  $$("[data-fp-text]").forEach((el) => {
    const k = el.dataset.fpText;
    if (fpText[k]) el.textContent = fpText[k];
  });

  // Update placeholders in contact form
  $("#contact-name").placeholder = lang === "id" ? "Contoh: Budi Santoso" : "e.g. Sarah Miller";
  $("#contact-message").placeholder =
    lang === "id"
      ? "Halo, saya ingin menanyakan ketersediaan villa..."
      : "Hi, I would like to check availability for...";

  // Active pill buttons
  $$("[data-lang]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === lang);
  });

  renderFloorplanDetail(state.activeZone);
  updatePricingUI();
}

function applyCurrency(currency) {
  state.currency = currency;
  $$("[data-currency]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.currency === currency);
  });
  updatePricingUI();
}

/* =====================================================================
   FLOORPLAN INTERACTION
   ===================================================================== */
function renderFloorplanDetail(zoneKey) {
  const zone = FLOORPLAN_ZONES[zoneKey];
  if (!zone) return;
  state.activeZone = zoneKey;

  $$(".fp-zone").forEach((g) => {
    g.classList.toggle("is-active", g.dataset.zone === zoneKey);
  });

  $("#fp-detail-img").src = zone.img;
  $("#fp-detail-img").alt = zone.title[state.lang];
  $("#fp-detail-badge").textContent = zone.badge[state.lang];
  $("#fp-detail-title").textContent = zone.title[state.lang];
  $("#fp-detail-desc").textContent = zone.desc[state.lang];

  const tagsEl = $("#fp-detail-tags");
  tagsEl.innerHTML = zone.tags[state.lang].map((t) => `<li>${t}</li>`).join("");
}

/* =====================================================================
   LIGHTBOX
   ===================================================================== */
function openLightboxByIndex(index) {
  state.lightboxIndex = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
  const item = GALLERY_ITEMS[state.lightboxIndex];
  $("#lightbox-img").src = item.src;
  $("#lightbox-img").alt = state.lang === "id" ? item.capId : item.capEn;
  $("#lightbox-caption").textContent = state.lang === "id" ? item.capId : item.capEn;
  $("#lightbox-counter").textContent = `${state.lightboxIndex + 1} / ${GALLERY_ITEMS.length}`;
  $("#lightbox-modal").hidden = false;
  document.body.style.overflow = "hidden";
}

function openLightboxBySrc(src) {
  const idx = GALLERY_ITEMS.findIndex((i) => i.src === src);
  openLightboxByIndex(idx >= 0 ? idx : 0);
}

function closeLightbox() {
  $("#lightbox-modal").hidden = true;
  document.body.style.overflow = "";
}

/* =====================================================================
   INIT & EVENT BINDINGS
   ===================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  // Apply config contact info
  $("#nav-villa-name").textContent = VILLA_CONFIG.name.toUpperCase();
  const formattedWA = formatDisplayPhone(VILLA_CONFIG.whatsappNumber);
  $("#contact-email-link").href = `mailto:${VILLA_CONFIG.email}`;
  $("#contact-email-link").textContent = VILLA_CONFIG.email;
  $("#contact-wa-link").href = `https://wa.me/${VILLA_CONFIG.whatsappNumber}`;
  $("#contact-wa-link").textContent = formattedWA;
  $("#footer-wa-text").textContent = `WhatsApp: ${formattedWA}`;

  initDates();
  applyLanguage("id");
  syncBackendConfigAndAvailability();

  // Navbar scroll effect
  const navbar = $("#navbar");
  const onScroll = () => navbar.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile drawer
  const mobileBtn = $("#mobile-menu-btn");
  const mobileDrawer = $("#mobile-drawer");
  const toggleDrawer = (open) => {
    mobileDrawer.classList.toggle("is-open", open);
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  };
  mobileBtn.addEventListener("click", () => toggleDrawer(!mobileDrawer.classList.contains("is-open")));
  $$("a", mobileDrawer).forEach((a) => a.addEventListener("click", () => toggleDrawer(false)));

  // Language & currency toggles
  $$("[data-lang]").forEach((btn) => btn.addEventListener("click", () => applyLanguage(btn.dataset.lang)));
  $$("[data-currency]").forEach((btn) => btn.addEventListener("click", () => applyCurrency(btn.dataset.currency)));

  // Booking inputs
  $("#checkin-input").addEventListener("change", () => {
    const start = new Date(`${$("#checkin-input").value}T00:00:00`);
    const end = new Date(`${$("#checkout-input").value}T00:00:00`);
    if (!Number.isNaN(start.getTime())) {
      const nextDay = new Date(start);
      nextDay.setDate(nextDay.getDate() + 1);
      $("#checkout-input").min = toISODate(nextDay);
      if (Number.isNaN(end.getTime()) || end <= start) {
        $("#checkout-input").value = toISODate(nextDay);
      }
    }
    updatePricingUI();
  });
  $("#checkout-input").addEventListener("change", updatePricingUI);
  $$("[data-addon]").forEach((cb) => cb.addEventListener("change", updatePricingUI));

  $("#guest-dec").addEventListener("click", () => {
    if (state.guests > 1) {
      state.guests -= 1;
      $("#guest-count").textContent = state.guests;
    }
  });
  $("#guest-inc").addEventListener("click", () => {
    if (state.guests < VILLA_CONFIG.maxGuests) {
      state.guests += 1;
      $("#guest-count").textContent = state.guests;
    }
  });

  // Booking submit (server-verified + WhatsApp)
  $("#booking-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const s = getBookingSnapshot();
    if (!s.valid) return;

    const submitBtn = $("#btn-whatsapp-book");
    const errEl = $("#booking-error");
    errEl.hidden = true;

    if (!API_AVAILABLE) {
      openWhatsApp(buildReservationMessage(s));
      return;
    }

    submitBtn.disabled = true;
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          checkIn: s.checkin,
          checkOut: s.checkout,
          guests: s.guests,
          addons: $$("[data-addon]:checked").map((input) => input.value),
          guestName: $("#booking-name")?.value.trim() || "",
          guestContact: $("#booking-contact")?.value.trim() || "",
          lang: state.lang,
          currency: state.currency,
          website: $("#booking-website")?.value || "",
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (res.status === 404 || res.status === 405 || (res.ok && !contentType.includes("application/json"))) {
        // Static hosting fallback (e.g. GitHub Pages)
        openWhatsApp(buildReservationMessage(s));
        showToast(state.lang === "id" ? "Membuka WhatsApp..." : "Opening WhatsApp...");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        errEl.textContent = data.error || (state.lang === "id" ? "Gagal mengirim permintaan." : "Failed to submit request.");
        errEl.hidden = false;
        return;
      }
      if (data.filtered) return; // Honeypot trap silently handled
      showToast(
        state.lang === "id"
          ? `Reservasi tercatat (${data.bookingCode}) — membuka WhatsApp...`
          : `Request saved (${data.bookingCode}) — opening WhatsApp...`
      );
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
      syncBackendConfigAndAvailability();
    } catch {
      errEl.textContent =
        state.lang === "id"
          ? "Tidak dapat terhubung ke server. Silakan coba lagi."
          : "Could not reach server. Please try again.";
      errEl.hidden = false;
    } finally {
      submitBtn.disabled = false;
    }
  });

  // Summary modal
  const openSummary = () => {
    const s = getBookingSnapshot();
    if (!s.valid) return;
    const msg = buildReservationMessage(s);
    $("#summary-content").textContent = msg;
    $("#summary-modal").hidden = false;
    document.body.style.overflow = "hidden";
  };
  const closeSummary = () => {
    $("#summary-modal").hidden = true;
    document.body.style.overflow = "";
  };
  $("#btn-open-summary").addEventListener("click", openSummary);
  $$("[data-close-summary]").forEach((el) => el.addEventListener("click", closeSummary));
  $("#summary-send-wa").addEventListener("click", () => openWhatsApp($("#summary-content").textContent));
  $("#summary-copy-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("#summary-content").textContent);
      showToast(state.lang === "id" ? "Ringkasan berhasil disalin!" : "Summary copied to clipboard!");
    } catch {
      showToast(state.lang === "id" ? "Silakan salin teks secara manual." : "Please copy the text manually.");
    }
  });

  // Dolphin Tour spotlight button
  $("#btn-add-dolphin").addEventListener("click", () => {
    const cb = $('input[data-addon][value="dolphin"]');
    if (cb) cb.checked = true;
    updatePricingUI();
    const card = $("#booking-card");
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.classList.add("is-highlighted");
    setTimeout(() => card.classList.remove("is-highlighted"), 1800);
    showToast(state.lang === "id" ? "Dolphin Tour ditambahkan ke estimasi!" : "Dolphin Tour added to your estimate!");
  });

  // Rate package selection
  $$("[data-select-stay]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nights = Number(btn.dataset.selectStay);
      const start = new Date(`${$("#checkin-input").value}T00:00:00`);
      if (!Number.isNaN(start.getTime())) {
        const end = new Date(start);
        end.setDate(end.getDate() + nights);
        $("#checkout-input").value = toISODate(end);
      }
      updatePricingUI();
      const card = $("#booking-card");
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.classList.add("is-highlighted");
      setTimeout(() => card.classList.remove("is-highlighted"), 1800);
      showToast(
        state.lang === "id"
          ? `Durasi ${nights} malam dipilih — cek total terbaru.`
          : `${nights}-night stay selected — estimate updated.`
      );
    });
  });

  // Floorplan zone clicks & keyboard
  $$(".fp-zone").forEach((zone) => {
    zone.addEventListener("click", () => renderFloorplanDetail(zone.dataset.zone));
    zone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        renderFloorplanDetail(zone.dataset.zone);
      }
    });
  });

  // Gallery filter
  $$(".filter-chips .chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$(".filter-chips .chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const filter = chip.dataset.filter;
      $$(".gallery-item").forEach((item) => {
        const show = filter === "all" || item.dataset.category === filter;
        item.classList.toggle("is-hidden", !show);
      });
    });
  });

  // Lightbox triggers
  $$(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => openLightboxByIndex(Number(item.dataset.index)));
    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightboxByIndex(Number(item.dataset.index));
      }
    });
  });

  $$("[data-lightbox-src]").forEach((el) => {
    el.addEventListener("click", () => openLightboxBySrc(el.dataset.lightboxSrc));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightboxBySrc(el.dataset.lightboxSrc);
      }
    });
  });

  $$("[data-close-lightbox]").forEach((el) => el.addEventListener("click", closeLightbox));
  $("#lightbox-prev").addEventListener("click", () => openLightboxByIndex(state.lightboxIndex - 1));
  $("#lightbox-next").addEventListener("click", () => openLightboxByIndex(state.lightboxIndex + 1));

  document.addEventListener("keydown", (e) => {
    if (!$("#lightbox-modal").hidden) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightboxByIndex(state.lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightboxByIndex(state.lightboxIndex + 1);
    } else if (!$("#summary-modal").hidden && e.key === "Escape") {
      closeSummary();
    }
  });

  // FAQ accordion
  $$(".faq-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      btn.nextElementSibling.hidden = expanded;
    });
  });

  // Contact form (saved securely via backend + WhatsApp)
  $("#contact-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("#contact-name").value.trim();
    const reach = $("#contact-reach").value.trim();
    const message = $("#contact-message").value.trim();
    if (!name || !reach || !message) {
      showToast(state.lang === "id" ? "Lengkapi semua kolom terlebih dahulu." : "Please fill in all fields first.");
      return;
    }

    if (!API_AVAILABLE) {
      const text =
        state.lang === "id"
          ? `Halo ${VILLA_CONFIG.name}!\nNama: ${name}\nKontak: ${reach}\nPesan: ${message}`
          : `Hello ${VILLA_CONFIG.name}!\nName: ${name}\nContact: ${reach}\nMessage: ${message}`;
      openWhatsApp(text);
      showToast(state.lang === "id" ? "Membuka WhatsApp..." : "Opening WhatsApp...");
      return;
    }

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          name,
          contact: reach,
          message,
          lang: state.lang,
          website: $("#contact-website")?.value || "",
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (res.status === 404 || res.status === 405 || (res.ok && !contentType.includes("application/json"))) {
        // Static hosting fallback (e.g. GitHub Pages)
        const text =
          state.lang === "id"
            ? `Halo ${VILLA_CONFIG.name}!\nNama: ${name}\nKontak: ${reach}\nPesan: ${message}`
            : `Hello ${VILLA_CONFIG.name}!\nName: ${name}\nContact: ${reach}\nMessage: ${message}`;
        openWhatsApp(text);
        showToast(state.lang === "id" ? "Membuka WhatsApp..." : "Opening WhatsApp...");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data.error || (state.lang === "id" ? "Gagal mengirim pesan." : "Failed to send message."));
        return;
      }
      if (data.filtered) return;
      $("#contact-form").reset();
      showToast(state.lang === "id" ? "Pesan tersimpan aman — membuka WhatsApp..." : "Message saved securely — opening WhatsApp...");
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      showToast(state.lang === "id" ? "Koneksi ke server gagal." : "Could not reach server.");
    }
  });

  // Scroll reveal
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal").forEach((el) => observer.observe(el));
});
