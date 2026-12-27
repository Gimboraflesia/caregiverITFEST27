import { Link, usePage } from '@inertiajs/react';
import { StatusBadge } from '@/components/care/status';
import { Photo } from '@/components/care/ui';
import { useI18n } from '@/i18n';
import type { Booking } from '@/lib/types';
import { show } from '@/routes/bookings';

/** Satu pemesanan dalam daftar. Seluruh barisnya bisa diketuk. */
export function BookingRow({ booking: b }: { booking: Booking }) {
    const { t, date, money, list } = useI18n();
    const isFamily = usePage().props.auth.user?.role === 'seeker';
    const other = isFamily ? b.caregiver.display_name : b.seeker_name;

    return (
        <article className="relative flex card-lift flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-card p-4 shadow-card">
            <Photo
                name={other}
                src={isFamily ? b.caregiver.photo_url : undefined}
            />
            <div className="grid min-w-0 flex-1 basis-48 gap-0.5">
                <h3 className="font-bold">
                    <Link
                        href={show(b.id)}
                        className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-[3px] focus-visible:after:ring-ring"
                    >
                        {t('booking.title', { name: b.recipient_name })}
                    </Link>
                </h3>
                <p className="text-sm text-muted-foreground">
                    {t(isFamily ? 'booking.with' : 'booking.from', {
                        name: other,
                    })}
                </p>
                <p className="text-sm text-muted-foreground">
                    {t('dashboard.starts', { date: date(b.start_date) })},{' '}
                    {list(b.days.map((d) => t(`day.${d}`)))}
                </p>
            </div>
            <div className="flex w-full items-center justify-between gap-1.5 border-t pt-3 sm:grid sm:w-auto sm:justify-items-end sm:border-0 sm:pt-0">
                <StatusBadge booking={b} />
                <span className="text-sm font-semibold tabular-nums">
                    {money(b.est_cost)}
                </span>
            </div>
        </article>
    );
}
