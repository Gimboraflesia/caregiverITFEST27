import {
    MoonStar,
    Sun,
    Sunrise,
    Sunset,
    type LucideIcon,
    type LucideProps,
} from 'lucide-react';
import type { Shift } from '@/lib/types';

/** Tiap waktu memakai warna langitnya sendiri, sama di semua halaman. */
export const SHIFT_SKY: Record<Shift, string> = {
    morning: 'bg-linear-to-b from-[#ffd9a0] to-[#fff0c2] text-foreground',
    afternoon: 'bg-linear-to-b from-[#8fd3ee] to-[#cdeffa] text-foreground',
    evening: 'bg-linear-to-b from-[#c9a5ee] to-[#ffc3a6] text-foreground',
    night: 'bg-linear-to-b from-[#0c1b3a] to-[#33457f] text-white',
};
const ICONS: Record<Shift, LucideIcon> = {
    morning: Sunrise,
    afternoon: Sun,
    evening: Sunset,
    night: MoonStar,
};

export function ShiftIcon({ shift, ...props }: LucideProps & { shift: Shift }) {
    const Icon = ICONS[shift];
    return <Icon aria-hidden {...props} />;
}
