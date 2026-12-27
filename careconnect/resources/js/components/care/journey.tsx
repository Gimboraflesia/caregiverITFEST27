import { Check, Wallet, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { statusIcon } from '@/components/care/status';
import { useI18n } from '@/i18n';
import type { BookingDetail, BookingStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

type Stage = BookingStatus | 'payment';
const STAGES: Stage[] = [
    'pending',
    'confirmed',
    'payment',
    'active',
    'completed',
];

/**
 * Perjalanan pemesanan dari permintaan sampai selesai. Pembayaran punya tahap sendiri di antara
 * diterima dan berjalan. Yang ditolak atau batal berhenti di tempatnya.
 */
export function Journey({
    booking: { status, events, payment },
}: {
    booking: Pick<BookingDetail, 'status' | 'events' | 'payment'>;
}) {
    const { t, eventDay } = useI18n();
    const stopped = status === 'declined' || status === 'cancelled';
    const paid = payment.status === 'paid';
    const reachedAt = (stage: Stage) =>
        stage === 'payment'
            ? payment.paid_at
            : events.findLast((e) => e.status === stage)?.created_at;
    const stages = stopped
        ? [...STAGES.filter((s) => s === 'pending' || reachedAt(s)), status]
        : STAGES;
    // Setelah diterima, tahap yang sedang ditunggu adalah pembayaran.
    const at = stages.indexOf(status === 'confirmed' ? 'payment' : status);

    return (
        <ol
            className="grid rounded-3xl bg-card p-5 shadow-card sm:auto-cols-fr sm:grid-flow-col md:p-7"
            aria-label={t('booking.history')}
        >
            {stages.map((stage, i) => {
                const done =
                    stage === 'payment'
                        ? paid
                        : i < at || status === 'completed';
                const now = i === at && !done;
                const Icon = done
                    ? Check
                    : now && stopped
                      ? X
                      : stage === 'payment'
                        ? Wallet
                        : statusIcon(stage);
                const when = i <= at && reachedAt(stage);
                return (
                    <li
                        key={stage}
                        aria-current={i === at ? 'step' : undefined}
                        style={{ '--delay': `${i * 260}ms` } as CSSProperties}
                        className="relative flex min-h-18 gap-4 last:min-h-0 sm:grid sm:content-start sm:justify-items-center sm:gap-3 sm:text-center"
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
                                !done &&
                                    !now &&
                                    'bg-secondary text-muted-foreground',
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
                                    !done && !now
                                        ? 'font-semibold text-muted-foreground'
                                        : 'font-bold'
                                }
                            >
                                {stage === 'payment'
                                    ? t('pay.title')
                                    : t(`status.${stage}`)}
                            </span>
                            {when && (
                                <time className="text-sm text-muted-foreground">
                                    {eventDay(when)}
                                </time>
                            )}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}
