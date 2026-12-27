import type { Shift } from './types.ts';

/** Jam mulai yang termasuk tiap waktu. Batas yang sama dipakai server di App\Enums\Shift::at. */
export const SHIFT_HOURS: Record<Shift, { from: number; to: number }> = {
    morning: { from: 6, to: 11 },
    afternoon: { from: 11, to: 15 },
    evening: { from: 15, to: 19 },
    night: { from: 19, to: 6 },
};
/** Jam mulai awal setelah sebuah waktu dipilih. */
export const SHIFT_START: Record<Shift, string> = {
    morning: '07:00',
    afternoon: '13:00',
    evening: '16:00',
    night: '19:00',
};
export const HOURS = [2, 3, 4, 5, 6, 8, 10, 12];
export const WEEKS = [1, 2, 4, 8, 12];

const clock = (minutes: number) => {
    const time = minutes % 1440;
    return [Math.floor(time / 60), time % 60]
        .map((part) => String(part).padStart(2, '0'))
        .join(':');
};
const minutesOf = (time: string) => {
    const [hour = 0, minute = 0] = time.split(':').map(Number);
    return hour * 60 + minute;
};
const length = ({ from, to }: { from: number; to: number }) =>
    ((to - from + 24) % 24) * 60;

export const shiftOf = (time: string): Shift =>
    (Object.keys(SHIFT_HOURS) as Shift[]).find((shift) => {
        const passed =
            (minutesOf(time) - SHIFT_HOURS[shift].from * 60 + 1440) % 1440;
        return passed < length(SHIFT_HOURS[shift]);
    })!;

/** Jam mulai yang bisa dipilih, tiap setengah jam. */
export const startTimes = (shift: Shift): string[] =>
    Array.from({ length: length(SHIFT_HOURS[shift]) / 30 }, (_, i) =>
        clock(SHIFT_HOURS[shift].from * 60 + i * 30),
    );

export const shiftRange = (shift: Shift): { from: string; to: string } => ({
    from: clock(SHIFT_HOURS[shift].from * 60),
    to: clock(SHIFT_HOURS[shift].to * 60),
});

/** Parameter untuk teks `booking.time`: jam mulai, jam selesai, dan lamanya. */
export const visitTime = (b: { start_time: string; hours: number }) => ({
    time: b.start_time,
    end: clock(minutesOf(b.start_time) + b.hours * 60),
    hours: b.hours,
});
