# CareConnect

Laravel 13 + Inertia + React 19, database Postgres di Supabase, hosting di Railway. Laravel memegang login dan semua aturan akses; Supabase dipakai untuk database dan penyimpanan foto privat.

## Jalankan di laptop

```bash
composer install
npm install
cp .env.example .env          # isi DEMO_PASSWORD, bebas
php artisan key:generate
php artisan migrate --seed    # membuat database/database.sqlite dan data demo
composer dev
```

`composer install` butuh ekstensi `pdo_pgsql`. Kalau belum aktif di php.ini: `composer install --ignore-platform-req=ext-pdo_pgsql`.

Akun demo: `keluarga@careconnect.test`, `pendamping@careconnect.test`, `admin@careconnect.test`. Kata sandinya isi `DEMO_PASSWORD`.

Di Windows bisa juga klik dua kali `jalankan.cmd`. File itu menyalakan web, dan kalau `.env` masih memakai sqlite menawarkan pindah ke Supabase (`php artisan supabase:connect`).

## Struktur

| Folder                         | Isi                                                                    |
| ------------------------------ | ---------------------------------------------------------------------- |
| `app/Actions`                  | Langkah bisnis: booking, pembayaran demo, rencana, laporan, verifikasi |
| `app/Policies`                 | Siapa boleh melihat dan mengubah apa                                   |
| `app/Enums`                    | Peran, status, dan perpindahan status booking                          |
| `app/Http/Controllers`         | Validasi input, lalu memanggil Actions                                 |
| `database/data`                | Data acuan dan pendamping fiktif dari prototipe lama                   |
| `resources/js/lib`             | Skor kecocokan dan aturan tampilan                                     |
| `resources/js/components/care` | Komponen halaman dalam: panel, formulir, dialog, kartu pendamping      |
| `resources/js/i18n`, `lang/`   | Teks Indonesia dan Inggris (antarmuka, pesan server)                   |

## Pemeriksaan

```bash
php artisan test
vendor/bin/phpstan analyse --memory-limit=1G
vendor/bin/pint --test
npm run check && npm run types:check && npm test && npm run build
```

`npm test` membandingkan skor kecocokan dengan kode lama di `../js`, jadi folder itu masih dibutuhkan.

## Sambungkan ke Supabase

Di dashboard Supabase buka **Connect > Session pooler**, lalu isi blok `DB_*` di `.env` sesuai `.env.example` (`DB_SCHEMA=careconnect`, port 5432). Setelah itu `php artisan migrate --seed`. Schema `careconnect` dan bucket privat `report-photos` sudah ada.

Untuk foto laporan, buat S3 access key di **Storage > S3**, lalu isi blok `AWS_*` dan `REPORT_PHOTOS_DISK=s3`.

## Railway (paket gratis, 0,5 GB RAM)

Satu service saja. Belum pernah dideploy, jadi langkah ini belum diuji di Railway.

1. Service dari repo GitHub ini, **Root Directory** `careconnect`.
2. **Healthcheck Path** `/up`.
3. Nyalakan **Serverless** supaya tidur saat sepi, lalu deploy ulang. Kunjungan pertama setelah tidur bisa lambat atau gagal sekali.
4. Variabel:

```
APP_NAME=CareConnect
APP_ENV=production
APP_DEBUG=false
APP_KEY=            # php artisan key:generate --show
APP_URL=            # alamat dari Railway
DB_CONNECTION=pgsql # dan DB_* lain dari Supabase
DB_SSLMODE=require
DB_SCHEMA=careconnect
SESSION_DRIVER=database
SESSION_SECURE_COOKIE=true
CACHE_STORE=database
QUEUE_CONNECTION=sync
LOG_CHANNEL=stderr
REPORT_PHOTOS_DISK=s3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=ap-southeast-1
AWS_BUCKET=report-photos
AWS_ENDPOINT=
AWS_USE_PATH_STYLE_ENDPOINT=true
```

Migrasi dijalankan otomatis oleh Railway saat start. Seeder dijalankan sekali dari laptop. Tidak ada worker, websocket, atau SSR, supaya hemat memori. Disk Railway tidak permanen, jadi foto wajib ke Supabase.

## Belum ada

Halaman lengkap (menunggu desain), lupa kata sandi dan verifikasi email (butuh layanan email), pembayaran sungguhan.
