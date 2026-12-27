import { Link } from '@inertiajs/react';
import { CalendarCheck, Inbox, Star, Wallet } from 'lucide-react';
import { BookingRow } from '@/components/care/booking-row';
import { verificationLevel } from '@/components/care/status';
import {
    Badge,
    Empty,
    Notice,
    Page,
    Panel,
    Stars,
    Stat,
} from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import {
    awaitsPayment,
    careIsOpen,
    todayInJakarta,
    visitsOn,
} from '@/lib/booking';
import { visitTime } from '@/lib/schedule';
import type { Booking, Passport } from '@/lib/types';
import { care, show } from '@/routes/bookings';
import { profile, schedule } from '@/routes/caregiver';

export default function CaregiverDashboard({
    caregiver: c,
    bookings,
    reportedToday,
    unreadPlans,
}: {
    caregiver: Passport;
    bookings: Booking[];
    reportedToday: number[];
    unreadPlans: number[];
}) {
    const { t, number, money, date } = useI18n();
    const today = todayInJakarta();
    const requests = bookings.filter((b) => b.status === 'pending');
    const running = bookings.filter((b) => b.status !== 'pending');
    const visits = running.filter((b) => careIsOpen(b) && visitsOn(b, today));
    const cashDue = running.filter(
        (b) => awaitsPayment(b) && b.payment_status === 'cash_due',
    );
    const weekly = running.reduce((sum, b) => sum + b.est_cost / b.weeks, 0);

    return (
        <Page
            banner
            title={t('dashboard.hello', {
                name: c.display_name.split(' ')[0]!,
            })}
            description={t('dash.caregiver.text')}
            actions={
                <Button asChild variant="outline">
                    <Link href={schedule()}>{t('menu.schedule')}</Link>
                </Button>
            }
        >
            {!c.listed && <Notice tone="warn">{t('dash.unlisted')}</Notice>}
            {cashDue.map((b) => (
                <Notice
                    key={b.id}
                    tone="warn"
                    action={
                        <Button asChild>
                            <Link href={show(b.id)}>
                                {t('dash.confirmCash')}
                            </Link>
                        </Button>
                    }
                >
                    {t('dash.cashDue', { name: b.seeker_name })}
                </Notice>
            ))}
            {unreadPlans.map((id) => {
                const b = bookings.find((x) => x.id === id)!;
                return (
                    <Notice
                        key={id}
                        tone="warn"
                        action={
                            <Button asChild>
                                <Link
                                    href={care(id, { query: { tab: 'plan' } })}
                                >
                                    {t('dash.readPlan')}
                                </Link>
                            </Button>
                        }
                    >
                        {t('dash.newPlan', { name: b.recipient_name })}
                    </Notice>
                );
            })}
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                <Stat
                    icon={Inbox}
                    value={requests.length}
                    label={t('dash.requests')}
                />
                <Stat
                    icon={CalendarCheck}
                    value={visits.length}
                    label={t('dash.visitsToday')}
                />
                <Stat
                    icon={Star}
                    value={c.reviews ? number(c.rating) : '0'}
                    label={t('rating.reviews', { count: c.reviews })}
                />
                <Stat
                    icon={Wallet}
                    value={
                        <span className="text-lg sm:text-2xl">
                            {money(Math.round(weekly))}
                        </span>
                    }
                    label={t('dash.weekly')}
                />
            </div>
            <Panel title={t('dash.today')}>
                {visits.length === 0 ? (
                    <p className="text-muted-foreground">
                        {t('dash.noVisits')}
                    </p>
                ) : (
                    <ul className="grid gap-3">
                        {visits.map((b) => (
                            <li
                                key={b.id}
                                className="flex flex-wrap items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
                            >
                                <div>
                                    <p className="font-bold">
                                        {b.recipient_name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {t('booking.time', visitTime(b))}
                                    </p>
                                </div>
                                {reportedToday.includes(b.id) ? (
                                    <Badge tone="good">
                                        {t('dash.reported')}
                                    </Badge>
                                ) : (
                                    <Button asChild>
                                        <Link
                                            href={care(b.id, {
                                                query: { tab: 'reports' },
                                            })}
                                        >
                                            {t('dash.writeReport')}
                                        </Link>
                                    </Button>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
            <section className="grid grid-cols-[minmax(0,1fr)] gap-3">
                <h2 className="text-lg font-bold">{t('dash.requests')}</h2>
                {requests.length === 0 ? (
                    <Empty
                        icon={Inbox}
                        title={t('dash.noRequests')}
                        text={t('dash.noRequestsText')}
                    />
                ) : (
                    requests.map((b) => <BookingRow key={b.id} booking={b} />)
                )}
            </section>
            {running.length > 0 && (
                <section className="grid grid-cols-[minmax(0,1fr)] gap-3">
                    <h2 className="text-lg font-bold">{t('dash.running')}</h2>
                    {running.map((b) => (
                        <BookingRow key={b.id} booking={b} />
                    ))}
                </section>
            )}
            {verificationLevel(c) !== 'full' && (
                <Notice
                    action={
                        <Button asChild variant="outline">
                            <Link href={profile({ query: { tab: 'checks' } })}>
                                {t('dash.finishChecks')}
                            </Link>
                        </Button>
                    }
                >
                    {t('dash.checksText')}
                </Notice>
            )}
            {c.recent_reviews.length > 0 && (
                <Panel title={t('passport.reviews')}>
                    <ul className="grid gap-4">
                        {c.recent_reviews.slice(0, 3).map((r) => (
                            <li key={r.id}>
                                <p className="flex flex-wrap items-center gap-3">
                                    <strong>{r.author}</strong>
                                    <Stars value={r.stars} />
                                    <span className="text-sm text-muted-foreground">
                                        {date(r.created_at)}
                                    </span>
                                </p>
                                <p>{r.comment}</p>
                            </li>
                        ))}
                    </ul>
                </Panel>
            )}
        </Page>
    );
}
