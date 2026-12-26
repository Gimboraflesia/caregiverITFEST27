import type { BookingStatus, Role } from './types.ts';

/** Aturan yang sama ditegakkan di server oleh App\Enums\BookingStatus. Ini hanya untuk menampilkan tombol. */
const TRANSITIONS: Record<
    Exclude<Role, 'admin'>,
    Partial<Record<BookingStatus, BookingStatus[]>>
> = {
    caregiver: {
        pending: ['confirmed', 'declined'],
        confirmed: ['active'],
        active: ['completed'],
    },
    seeker: { pending: ['cancelled'], confirmed: ['cancelled'] },
};
const ALL: BookingStatus[] = [
    'pending',
    'confirmed',
    'active',
    'completed',
    'declined',
    'cancelled',
];

export const nextStatuses = (
    role: Role,
    status: BookingStatus,
): BookingStatus[] =>
    role === 'admin'
        ? ALL.filter((s) => s !== status)
        : (TRANSITIONS[role][status] ?? []);

/** Chat, pembayaran, dan rencana perawatan terbuka setelah booking diterima. */
export const isOpen = (status: BookingStatus) =>
    status === 'confirmed' || status === 'active' || status === 'completed';

export const estimateCost = (b: {
    rate: number;
    hours: number;
    days: number;
    weeks: number;
}) => b.rate * b.hours * b.days * b.weeks;

/** Tanggal di Jakarta (YYYY-MM-DD). Versi lama memakai UTC, jadi salah hari sebelum jam 07.00 WIB. */
export const todayInJakarta = (now = new Date()) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(now);
