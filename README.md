# CareConnect

**Tetap bekerja, keluarga terawat.**

CareConnect membantu keluarga mencari, membandingkan, dan memesan pendamping di rumah, lalu menjaga semua orang tetap tahu kabarnya selama perawatan berjalan. Tersedia dalam bahasa Indonesia dan Inggris, di HP sampai desktop.

**[Buka website](https://careconnect-production-46def217.up.railway.app)** · [Cara mencoba](#cara-mencoba) · [Jalankan di laptop](#jalankan-di-laptop)

> [!NOTE]
> **Pembukaan pertama bisa butuh beberapa detik.** Web ini memakai mode hemat (Serverless) dari Railway, jadi servernya otomatis tidur setelah sekitar 5 sampai 10 menit tanpa pengunjung, lalu bangun lagi saat dibuka. Jeda ini berasal dari proses bangun server, bukan karena aplikasinya berat. Kalau muncul halaman error, tunggu sebentar lalu muat ulang.

![Halaman depan CareConnect](docs/images/beranda.webp)

## Cara mencoba

1. Buka [halaman masuk](https://careconnect-production-46def217.up.railway.app/login).
2. Masuk dengan salah satu akun di bawah. Kata sandi semuanya **`akundemo123`**.
3. Untuk ganti peran, pilih **Keluar** di menu, lalu masuk dengan akun lain.

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Keluarga (Dewi) | `keluarga@careconnect.test` | `akundemo123` |
| Pendamping (Ratna) | `pendamping@careconnect.test` | `akundemo123` |
| Pendamping (Maya) | `maya@careconnect.test` | `akundemo123` |
| Admin | `admin@careconnect.test` | `akundemo123` |

Bahasa bisa diganti lewat tombol **EN** atau **ID**.

> Buka dua jendela browser, satu biasa dan satu penyamaran, supaya bisa masuk sebagai keluarga dan pendamping bersamaan.

### Sebagai keluarga

1. **Kebutuhan perawatan:** isi siapa yang didampingi, bantuan yang dibutuhkan, jadwal, lokasi, dan anggaran.
2. **Paling cocok:** lihat skor tiap pendamping dan alasannya. Pilih **Bandingkan** untuk menyandingkan sampai tiga orang.
3. Pilih **Pesan** pada Ratna atau Maya, periksa ringkasannya, lalu **Kirim permintaan**.
4. Setelah pendamping menerima, buka pesanannya di **Pemesanan** dan pilih **Bayar sekarang**. Chat dan perawatan terbuka setelah lunas.
5. **Perawatan:** tulis rencana, baca laporan harian, dan lihat perubahan suasana hati.
6. **Ulasan:** beri nilai setelah perawatan dimulai.

![Hasil kecocokan dengan skor dan alasannya](docs/images/kecocokan.webp)

![Laporan harian dan grafik suasana hati](docs/images/laporan.webp)

### Sebagai pendamping

1. **Pemesanan:** buka permintaan yang masuk, lalu pilih **Terima** atau **Tolak**.
2. Setelah keluarga membayar, pilih **Mulai perawatan**. Kalau keluarga memilih tunai, pilih **Konfirmasi uang diterima** dulu.
3. **Perawatan**, tab **Laporan harian**: isi suasana hati, kegiatan, catatan, dan foto, lalu **Simpan laporan**.
4. **Perawatan**, tab **Serah terima**: tulis catatan untuk pendamping berikutnya.
5. Kembali ke pesanannya dan pilih **Selesaikan perawatan**. Tombolnya terbuka setelah semua jadwal punya laporan. Kalau berhenti di tengah jalan, pakai **Akhiri lebih awal**.
6. **Jadwal** dan **Profil pendamping:** atur waktu yang tersedia dan isi profil.

Mau mencoba dari awal sebagai pendamping baru? Pilih **Daftar jadi pendamping** di halaman depan. Pendaftarannya lalu ditinjau admin.

![Halaman pesanan dari sisi pendamping](docs/images/pendamping.webp)

### Sebagai admin

1. **Pendamping:** tinjau pendaftaran dan cek identitas, latar belakang, sertifikat, dan referensi.
2. **Pengguna:** cari akun, nonaktifkan, atau aktifkan lagi.
3. **Pemesanan:** lihat semua pesanan dan ubah statusnya bila perlu.
4. **Moderasi:** jawab masalah yang dilaporkan dan sembunyikan ulasan yang melanggar.
5. **Kategori:** atur jenis layanan.

Admin tidak bisa membaca rencana dan laporan perawatan, karena itu milik keluarga dan pendampingnya.

## Yang membuatnya berbeda

- **Skor kecocokan perawatan.** Setiap pendamping mendapat skor dari 100, disusun dari jawaban keluarga, lengkap dengan alasannya.
- **Paspor pendamping.** Satu profil berisi gaya merawat, cara berkomunikasi, batasan kerja, dan status cek identitas, latar belakang, sertifikat, dan referensi.
- **Catatan perawatan yang berlanjut.** Rencana, laporan harian, dan serah terima ada di satu tempat, jadi pendamping baru langsung tahu yang perlu dilanjutkan.

| Faktor skor | Bobot |
| ----------- | ----: |
| Kebutuhan   |    35 |
| Kategori    |    20 |
| Lokasi      |    20 |
| Jadwal      |    15 |
| Anggaran    |    10 |

Layanannya mencakup perawatan lansia, pengasuhan anak, dukungan kebutuhan khusus, pemulihan pasca rawat inap, serta teman dan bantuan harian.

## Teknologi

| Bagian | Yang dipakai |
| --- | --- |
| Server | Laravel 13, PHP 8.4 |
| Antarmuka | React 19, Inertia 3, TypeScript, Tailwind CSS 4 |
| Database | PostgreSQL di Supabase |
| Hosting | Railway |

## Susunan folder

```
.
├── careconnect/        Aplikasi web
│   ├── app/            Aturan bisnis, hak akses, dan controller
│   ├── database/       Migrasi, seeder, dan data awal
│   ├── lang/           Pesan server (ID dan EN)
│   ├── resources/js/   Halaman dan komponen React, teks ID dan EN
│   ├── routes/         Daftar alamat halaman
│   └── tests/          Tes server (Feature) dan tes antarmuka (js)
└── docs/               Panduan pengembangan, deploy, dan gambar
```

## Jalankan di laptop

Butuh PHP 8.4, Composer, dan Node.js 22.18 atau 24.11 ke atas.

```bash
cd careconnect
composer install
npm install
cp .env.example .env          # isi DEMO_PASSWORD=akundemo123
php artisan key:generate
php artisan migrate --seed
composer dev
```

Lalu buka <http://localhost:8000>. Selengkapnya:

- [Panduan pengembangan](docs/pengembangan.md): akun untuk mencoba, struktur kode, dan pemeriksaan
- [Panduan deploy](docs/deploy.md): Supabase dan Railway

## Batasan saat ini

- Pembayaran dicatat di aplikasi, belum terhubung ke layanan pembayaran. Tidak ada uang yang ditagih.
- Lupa kata sandi dan verifikasi email belum ada.
- Dokumen verifikasi pendamping belum bisa diunggah, hanya ditandai siap ditinjau.
