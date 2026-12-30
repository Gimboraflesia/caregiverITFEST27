# Panduan pengembangan

Semua perintah di sini dijalankan dari folder `careconnect/`. Cara memasangnya ada di [README](../README.md#jalankan-di-laptop).

## Memasang

- `composer install` butuh ekstensi `pdo_pgsql`. Kalau belum aktif di php.ini: `composer install --ignore-platform-req=ext-pdo_pgsql`.
- Bawaannya memakai sqlite, jadi tidak perlu internet.
- Di Windows, setelah terpasang, klik dua kali `jalankan.cmd` untuk menyalakan web. Kalau `.env` masih memakai sqlite, file itu menawarkan pindah ke Supabase (`php artisan supabase:connect`).

## Akun untuk mencoba

`php artisan migrate --seed` membuat akun ini di database yang dipakai. Kata sandinya isi `DEMO_PASSWORD` di `.env`. Semua orang di data ini fiktif.

| Email                         | Peran                                     |
| ----------------------------- | ----------------------------------------- |
| `keluarga@careconnect.test`   | Keluarga                                  |
| `pendamping@careconnect.test` | Pendamping (Ratna)                        |
| `maya@careconnect.test`       | Pendamping, untuk mencoba ganti pendamping |
| `admin@careconnect.test`      | Admin                                     |

## Struktur kode

| Folder                         | Isi                                                               |
| ------------------------------ | ----------------------------------------------------------------- |
| `app/Actions`                  | Langkah bisnis: pemesanan, pembayaran, rencana, laporan, verifikasi |
| `app/Policies`                 | Siapa boleh melihat dan mengubah apa                              |
| `app/Enums`                    | Peran, status, dan perpindahan status pemesanan                   |
| `app/Http/Controllers`         | Validasi input, lalu memanggil Actions                            |
| `database/data`                | Data acuan dan data awal pendamping                               |
| `resources/js/pages`           | Halaman                                                           |
| `resources/js/components/care` | Komponen halaman dalam: panel, formulir, dialog, kartu pendamping |
| `resources/js/lib`             | Skor kecocokan dan aturan tampilan                                |
| `resources/js/i18n`, `lang`    | Teks Indonesia dan Inggris (antarmuka, pesan server)              |

Teks baru selalu ditulis dalam dua bahasa. Foto bawaan web memakai WebP di `public/images`.

## Pemeriksaan

```bash
php artisan test
vendor/bin/phpstan analyse --memory-limit=1G
vendor/bin/pint --test
npm run check && npm run types:check && npm test && npm run build
```

- `php artisan test` memakai sqlite di memori, jadi tidak menyentuh Supabase. Kalau dijalankan paralel, beri `TEST_TOKEN` berbeda untuk tiap proses, karena tes foto berbagi satu folder.
- `npm test` membandingkan skor kecocokan dengan `tests/js/data/prototype-scores.json`. Kalau aturan skor sengaja diubah, data itu harus ikut diganti.

## Yang perlu dijaga

- Kata sandi dan key hanya ada di `.env` (laptop) dan Variables (Railway), jangan ditaruh di repo.
- Jangan jalankan `migrate:fresh` kalau `.env` menunjuk ke Supabase. Isinya akan terhapus.
- Chat mengambil pesan baru tiap 6 detik, bukan lewat websocket.
