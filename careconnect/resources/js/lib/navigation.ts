import {
    CalendarDays,
    ClipboardList,
    FileCheck,
    GitCompare,
    HeartHandshake,
    LayoutGrid,
    MessageSquareWarning,
    NotebookPen,
    Search,
    ShieldCheck,
    Sparkles,
    Star,
    Tags,
    UserRound,
    Users,
    type LucideIcon,
} from 'lucide-react';
import type { TextKey } from '@/i18n';
import type { Role } from '@/lib/types';
import {
    care,
    compare,
    contacts,
    dashboard,
    feedback,
    matches,
    safety,
} from '@/routes';
import admin from '@/routes/admin';
import { edit as assessment } from '@/routes/assessment';
import { index as bookings } from '@/routes/bookings';
import caregiver from '@/routes/caregiver';
import { index as caregivers } from '@/routes/caregivers';

export type NavItem = {
    href: { url: string; method: 'get' };
    label: TextKey;
    /** Nama pendek untuk bar bawah. */
    tab?: TextKey;
    icon: LucideIcon;
};

/** Jumlah menu di bar bawah HP. Menu lengkapnya ada di menu samping. */
export const TAB_COUNT = 5;

/** Menu tiap peran, urut dari yang paling sering dipakai. */
export const NAVIGATION: Record<Role, NavItem[]> = {
    seeker: [
        { href: dashboard(), label: 'nav.dashboard', icon: LayoutGrid },
        {
            href: caregivers(),
            label: 'menu.caregivers',
            tab: 'nav.search',
            icon: Search,
        },
        {
            href: bookings(),
            label: 'menu.bookings',
            tab: 'nav.bookings',
            icon: CalendarDays,
        },
        { href: care(), label: 'menu.care', icon: NotebookPen },
        {
            href: assessment(),
            label: 'menu.assessment',
            tab: 'nav.needs',
            icon: ClipboardList,
        },
        { href: matches(), label: 'menu.matches', icon: Sparkles },
        { href: compare(), label: 'menu.compare', icon: GitCompare },
        { href: contacts(), label: 'menu.contacts', icon: Users },
        { href: feedback(), label: 'menu.feedback', icon: Star },
        { href: safety(), label: 'menu.safety', icon: ShieldCheck },
    ],
    caregiver: [
        { href: dashboard(), label: 'nav.dashboard', icon: LayoutGrid },
        {
            href: caregiver.schedule(),
            label: 'menu.schedule',
            icon: CalendarDays,
        },
        {
            href: bookings(),
            label: 'menu.bookings',
            tab: 'nav.bookings',
            icon: ClipboardList,
        },
        { href: care(), label: 'menu.care', icon: NotebookPen },
        {
            href: caregiver.profile(),
            label: 'menu.caregiverProfile',
            tab: 'nav.profile',
            icon: UserRound,
        },
        {
            href: caregiver.application(),
            label: 'menu.application',
            icon: FileCheck,
        },
        { href: safety(), label: 'menu.safety', icon: ShieldCheck },
    ],
    admin: [
        { href: dashboard(), label: 'nav.dashboard', icon: LayoutGrid },
        { href: admin.users(), label: 'menu.users', icon: Users },
        {
            href: admin.caregivers(),
            label: 'menu.adminCaregivers',
            icon: HeartHandshake,
        },
        {
            href: bookings(),
            label: 'menu.bookings',
            tab: 'nav.bookings',
            icon: CalendarDays,
        },
        {
            href: admin.moderation(),
            label: 'menu.moderation',
            icon: MessageSquareWarning,
        },
        { href: admin.categories(), label: 'menu.categories', icon: Tags },
    ],
};
