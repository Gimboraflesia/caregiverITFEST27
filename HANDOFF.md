# CareConnect: serah terima

Diperbarui 27 Desember 2026.

## Kondisi

- Aplikasi Laravel + React ada di `careconnect/`. Semua halaman keluarga, pendamping, dan admin sudah jadi, ID dan EN.
- Database: Supabase, schema `careconnect`. Laptop dan web publik memakai database yang sama.
- Hosting: Railway, Root Directory `/careconnect`. Folder ini jangan dipindah ke root repo, deploy akan gagal.
- Prototipe HTML/JavaScript lama sudah dihapus dari `main`. Commit terakhir yang memuatnya: `76b0a98`.

## Aturan kerja

- Jangan taruh password atau key di repo. Semuanya di `careconnect/.env` (laptop) dan Variables (Railway).
- `.env` di laptop menunjuk database asli. Jangan jalankan `migrate:fresh` di sana.
- `php artisan test` memakai sqlite di memori, jadi tidak menyentuh Supabase. Jangan jalankan beberapa sekaligus: tes foto berbagi satu folder. Kalau perlu paralel, beri `TEST_TOKEN` berbeda untuk tiap proses.
- `npm test` membandingkan skor kecocokan dengan hasil prototipe lama yang dibekukan di `careconnect/test/data/prototype-scores.json`. Kalau aturan skor sengaja diubah, data itu harus ikut diganti.
- Teks antarmuka ada di `careconnect/resources/js/i18n` (dua bahasa), pesan server di `careconnect/lang`.
- Foto bawaan web memakai WebP di `careconnect/public/images`.

## Belum ada

- Lupa kata sandi dan verifikasi email (butuh layanan email).
- Pembayaran sungguhan.
- Chat real-time: pesan baru diambil tiap 6 detik.
- Pengujian foto laporan di Supabase Storage. Tanpa key S3, foto di Railway hilang setiap deploy ulang.
