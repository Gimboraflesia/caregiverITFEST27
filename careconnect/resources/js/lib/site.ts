/**
 * Bagian "Coba demo" di halaman depan, untuk masa uji coba. Ubah jadi false untuk menyembunyikannya
 * dari halaman, navbar, dan footer sekaligus.
 */
export const SHOW_DEMO: boolean = true;

/**
 * Kontak di footer. SEMUANYA DATA CONTOH: nomor dan domainnya sengaja tidak bisa dipakai, supaya
 * tidak menunjuk ke orang lain. Ganti sebelum dipakai sungguhan. Yang dikosongkan tidak tampil.
 */
export const CONTACT = {
    address: 'Tebet, Jakarta Selatan',
    /** Tautan Google Maps. Sekarang hanya ke kawasannya. */
    maps: 'https://www.google.com/maps/search/?api=1&query=Tebet%2C+Jakarta+Selatan',
    phone: '(021) 0000 1234',
    email: 'halo@careconnect.example',
};

/** Akun media sosial. Tanpa `url` tampil sebagai teks, karena akunnya belum ada. */
export const SOCIALS: { name: string; handle: string; url?: string }[] = [
    { name: 'Instagram', handle: '@careconnect.example' },
    { name: 'TikTok', handle: '@careconnect.example' },
    { name: 'YouTube', handle: '@careconnect.example' },
];
