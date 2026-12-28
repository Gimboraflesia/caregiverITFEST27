import { Link } from '@inertiajs/react';
import { Lock } from 'lucide-react';
import { ActionDialog } from '@/components/care/action-dialog';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import type { BookingDetail } from '@/lib/types';
import { care, status } from '@/routes/bookings';

const SHOWN = 5;

/** Yang masih kurang sebelum perawatan bisa diselesaikan. Aturannya ditegakkan di ChangeBookingStatus. */
export function FinishCare({
    id,
    visits: { total, past, ahead },
}: {
    id: number;
    visits: NonNullable<BookingDetail['visits']>;
}) {
    const { t, date, weekday } = useI18n();
    const done = total - past.length - ahead.length;

    return (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
            <div className="grid gap-2">
                <p className="font-bold">
                    {t('finish.progress', { done, total })}
                </p>
                <div
                    className="h-2 overflow-hidden rounded-full bg-secondary"
                    aria-hidden
                >
                    <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${(done / total) * 100}%` }}
                    />
                </div>
                {ahead.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                        {t('finish.ahead', {
                            count: ahead.length,
                            date: date(ahead.at(-1)!),
                        })}
                    </p>
                )}
            </div>
            {past.length > 0 && (
                <div className="grid gap-2">
                    <p className="text-sm font-semibold">{t('finish.past')}</p>
                    <p className="text-sm text-muted-foreground">
                        {t('finish.pastHint')}
                    </p>
                    <ul className="flex flex-wrap gap-2">
                        {past.slice(0, SHOWN).map((day) => (
                            <li key={day}>
                                <Button asChild variant="outline">
                                    <Link
                                        href={care(id, {
                                            query: {
                                                tab: 'reports',
                                                date: day,
                                            },
                                        })}
                                    >
                                        {weekday(day)}, {date(day)}
                                    </Link>
                                </Button>
                            </li>
                        ))}
                    </ul>
                    {past.length > SHOWN && (
                        <p className="text-sm text-muted-foreground">
                            {t('finish.more', { count: past.length - SHOWN })}
                        </p>
                    )}
                </div>
            )}
            <div className="grid gap-1.5">
                <Button
                    type="button"
                    aria-disabled
                    aria-describedby="finish-locked"
                    className="cursor-not-allowed opacity-50"
                >
                    <Lock aria-hidden />
                    {t('booking.do.completed')}
                </Button>
                <p id="finish-locked" className="text-sm text-muted-foreground">
                    {t('finish.rule')}{' '}
                    {past.length > 0 &&
                        ahead.length > 0 &&
                        t('finish.earlyLocked')}
                </p>
            </div>
            {past.length === 0 && (
                <ActionDialog
                    label={t('finish.early')}
                    title={t('finish.earlyTitle')}
                    text={t('finish.earlyText')}
                    action={status(id)}
                    data={{ status: 'completed', early: true }}
                    note={{ label: t('finish.earlyNote'), required: true }}
                />
            )}
        </div>
    );
}
