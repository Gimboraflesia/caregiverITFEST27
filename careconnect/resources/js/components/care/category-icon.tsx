import {
    Accessibility,
    Baby,
    HandHeart,
    Heart,
    HeartHandshake,
    HeartPulse,
    House,
    MessagesSquare,
    Puzzle,
    Stethoscope,
    type LucideIcon,
    type LucideProps,
} from 'lucide-react';

/** Ikon yang bisa dipilih admin. Namanya sama dengan kolom `icon` di database. */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
    'hand-heart': HandHeart,
    baby: Baby,
    puzzle: Puzzle,
    'heart-pulse': HeartPulse,
    stethoscope: Stethoscope,
    'messages-square': MessagesSquare,
    'heart-handshake': HeartHandshake,
    accessibility: Accessibility,
    house: House,
    heart: Heart,
};

export function CategoryIcon({
    icon,
    ...props
}: LucideProps & { icon: string }) {
    const Icon = CATEGORY_ICONS[icon] ?? Heart;
    return <Icon aria-hidden {...props} />;
}
