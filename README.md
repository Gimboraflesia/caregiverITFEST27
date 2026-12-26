# CareConnect

Web untuk mencari, memesan, dan memantau pendamping perawatan (caregiver) di rumah, dalam bahasa Indonesia dan Inggris. Dibuat untuk lomba web **Social Care & Well-being**.

Laravel 13, React 19 (Inertia), Tailwind 4, database Supabase, hosting Railway. Seluruh aplikasinya ada di folder [`careconnect/`](careconnect/).

## Mulai

- **Windows:** klik dua kali `careconnect/jalankan.cmd`.
- **Cara manual, Supabase, dan Railway:** [careconnect/README.md](careconnect/README.md).
- **Kondisi terakhir dan yang belum ada:** [HANDOFF.md](HANDOFF.md).

## Fitur

- **Keluarga:** isi kebutuhan perawatan, lihat skor kecocokan beserta alasannya, bandingkan pendamping, pesan, chat, baca rencana dan laporan harian, beri masukan.
- **Pendamping:** daftar dan ditinjau admin, atur jadwal dan profil, terima pemesanan, tulis rencana, laporan harian, dan serah terima.
- **Admin:** kelola pengguna, pendaftaran dan verifikasi pendamping, keluhan, ulasan, dan kategori.

Skor kecocokan: kebutuhan 35, kategori 20, jadwal 15, lokasi 20, anggaran 10.

## Batasan

Pembayaran hanya simulasi, tidak ada uang yang ditagih. Semua orang di data demo fiktif.

## Versi lama

Prototipe HTML/JavaScript sebelum versi Laravel sudah dihapus, tetapi masih ada di riwayat git. Commit terakhir yang memuatnya: `76b0a98`.
