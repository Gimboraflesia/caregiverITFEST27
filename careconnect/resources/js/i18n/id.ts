import type { en } from './en';

// Kunci yang belum diterjemahkan membuat pemeriksaan tipe gagal.
export const id: Record<keyof typeof en, string> = {
    'nav.dashboard': 'Dasbor',
    'nav.home': 'Beranda',
    'nav.care': 'Layanan',
    'nav.how': 'Cara kerja',
    'nav.features': 'Fitur',
    'nav.trust': 'Keamanan',
    'nav.search': 'Cari',
    'nav.bookings': 'Pesanan',
    'nav.settings': 'Pengaturan',
    'nav.logout': 'Keluar',
    'nav.menu': 'Menu',
    'nav.menuText': 'Halaman di CareConnect.',
    'nav.toggle': 'Tampilkan atau sembunyikan menu',
    'nav.close': 'Tutup',
    'nav.open': 'Buka menu',
    'nav.main': 'Menu utama',
    'nav.needs': 'Kebutuhan',
    'nav.profile': 'Profil',
    'nav.loading': 'Memuat halaman',

    'home.title': 'Pendampingan yang pas untuk keluarga Anda',
    'home.text':
        'CareConnect membantu Anda mencari, membandingkan, dan memesan pendamping, lalu menjaga semua orang tetap tahu kabarnya selama perawatan berjalan.',

    'home.cta.find': 'Cari pendamping',
    'home.cta.assess': 'Coba asesmen',

    'home.hero.line1': 'Tetap bekerja,',
    'home.hero.line2': 'keluarga terawat',
    'home.hero.text':
        'Orang tua butuh ditemani, pekerjaan tidak bisa ditinggal. Temukan pendamping untuk lansia, anak, pemulihan, atau kebutuhan khusus, lalu pantau kabarnya lewat laporan harian.',
    'home.hero.photo': 'Pendamping mendengarkan seorang lansia di rumah',
    'home.hero.match': 'Ratna, 89 dari 100',
    'home.hero.matchText': 'Hasil kecocokan',
    'home.hero.report': 'Laporan harian masuk',
    'home.hero.reportText': 'Suasana hati baik',
    'home.proof.score': '5 faktor kecocokan',
    'home.proof.checks': '4 cek tiap pendamping',
    'home.proof.record': '1 catatan bersama',

    'home.moments.label': 'Perawatan sehari-hari',
    'home.moments.title': 'Saat Anda bekerja, mereka tidak sendirian',
    'home.moments.text':
        'Pendamping hadir di rumah selama Anda di kantor: menemani makan, membantu bergerak, mengingatkan obat, dan mengajak mengobrol. Anda tetap tahu kabarnya tanpa harus izin pulang.',
    'home.moments.listen': 'Waktu untuk mendengar',
    'home.moments.listenText':
        'Pendamping mengenal kebiasaan, cerita, dan hal yang membuat orang tua Anda nyaman.',
    'home.moments.move': 'Bantuan untuk bergerak',
    'home.moments.moveText':
        'Dari bangun tidur sampai jalan pagi, dibantu seperlunya supaya tetap mandiri.',
    'home.moments.movePhoto': 'Pendamping membantu seorang lansia berjalan',
    'home.moments.connect': 'Ruang untuk terhubung',
    'home.moments.connectText':
        'Merajut, main domino, atau sekadar minum teh. Harinya tetap terisi.',
    'home.moments.connectPhoto':
        'Pendamping menemani lansia beraktivitas bersama',
    'home.moments.helpMeal': 'Makan dan obat diingatkan',
    'home.moments.helpTalk': 'Ada teman mengobrol',
    'home.moments.helpReport': 'Laporan setiap kunjungan',
    'home.day.title': 'Satu hari kerja, dua tempat yang sama-sama berjalan',
    'home.day.text': 'Contoh hari biasa saat pendamping berkunjung ke rumah.',
    'home.day.morning': 'Sarapan dan obat pagi',
    'home.day.morningText':
        'Makan ditemani, obat diingatkan sesuai rencana perawatan.',
    'home.day.morningYou': 'Anda baru sampai kantor',
    'home.day.walk': 'Jalan santai di teras',
    'home.day.walkText': 'Bergerak sebentar, lalu istirahat sambil mengobrol.',
    'home.day.walkYou': 'Anda sedang rapat',
    'home.day.noon': 'Makan siang dan istirahat',
    'home.day.noonText': 'Ada kabar atau pertanyaan? Tinggal kirim lewat chat.',
    'home.day.noonYou': 'Anda membalas chat sebentar',
    'home.day.report': 'Laporan harian ditulis',
    'home.day.reportText':
        'Makan, suasana hati, dan kegiatan hari itu tercatat.',
    'home.day.reportYou': 'Anda baca sebelum pulang',

    'home.categories.title': 'Perawatan apa yang Anda butuhkan?',
    'home.categories.text':
        'Pilih kategori, lalu jawab beberapa pertanyaan. Sekitar dua menit.',

    'home.how.title': 'Dari pertanyaan pertama sampai perawatan berjalan',
    'home.how.text':
        'Setiap langkah tersambung, jadi keluarga tidak perlu mengulang cerita.',
    'home.how.tell': 'Ceritakan kebutuhan',
    'home.how.tellText':
        'Asesmen singkat tentang perawatan, jadwal, area, dan anggaran.',
    'home.how.score': 'Lihat alasan cocoknya',
    'home.how.scoreText':
        'Setiap pendamping mendapat skor dari 100, lengkap dengan alasannya.',
    'home.how.compare': 'Baca profil, bandingkan',
    'home.how.compareText':
        'Buka paspor pendamping dan bandingkan sampai tiga orang sekaligus.',
    'home.how.book': 'Pesan dan pantau',
    'home.how.bookText':
        'Bagikan rencana, terima laporan harian, dan serah terima dengan lancar.',

    'home.features.title': 'Tiga hal yang membuat CareConnect berbeda',
    'home.score.title': 'Skor kecocokan perawatan',
    'home.score.text':
        'Bukan rating bintang. Skornya disusun dari jawaban keluarga dan setiap poin dijelaskan. Coba ubah kebutuhan atau anggaran di sini.',
    'home.score.point1': 'Lima faktor dengan bobot yang terbuka',
    'home.score.point2':
        'Kelebihan dan kekurangan dijelaskan dengan bahasa sederhana',
    'home.score.point3': 'Masukan keluarga menguji ketepatan skor',
    'home.score.person': 'Pendamping lansia di Tebet',
    'home.score.result': 'Skor kecocokan {total} dari 100',
    'home.score.band.strong': 'Sangat cocok',
    'home.score.band.good': 'Cocok',
    'home.score.band.partial': 'Cukup cocok',
    'home.score.needsAsk': 'Bantuan yang dibutuhkan',
    'home.score.need.mobility': 'Mobilitas',
    'home.score.need.medication': 'Pengingat obat',
    'home.score.need.dementia': 'Demensia',
    'home.score.need.meals': 'Makan',
    'home.score.need.night': 'Jaga malam',
    'home.score.budgetAsk': 'Anggaran maksimal',
    'home.score.perHour': '{rate}/jam',
    'home.score.factor.needs': 'Kebutuhan',
    'home.score.factor.category': 'Kategori',
    'home.score.factor.schedule': 'Jadwal',
    'home.score.factor.location': 'Lokasi',
    'home.score.factor.budget': 'Anggaran',

    'home.passport.title': 'Paspor pendamping',
    'home.passport.text':
        'Satu profil yang ikut ke mana pun pendamping bekerja: caranya merawat, caranya berkomunikasi, dan hal yang tidak ia lakukan.',
    'home.passport.point1': 'Gaya merawat dan cara berkomunikasi',
    'home.passport.point2': 'Batasan kerja disampaikan sejak awal',
    'home.passport.point3':
        'Status cek identitas, latar belakang, sertifikat, dan referensi',
    'home.passport.verified': 'Terverifikasi',
    'home.passport.style': 'Gaya merawat',
    'home.passport.styleText':
        'Memberi semangat dan praktis. Membantu orang melakukan sendiri selama aman.',
    'home.passport.communication': 'Komunikasi',
    'home.passport.communicationText':
        'Laporan tertulis harian dan telepon ringkasan tiap minggu.',
    'home.passport.boundaries': 'Batasan',
    'home.passport.boundariesText':
        'Mengikuti rencana fisioterapis dan tidak mengubah latihan.',
    'home.passport.certificate': 'Sertifikat',
    'home.passport.certificateText': 'Asisten Perawatan Lansia, 2019',

    'home.record.title': 'Catatan perawatan yang berlanjut',
    'home.record.text':
        'Perawatan tetap berjalan walau pendamping berganti, karena semuanya ada di satu catatan milik keluarga.',
    'home.record.point1': 'Keluarga menulis dan memperbarui rencana',
    'home.record.point2': 'Pendamping mengirim laporan setiap kunjungan',
    'home.record.point3':
        'Pendamping baru langsung tahu yang perlu dilanjutkan',
    'home.record.plan': 'Rencana perawatan',
    'home.record.planText': 'Kondisi orang yang dirawat dan tujuannya',
    'home.record.report': 'Laporan harian',
    'home.record.reportText':
        'Suasana hati, bantuan yang diberikan, dan kejadian',
    'home.record.history': 'Riwayat perawatan',
    'home.record.historyText': 'Linimasa dan perubahan suasana hati',
    'home.record.handover': 'Catatan serah terima',
    'home.record.handoverText': 'Yang membantu dan yang perlu dihindari',

    'home.support.label': 'Fitur pendukung',
    'home.support.title': 'Hal kecil yang memudahkan keluarga',
    'home.support.contacts': 'Kontak perawatan',
    'home.support.contactsText':
        'Simpan email orang tepercaya dan hubungi mereka dari aplikasi email Anda.',
    'home.support.search': 'Cari dan saring',
    'home.support.searchText':
        'Cari berdasarkan keahlian, area, tarif, rating, dan jadwal.',
    'home.support.feedback': 'Masukan keluarga',
    'home.support.feedbackText':
        'Beri rating dan jawab apakah skornya memang tepat.',
    'home.support.safety': 'Panduan aman',
    'home.support.safetyText':
        'Daftar periksa keamanan dan cara melaporkan masalah.',

    'home.trust.title': 'Kepercayaan dibuktikan, bukan diklaim',
    'home.trust.identity': 'Identitas',
    'home.trust.identityText': 'KTP dicocokkan dengan profil',
    'home.trust.background': 'Latar belakang',
    'home.trust.backgroundText': 'Surat keterangan kepolisian ditinjau',
    'home.trust.certificate': 'Sertifikat',
    'home.trust.certificateText': 'Dikonfirmasi ke lembaga penerbit',
    'home.trust.references': 'Referensi',
    'home.trust.referencesText': 'Keluarga sebelumnya dihubungi',
    'home.trust.report':
        'Hari ini lebih tenang. Sarapannya lebih sedikit, tetapi minumnya baik.',
    'home.trust.reportBy': 'Laporan harian untuk keluarga',

    'home.book.title': 'Cara pesan',
    'home.book.need': 'Isi kebutuhan perawatan',
    'home.book.needText':
        'Siapa yang didampingi, bantuan yang dibutuhkan, dan jadwalnya.',
    'home.book.choose': 'Pilih pendamping',
    'home.book.chooseText':
        'Lihat kecocokannya, lalu ajukan tanggal dan jamnya.',
    'home.book.accept': 'Tunggu diterima',
    'home.book.acceptText':
        'Pendamping memeriksa permintaan Anda dan menjawabnya.',
    'home.book.pay': 'Bayar pesanan',
    'home.book.payText':
        'Setelah diterima, selesaikan pembayaran supaya jadwalnya bisa dimulai.',
    'home.book.care': 'Perawatan berjalan',
    'home.book.careText':
        'Pantau lewat chat, rencana perawatan, dan laporan harian.',

    'home.closing.title': 'Siap menemukan pendamping yang pas?',
    'home.closing.text':
        'Mulai dari kebutuhan keluarga Anda, bukan dari daftar nama.',
    'home.closing.family': 'Untuk keluarga',
    'home.closing.familyText': 'Isi asesmen sekitar dua menit.',
    'home.closing.familyOpen': 'Cari pendamping',
    'home.closing.caregiver': 'Untuk pendamping',
    'home.closing.caregiverText': 'Buat profil, lalu tim meninjaunya.',
    'home.closing.caregiverOpen': 'Daftar jadi pendamping',

    'home.footer.text':
        'Membantu keluarga menemukan pendamping dan menjaga semua orang tetap tahu kabarnya.',
    'home.footer.areas': 'Area layanan',
    'home.footer.maps': 'Buka di Google Maps',
    'home.footer.explore': 'Jelajahi',

    'auth.login': 'Masuk',
    'auth.loginText': 'Pakai email dan kata sandi yang Anda daftarkan.',
    'auth.register': 'Buat akun',
    'auth.registerText': 'Pilih kebutuhan Anda, lalu lengkapi datanya.',
    'auth.remember': 'Tetap masuk',
    'auth.noAccount': 'Belum punya akun?',
    'auth.hasAccount': 'Sudah punya akun?',
    'auth.role': 'Saya ingin',
    'auth.role.seeker': 'Mencari pendamping',
    'auth.role.caregiver': 'Bekerja sebagai pendamping',

    'field.name': 'Nama lengkap',
    'field.email': 'Email',
    'field.phone': 'Nomor telepon',
    'field.password': 'Kata sandi',
    'field.passwordConfirm': 'Ulangi kata sandi',
    'field.passwordCurrent': 'Kata sandi saat ini',
    'field.passwordNew': 'Kata sandi baru',
    'field.passwordShow': 'Tampilkan kata sandi',
    'field.passwordHide': 'Sembunyikan kata sandi',
    'password.level.empty': 'Belum diisi',
    'password.level.bad': 'Belum bisa',
    'password.level.weak': 'Masih kurang',
    'password.level.good': 'Bisa dipakai',
    'password.rule.length': 'Minimal {count} karakter',
    'password.rule.mixed': 'Huruf besar dan kecil',
    'password.rule.number': 'Angka',
    'password.met': 'terpenuhi',
    'password.incomplete': 'Kata sandi belum memenuhi semua syarat.',
    'field.area': 'Area yang membutuhkan pendamping',
    'field.areas': 'Area layanan Anda',
    'field.headline': 'Judul profil',
    'field.bio': 'Pengalaman mendampingi',
    'field.years': 'Lama pengalaman (tahun)',
    'field.rate': 'Tarif per jam (Rp)',
    'field.category': 'Layanan',
    'field.skills': 'Keahlian',
    'field.availability': 'Hari dan waktu yang tersedia',
    'field.checks': 'Dokumen yang siap ditinjau',
    'field.choose': 'Pilih salah satu',

    'day.mon': 'Sen',
    'day.tue': 'Sel',
    'day.wed': 'Rab',
    'day.thu': 'Kam',
    'day.fri': 'Jum',
    'day.sat': 'Sab',
    'day.sun': 'Min',
    'shift.morning': 'Pagi',
    'shift.afternoon': 'Siang',
    'shift.evening': 'Sore',
    'shift.night': 'Malam',
    'check.identity': 'Identitas',
    'check.background': 'Latar belakang',
    'check.certificate': 'Sertifikat',
    'check.references': 'Referensi',

    'status.pending': 'Menunggu jawaban',
    'status.confirmed': 'Diterima',
    'status.active': 'Berjalan',
    'status.completed': 'Selesai',
    'status.declined': 'Ditolak',
    'status.cancelled': 'Dibatalkan',
    'application.pending': 'Pendaftaran Anda sedang ditinjau.',
    'application.approved': 'Profil Anda sudah tampil.',
    'application.rejected': 'Pendaftaran Anda perlu diperbaiki:',

    'dashboard.hello': 'Halo, {name}',
    'dashboard.bookings': 'Pemesanan',
    'dashboard.empty': 'Belum ada pemesanan.',
    'dashboard.for': 'Untuk {recipient}',
    'dashboard.starts': 'Mulai {date}',

    'settings.profile': 'Data akun',
    'settings.password': 'Ganti kata sandi',
    'settings.save': 'Simpan',

    'language.switch': 'English',
};
