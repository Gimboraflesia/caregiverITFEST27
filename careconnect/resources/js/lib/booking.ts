import type { Booking, BookingStatus, Role, Weekday } from './types.ts';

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

const isRunning = (status: BookingStatus) =>
    status === 'active' || status === 'completed';

/** Perawatan baru bisa dimulai setelah lunas. */
export const nextStatuses = (
    role: Role,
    status: BookingStatus,
    paid = true,
): BookingStatus[] =>
    (role === 'admin'
        ? ALL.filter((s) => s !== status)
        : (TRANSITIONS[role][status] ?? [])
    ).filter((to) => paid || isRunning(status) || !isRunning(to));

type Payable = Pick<Booking, 'status' | 'payment_status'>;

/** Sudah diterima, tetapi belum lunas. */
export const awaitsPayment = (b: Payable) =>
    b.status === 'confirmed' && b.payment_status !== 'paid';

/** Rencana dan laporan terbuka setelah pemesanan diterima dan lunas. */
export const careIsOpen = (b: Payable) =>
    isRunning(b.status) || (b.status === 'confirmed' && !awaitsPayment(b));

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
