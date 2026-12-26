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
import { show } from '@/routes/bookings';
import { update } from '@/routes/caregiver/availability';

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
                                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-3 hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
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
