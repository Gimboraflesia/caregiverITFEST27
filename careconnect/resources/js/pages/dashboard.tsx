import { Head, usePage } from '@inertiajs/react';
import { useI18n } from '@/i18n';
import type { BookingStatus } from '@/lib/types';

type Props = {
    bookings: {
        id: number;
        code: string;
        seeker_name: string;
        recipient_name: string;
        start_date: string;
        est_cost: number;
        status: BookingStatus;
        caregiver: { display_name: string };
    }[];
    application: {
        application_status: 'pending' | 'approved' | 'rejected';
        application_note: string;
    } | null;
};

/** Ringkasan sementara untuk memastikan data dan peran jalan, menunggu desain. */
export default function Dashboard({ bookings, application }: Props) {
    const { t, date, money } = useI18n();
    const { user } = usePage().props.auth;

    return (
        <div className="flex flex-col gap-6 p-4 md:p-6">
            <Head title={t('nav.dashboard')} />
            <h1 className="text-2xl font-bold">
                {t('dashboard.hello', { name: user?.name ?? '' })}
            </h1>
            {application && (
                <p className="rounded-lg border p-4">
                    {t(`application.${application.application_status}`)}{' '}
                    {application.application_note}
                </p>
            )}
            <section className="grid gap-3">
                <h2 className="text-lg font-semibold">
                    {t('dashboard.bookings')}
                </h2>
                {bookings.length === 0 && (
                    <p className="text-muted-foreground">
                        {t('dashboard.empty')}
                    </p>
                )}
                {bookings.map((booking) => (
                    <article
                        key={booking.id}
                        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-lg border p-4"
                    >
                        <div>
                            <h3 className="font-medium">
                                {user?.role === 'caregiver'
                                    ? booking.seeker_name
                                    : booking.caregiver.display_name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                                {booking.code} ·{' '}
                                {t('dashboard.for', {
                                    recipient: booking.recipient_name,
                                })}{' '}
                                ·{' '}
                                {t('dashboard.starts', {
                                    date: date(booking.start_date),
                                })}
                            </p>
                        </div>
                        <p className="text-sm tabular-nums">
                            {money(booking.est_cost)} ·{' '}
                            {t(`status.${booking.status}`)}
                        </p>
                    </article>
                ))}
            </section>
        </div>
    );
}
