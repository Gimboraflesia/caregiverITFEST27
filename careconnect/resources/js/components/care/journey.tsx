import { Check, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { statusIcon } from '@/components/care/status';
import { useI18n } from '@/i18n';
import type { BookingEvent, BookingStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

const STAGES: BookingStatus[] = ['pending', 'confirmed', 'active', 'completed'];

/** Perjalanan pemesanan dari permintaan sampai selesai. Yang ditolak atau batal berhenti di tempatnya. */
export function Journey({
    status,
    events,
}: {
    status: BookingStatus;
    events: BookingEvent[];
}) {
    const { t, eventDay } = useI18n();
    const stopped = status === 'declined' || status === 'cancelled';
    const reached = (stage: BookingStatus) =>
        events.findLast((e) => e.status === stage);
    const stages = stopped
        ? [...STAGES.filter((s) => s === 'pending' || reached(s)), status]
        : STAGES;
    const at = stages.indexOf(status);

    return (
        <ol
            className="grid rounded-3xl bg-card p-5 shadow-card sm:auto-cols-fr sm:grid-flow-col md:p-7"
            aria-label={t('booking.history')}
        >
            {stages.map((stage, i) => {
                const done = i < at || status === 'completed';
                const now = i === at && !done;
                const Icon = done
                    ? Check
                    : now && stopped
                      ? X
                      : statusIcon(stage);
                const when = i <= at && reached(stage);
                return (
                    <li
                        key={stage}
                        aria-current={i === at ? 'step' : undefined}
                        style={{ '--delay': `${i * 260}ms` } as CSSProperties}
                        className="relative flex min-h-18 gap-4 sm:grid sm:justify-items-center sm:gap-3 sm:text-center"
                    >
                        {i < stages.length - 1 && (
                            <span
                                aria-hidden
                                className="absolute top-12 bottom-0 left-[1.4375rem] w-1 overflow-hidden rounded-full bg-secondary sm:top-[1.4375rem] sm:right-[calc(-50%+1.75rem)] sm:bottom-auto sm:left-[calc(50%+1.75rem)] sm:h-1 sm:w-auto"
                            >
                                {i < at && (
                                    <span className="block size-full animate-grow-x bg-primary" />
                                )}
                            </span>
                        )}
                        <span
                            className={cn(
                                'relative grid size-12 shrink-0 animate-pop place-items-center rounded-full',
                                done && 'bg-brand text-white shadow-brand',
                                now &&
                                    (stopped
                                        ? 'bg-destructive text-white'
                                        : 'bg-sunny text-foreground shadow-tile'),
                                i > at && 'bg-secondary text-muted-foreground',
                            )}
                        >
                            {now && !stopped && (
                                <span
                                    aria-hidden
                                    className="absolute inset-0 -z-0 animate-ping rounded-full bg-sunny opacity-40 [animation-duration:2.2s]"
                                />
                            )}
                            <Icon className="relative size-5" aria-hidden />
                        </span>
                        <span className="grid content-start max-sm:pt-1">
                            <span
                                className={
                                    i > at
                                        ? 'font-semibold text-muted-foreground'
                                        : 'font-bold'
                                }
                            >
                                {t(`status.${stage}`)}
                            </span>
                            {when && (
                                <time className="text-sm text-muted-foreground">
                                    {eventDay(when.created_at)}
                                </time>
                            )}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}
