import type { BookingStatus, Role, Weekday } from './types.ts';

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

const DAY_MS = 864e5;
const WEEKDAY_OF: Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/** Tanggal YYYY-MM-DD yang digeser sekian hari. */
export const addDays = (date: string, days: number) =>
    new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);

/** Apakah pemesanan ini punya kunjungan pada tanggal tersebut. */
export const visitsOn = (
    b: { start_date: string; weeks: number; days: Weekday[] },
    date: string,
) =>
    b.days.includes(WEEKDAY_OF[new Date(date).getUTCDay()]!) &&
    date >= b.start_date &&
    date < addDays(b.start_date, b.weeks * 7);
