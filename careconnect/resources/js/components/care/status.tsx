import {
    BadgeCheck,
    CircleCheck,
    CircleDashed,
    CirclePlay,
    CircleX,
    Clock,
    Flag,
    ShieldAlert,
    Wallet,
    type LucideIcon,
} from 'lucide-react';
import { Badge, type Tone } from '@/components/care/ui';
import { useI18n } from '@/i18n';
import { awaitsPayment } from '@/lib/booking';
import {
    CHECK_KINDS,
    type Booking,
    type BookingStatus,
    type Caregiver,
    type CheckStatus,
} from '@/lib/types';

const STATUS: Record<BookingStatus, [Tone, LucideIcon]> = {
    pending: ['warn', Clock],
    confirmed: ['brand', CircleCheck],
    active: ['good', CirclePlay],
    completed: ['neutral', Flag],
    declined: ['bad', CircleX],
    cancelled: ['bad', CircleX],
};

export const statusIcon = (status: BookingStatus) => STATUS[status][1];

export function StatusBadge({
    booking,
}: {
    booking: Pick<Booking, 'status' | 'payment_status'>;
}) {
    const { t } = useI18n();
    if (awaitsPayment(booking))
        return (
            <Badge tone="warn" icon={Wallet}>
                {t('pay.waiting')}
            </Badge>
        );
    const { status } = booking;
    const [tone, icon] = STATUS[status];
    return (
        <Badge tone={tone} icon={icon}>
            {t(`status.${status}`)}
        </Badge>
    );
}

const CHECK: Record<CheckStatus, [Tone, LucideIcon]> = {
    verified: ['good', CircleCheck],
    pending: ['warn', Clock],
    none: ['neutral', CircleDashed],
    rejected: ['bad', CircleX],
};

export function CheckBadge({ status }: { status: CheckStatus }) {
    const { t } = useI18n();
    const [tone, icon] = CHECK[status];
    return (
        <Badge tone={tone} icon={icon}>
            {t(`checkStatus.${status}`)}
        </Badge>
    );
}

/** "Terverifikasi" butuh identitas dan latar belakang; "lengkap" butuh keempatnya. */
export function verificationLevel({ checks }: Pick<Caregiver, 'checks'>) {
    const states = CHECK_KINDS.map((kind) => checks[kind] ?? 'none');
    if (states.every((s) => s === 'verified')) return 'full';
    if (states.includes('rejected')) return 'rejected';
    if (checks.identity === 'verified' && checks.background === 'verified')
        return 'verified';
    return states.includes('pending') ? 'review' : 'none';
}

export function VerifyBadge({
    caregiver,
}: {
    caregiver: Pick<Caregiver, 'checks'>;
}) {
    const { t } = useI18n();
    const level = verificationLevel(caregiver);
    const [tone, icon]: [Tone, LucideIcon] =
        level === 'full' || level === 'verified'
            ? ['good', BadgeCheck]
            : level === 'none'
              ? ['neutral', CircleDashed]
              : ['warn', ShieldAlert];
    return (
        <Badge tone={tone} icon={icon}>
            {t(`verify.${level}`)}
        </Badge>
    );
}
