import type { en } from './en.ts';

// Kalau ada kunci yang belum diterjemahkan, build gagal.
export const id: Record<keyof typeof en, string> = {
  'nav.home': 'Beranda', 'nav.account': 'Akses akun', 'nav.application': 'Pendaftaran pendamping', 'nav.dashboard': 'Dasbor',
  'nav.explore': 'Cari pendamping', 'nav.passport': 'Paspor Profil Perawatan', 'nav.assessment': 'Asesmen kebutuhan perawatan', 'nav.matches': 'Kecocokan Anda',
  'nav.compare': 'Bandingkan pendamping', 'nav.book': 'Pesan pendamping', 'nav.bookings': 'Pemesanan', 'nav.booking': 'Detail pemesanan',
  'nav.chat': 'Chat pemesanan', 'nav.care': 'Perawatan', 'nav.contacts': 'Kontak keluarga', 'nav.feedback': 'Masukan', 'nav.safety': 'Kepercayaan dan keamanan',
  'nav.schedule': 'Jadwal', 'nav.profile': 'Profil saya', 'nav.users': 'Pengguna', 'nav.caregivers': 'Pendamping',
  'nav.moderation': 'Keluhan dan masukan', 'nav.categories': 'Kategori', 'nav.notFound': 'Halaman tidak ditemukan',
  'app.inProgress': 'Halaman ini sedang dibangun ulang.', 'app.notConnected': 'Supabase belum terhubung.',
  'app.wrongRole': 'Halaman ini tidak tersedia untuk akun Anda.', 'app.switchLanguage': 'Switch to English',
};
