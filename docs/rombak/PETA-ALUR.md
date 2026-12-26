# Peta rombakan CareConnect

Arah: **Laravel + React (Inertia) + Supabase di Railway**, kodenya di `careconnect/`. Alur dipertahankan, UI/UX dirombak.
Basis kode yang dipetakan: `origin/main` di `dfddec9` ("Improve mobile caregiver comparison and responsive UI").

Isi folder ini:
- `skema-supabase.sql`: draf lama, sebelum pakai Laravel. Aturannya sudah dipindah ke `careconnect/app` (Policies, Actions, Enums) dan tabelnya ke `careconnect/database/migrations`. Jangan dijalankan.
- `teks-id-en.json`: teks antarmuka yang ada, lengkap dengan status terjemahannya.

## Hosting

Versi lama tetap jalan di GitHub Pages (`https://gimboraflesia.github.io/caregiverITFEST27/`) dari file di `main`. Versi baru butuh PHP, jadi tidak bisa di GitHub Pages; rencananya Railway. Langkahnya ada di `careconnect/README.md`.

## Peran dan halaman

| Rute | Keluarga | Pendamping | Admin | Isi |
|---|:-:|:-:|:-:|---|
| `/` | publik | publik | publik | Landing, cara kerja, fitur, kepercayaan, coba demo |
| `/auth?mode=login\|signup` | publik | publik | publik | Masuk; daftar bertahap (keluarga 3 langkah, pendamping 4 langkah) |
| `/caregiver-review` | | ya | | Status pendaftaran: menunggu, perlu diperbaiki, disetujui |
| `/dashboard` | ya | ya | ya | Ringkasan sesuai peran |
| `/explore` | ya | ya | ya | Cari, filter, urutkan pendamping |
| `/caregiver/:id` | ya | ya | ya | Paspor pendamping |
| `/assessment` | ya | | | Asesmen 5 langkah |
| `/matches` | ya | | | Hasil kecocokan |
| `/compare` | ya | | | Bandingkan 2 sampai 3 pendamping |
| `/book/:id` | ya | | | Form permintaan booking |
| `/bookings`, `/bookings/:id` | ya | ya | ya | Daftar dan detail booking, pembayaran demo |
| `/chat?b=` | ya | ya | | Chat per booking |
| `/care?tab=plan\|reports\|history\|handover` | ya | ya | | Rencana, laporan harian, riwayat, serah terima |
| `/circle` | ya | | | Kontak email keluarga |
| `/feedback` | ya | | | Rating dan ketepatan skor |
| `/safety` | ya | ya | ya | Verifikasi, checklist, nomor darurat, lapor masalah |
| `/schedule`, `/profile?tab=` | | ya | | Jadwal 14 hari, profil, paspor, verifikasi |
| `/admin/users`, `/admin/caregivers`, `/admin/moderation`, `/admin/categories` | | | ya | Pengguna, pendaftaran dan verifikasi, keluhan dan ulasan, kategori |

## Alur yang harus tetap sama

1. **Keluarga:** daftar → asesmen → kecocokan → bandingkan → booking → tunggu diterima → bayar (demo) dan chat → rencana perawatan → baca laporan → masukan.
2. **Pendamping:** daftar → ditinjau admin → disetujui, atau diminta perbaikan lalu kirim ulang → terima atau tolak booking → mulai perawatan → laporan harian → selesai → serah terima.
3. **Admin:** tinjau pendaftaran dan verifikasi, tangani keluhan, sembunyikan ulasan, atur kategori, suspend akun, ubah status booking.

Status booking:

```text
pending ──pendamping──> confirmed ──pendamping / laporan pertama──> active ──pendamping──> completed
   │                        │
   ├──pendamping──> declined│
   └──keluarga──> cancelled <┘        Admin boleh mengubah ke status apa pun, dan tercatat.
```

- Chat, pembayaran, dan rencana baru terbuka setelah `confirmed`.
- Pembayaran: `unpaid` → `paid` (transfer/e-wallet demo), atau `unpaid` → `cash_due` → `paid` setelah pendamping konfirmasi. Tetap simulasi.
- Rencana yang diubah naik versi, dan persetujuan pendamping kembali kosong.
- Satu laporan per booking per tanggal. Insiden serius langsung memberi tahu keluarga.
- Biaya = tarif × jam × jumlah hari × minggu.
- Skor kecocokan: kebutuhan 35, kategori 20, lokasi 20, jadwal 15, budget 10. Label: 80+ sangat cocok, 65+ cocok, di bawahnya cukup cocok.

## Dari localStorage ke Supabase

| Data lama (`careconnect.v1`) | Tabel baru |
|---|---|
| `auth`, `role`, `seeker` | `users` |
| `registeredCaregivers`, `cgOverrides`, `data.caregivers` | `caregivers`, `caregiver_category`, `caregiver_need`, `area_caregiver`, `caregiver_checks` |
| `assessment` | `assessments` (satu per keluarga) |
| `bookings`, `.history`, `.payment`, `.messages` | `bookings`, `booking_events`, `payments`, `messages` |
| `plans`, `.changelog` | `care_plans`, `care_plan_versions` |
| `reports` | `daily_reports` + bucket privat `report-photos` |
| `handovers`, `circle.members` | `handovers`, `care_contacts` |
| `feedback`, `hiddenFeedback`, `complaints` | `feedback.hidden`, `complaints` |
| `seen.safety`, `notifications`, `categories` | `safety_checks`, `notifications`, `categories` |
| `compare`, bahasa | Tetap di browser |

`daily_reports` tidak membawa `meals`, `water`, `tasks`, dan `meds`. Form laporan sekarang sudah tidak mengisinya, dan nilainya hanya ada di data contoh. Grafik "Rutinitas selesai" ikut bergantung ke situ, jadi grafik itu perlu diganti atau dihapus.

## Yang berubah karena datanya jadi sungguhan

- **Ganti peran demo** tidak bisa lagi sekadar tombol, karena peran melekat ke akun. Gantinya: tiga akun demo untuk juri. Akun admin tidak bisa dibuat lewat form daftar.
- **Notifikasi** disimpan sebagai jenis + parameter. Versi lama menyimpan kalimat jadi, sehingga bahasanya tidak ikut berganti.
- **Admin tidak bisa membaca** chat, rencana, dan laporan. Versi sekarang juga tidak menampilkannya ke admin.
- **Project Supabase gratis bisa dijeda** kalau lama tidak dipakai. Cek lagi sebelum penjurian.

## Temuan di versi sekarang

Diperiksa dengan Edge headless: 60 tampilan dalam dua bahasa, di lebar 320, 375, 768, 1024, dan 1440 px. Tidak ada error JavaScript. Foto Unsplash diblokir selama pemeriksaan.

- **Sekitar 300 teks masih Inggris** saat bahasa Indonesia aktif (daftar `belum` di `teks-id-en.json`; sebagian berupa kombinasi, misalnya label hari dan shift). Paling banyak di form booking, dashboard pendamping, jadwal, dan admin. Pesan error form dan banyak toast juga termasuk.
- **Halaman melebar ke samping** karena grafik: dashboard keluarga (320 dan 375 px), dashboard admin (320, 375, 768 px), dan riwayat perawatan (320 dan 375 px). Landing juga melebar di 320 px.
- **"Hari ini" dihitung dalam UTC** (`CC.today`), jadi antara jam 00.00 dan 07.00 WIB tanggalnya masih kemarin.

Temuan ini tidak ditambal di versi lama, karena bagian itu akan ditulis ulang.
