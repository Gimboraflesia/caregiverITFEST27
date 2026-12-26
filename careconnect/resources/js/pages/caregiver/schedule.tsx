import { Link, useForm } from '@inertiajs/react';
import { AvailabilityGrid } from '@/components/care/availability-grid';
import { StatusBadge } from '@/components/care/status';
import { Page, Panel } from '@/components/care/ui';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';
import { addDays, todayInJakarta, visitsOn } from '@/lib/booking';
import type { Availability, Booking } from '@/lib/types';
import { cn } from '@/lib/utils';
import { show } from '@/routes/bookings';
import { update } from '@/routes/caregiver/availability';

/** Dua minggu sekilas. Titiknya jumlah kunjungan hari itu. */
function WeekStrip({
    today,
    bookings,
}: {
    today: string;
    bookings: Booking[];
}) {
    const { t, weekday, shortDate } = useI18n();
    return (
        <ol
            aria-label={t('schedule.strip')}
            className="grid grid-cols-7 gap-1.5 sm:gap-2 lg:grid-cols-14"
        >
            {Array.from({ length: 14 }, (_, i) => addDays(today, i)).map(
                (day, i) => {
                    const visits = bookings.filter((b) => visitsOn(b, day));
                    return (
                        <li
                            key={day}
                            className={cn(
                                'grid min-h-21 animate-pop content-center justify-items-center gap-1 rounded-2xl text-center',
                                visits.length
                                    ? 'bg-brand text-primary-foreground shadow-brand'
                                    : 'bg-card/70 text-muted-foreground',
                                i === 0 &&
                                    'ring-3 ring-sunny ring-offset-2 ring-offset-transparent',
                            )}
                            style={{ animationDelay: `${i * 35}ms` }}
                        >
                            <span className="text-xs font-semibold">
                                {weekday(day).slice(0, 3)}
                            </span>
                            <span className="text-xl leading-none font-extrabold tabular-nums">
                                {Number(day.slice(8))}
                            </span>
                            <span className="flex h-2 gap-1" aria-hidden>
                                {visits.map((b) => (
                                    <span
                                        key={b.id}
                                        className="size-2 rounded-full bg-sunny"
                                    />
                                ))}
                            </span>
                            <span className="sr-only">
                                {shortDate(day)},{' '}
                                {t('book.visits', { count: visits.length })}
                            </span>
                        </li>
                    );
                },
            )}
        </ol>
    );
}

export default function Schedule({
    availability,
    bookings,
}: {
    availability: Availability;
    bookings: Booking[];
}) {
    const { t, weekday, shortDate } = useI18n();
    const form = useForm({ availability });
    const today = todayInJakarta();
    const days = Array.from({ length: 14 }, (_, i) => addDays(today, i))
        .map((day) => ({
            day,
            visits: bookings
                .filter((b) => visitsOn(b, day))
                .sort((a, b) => a.start_time.localeCompare(b.start_time)),
        }))
        .filter((d) => d.visits.length);

    return (
        <Page title={t('menu.schedule')} description={t('schedule.text')}>
            <WeekStrip today={today} bookings={bookings} />
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
                <Panel title={t('schedule.next')}>
                    {days.length === 0 ? (
                        <p className="text-muted-foreground">
                            {t('schedule.none')}
                        </p>
                    ) : (
                        <ol className="grid gap-5">
                            {days.map(({ day, visits }) => (
                                <li
                                    key={day}
                                    className="grid gap-2 sm:grid-cols-[8rem_minmax(0,1fr)]"
                                >
                                    <p>
                                        <strong>{weekday(day)}</strong>
                                        <br />
                                        <span className="text-sm text-muted-foreground">
                                            {day === today
                                                ? t('dash.today')
                                                : shortDate(day)}
                                        </span>
                                    </p>
                                    <ul className="grid gap-2">
                                        {visits.map((b) => (
                                            <li key={b.id}>
                                                <Link
                                                    href={show(b.id)}
                                                    className="flex card-lift flex-wrap items-center justify-between gap-2 rounded-2xl border-l-4 border-primary bg-secondary/60 p-3 pl-4 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
                                                >
                                                    <span>
                                                        <strong>
                                                            {b.recipient_name}
                                                        </strong>
                                                        <br />
                                                        <span className="text-sm text-muted-foreground">
                                                            {t('booking.time', {
                                                                time: b.start_time,
                                                                hours: b.hours,
                                                            })}
                                                        </span>
                                                    </span>
                                                    <StatusBadge
                                                        status={b.status}
                                                    />
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </li>
                            ))}
                        </ol>
                    )}
                </Panel>
                <Panel title={t('field.availability')}>
                    <p className="mb-4 text-sm text-muted-foreground">
                        {t('auth.availabilityHint')}
                    </p>
                    <AvailabilityGrid
                        value={form.data.availability}
                        onChange={(value) =>
                            form.setData('availability', value)
                        }
                    />
                    <InputError
                        role="alert"
                        className="mt-2"
                        message={form.errors.availability as string | undefined}
                    />
                    <Button
                        className="mt-4"
                        disabled={form.processing || !form.isDirty}
                        onClick={() =>
                            form.submit(update(), {
                                preserveScroll: true,
                                onSuccess: () => form.setDefaults(),
                            })
                        }
                    >
                        {form.processing && <Spinner />}
                        {t('schedule.save')}
                    </Button>
                </Panel>
            </div>
        </Page>
    );
}
