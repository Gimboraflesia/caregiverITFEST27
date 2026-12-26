import { Link, usePage } from '@inertiajs/react';
import { CalendarDays } from 'lucide-react';
import { BookingRow } from '@/components/care/booking-row';
import { Empty, LinkTabs, Page, Pager } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import type { Booking, Paginated } from '@/lib/types';
import { index } from '@/routes/bookings';
import { index as caregivers } from '@/routes/caregivers';

const GROUPS = [
    'all',
    'pending',
    'confirmed',
    'active',
    'completed',
    'closed',
] as const;
type Group = (typeof GROUPS)[number];

export default function Bookings({
    bookings,
    group,
    counts,
}: {
    bookings: Paginated<Booking>;
    group: Group;
    counts: Record<Group, number>;
}) {
    const { t } = useI18n();
    const role = usePage().props.auth.user!.role;

    return (
        <Page
            title={t('menu.bookings')}
            description={t(`bookings.text.${role}`)}
        >
            <LinkTabs
                label={t('booking.status')}
                active={group}
                tabs={GROUPS.map((key) => ({
                    key,
                    label:
                        key === 'all'
                            ? t('bookings.all')
                            : key === 'closed'
                              ? t('bookings.closed')
                              : t(`status.${key}`),
                    count: counts[key],
                    href: index({
                        query: key === 'all' ? {} : { status: key },
                    }),
                }))}
            />
            {bookings.data.length === 0 ? (
                <Empty
                    icon={CalendarDays}
                    title={t('bookings.none')}
                    text={t(
                        role === 'seeker'
                            ? 'bookings.noneSeeker'
                            : 'bookings.noneOther',
                    )}
                    action={
                        role === 'seeker' && (
                            <Button asChild size="lg">
                                <Link href={caregivers()}>
                                    {t('menu.caregivers')}
                                </Link>
                            </Button>
                        )
                    }
                />
            ) : (
                <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
                    {bookings.data.map((booking) => (
                        <BookingRow key={booking.id} booking={booking} />
                    ))}
                </div>
            )}
            <Pager page={bookings} />
        </Page>
    );
}
