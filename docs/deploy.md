# Panduan deploy

Database dan foto laporan di Supabase, hosting di Railway. Perintah `php artisan` dijalankan dari folder `careconnect/`.

## Supabase

Di dashboard Supabase buka **Connect > Session pooler**, lalu isi blok `DB_*` di `.env` sesuai `.env.example` (`DB_SCHEMA=careconnect`, port 5432). Setelah itu `php artisan migrate --seed`. Schema `careconnect` dan bucket privat `report-photos` sudah ada.

Untuk foto laporan, buat S3 access key di **Storage > S3**, lalu isi blok `AWS_*` dan `REPORT_PHOTOS_DISK=s3`.

## Railway (paket gratis, 0,5 GB RAM)

Satu service saja.

1. Service dari repo GitHub ini, **Root Directory** `careconnect`. Folder itu jangan dipindah atau diganti nama, deploy akan gagal.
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

Push ke `main` tidak otomatis menayangkan web. Deploy dijalankan manual dari Railway.
