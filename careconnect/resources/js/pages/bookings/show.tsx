import { Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    MessagesSquare,
    NotebookPen,
    Star,
    TriangleAlert,
} from 'lucide-react';
import { ActionDialog } from '@/components/care/action-dialog';
import { Choices } from '@/components/care/form';
import { Journey } from '@/components/care/journey';
import { StatusBadge, statusIcon } from '@/components/care/status';
import { Badge, Facts, Notice, Page, Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { addDays, nextStatuses } from '@/lib/booking';
import type { BookingDetail } from '@/lib/types';
import { feedback, safety } from '@/routes';
import { care, chat, index, status } from '@/routes/bookings';
import { cash, store as pay } from '@/routes/bookings/payment';

const METHODS = ['transfer', 'ewallet', 'cash'] as const;

function Payment({ booking: b }: { booking: BookingDetail }) {
    const { t, money, dateTime } = useI18n();
    const { payment: p, can } = b;
    const form = useForm({ method: 'transfer' as (typeof METHODS)[number] });
    const tone =
        p.status === 'paid'
            ? 'good'
            : p.status === 'cash_due'
              ? 'warn'
              : 'neutral';

    return (
        <div className="drop-shadow-[0_12px_18px_rgb(6_95_91/0.16)]">
            <Panel
                title={t('pay.title')}
                aside={<Badge tone={tone}>{t(`pay.status.${p.status}`)}</Badge>}
                className="rounded-b-none pb-8 shadow-none receipt-edge md:pb-9"
            >
                <p className="text-sm text-muted-foreground">
                    {t('pay.rateRow', {
                        rate: money(b.rate),
                        hours: b.hours,
                        visits: b.days.length * b.weeks,
                    })}
                </p>
                <p className="mt-1 mb-5 border-b-2 border-dashed pb-5 text-3xl font-extrabold tracking-tight tabular-nums">
                    {money(b.est_cost)}
                </p>
                {p.status !== 'unpaid' && p.method && (
                    <Facts
                        rows={[
                            [t('pay.method'), t(`pay.method.${p.method}`)],
                            [t('pay.reference'), p.reference],
                            [t('pay.paidAt'), p.paid_at && dateTime(p.paid_at)],
                        ]}
                    />
                )}
                {p.status === 'unpaid' && can.pay && (
                    <form
                        className="grid gap-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.submit(pay(b.id), { preserveScroll: true });
                        }}
                    >
                        <Choices
                            name="method"
                            label={t('pay.method')}
                            multiple={false}
                            options={METHODS.map((m) => ({
                                value: m,
                                label: t(`pay.method.${m}`),
                            }))}
                            value={[form.data.method]}
                            onChange={([method = 'transfer']) =>
                                form.setData('method', method)
                            }
                            error={form.errors.method}
                        />
                        <Button
                            type="submit"
                            disabled={form.processing}
                            className="justify-self-start"
                        >
                            {form.processing && <Spinner />}
                            {t('pay.submit')}
                        </Button>
                    </form>
                )}
                {b.status === 'pending' && (
                    <p className="text-sm">{t('pay.locked')}</p>
                )}
                {p.status === 'cash_due' && can.confirmCash && (
                    <div className="mt-4">
                        <ActionDialog
                            label={t('pay.confirmCash')}
                            title={t('pay.confirmCash')}
                            text={money(b.est_cost)}
                            action={cash(b.id)}
                            variant="default"
                        />
                    </div>
                )}
                <p className="mt-4 text-sm text-muted-foreground">
                    {t('pay.simulated')}
                </p>
            </Panel>
        </div>
    );
}

export default function BookingPage({
    booking: b,
}: {
    booking: BookingDetail;
}) {
    const { t, date, dateTime, list } = useI18n();
    const { areaName, categoryName } = useReference();
    const role = usePage().props.auth.user!.role;
    const isFamily = role === 'seeker';
    const next = nextStatuses(role, b.status);

    return (
        <Page
            title={t('booking.title', { name: b.recipient_name })}
            description={
                <span className="flex flex-wrap items-center gap-3">
                    <StatusBadge status={b.status} /> {b.code}
                </span>
            }
            actions={
                <Button asChild variant="ghost">
                    <Link href={index()}>
                        <ArrowLeft aria-hidden />
                        {t('bookings.back')}
                    </Link>
                </Button>
            }
        >
            {b.status === 'pending' && isFamily && (
                <Notice>
                    {t('booking.waiting')}
                    {!b.caregiver.has_account && ` ${t('booking.noAccount')}`}
                </Notice>
            )}
            <Journey status={b.status} events={b.events} />
            <div className="flex flex-wrap gap-2">
                {b.can.message && (
                    <Button asChild>
                        <Link href={chat(b.id)}>
                            <MessagesSquare aria-hidden />
                            {t('booking.chat')}
                        </Link>
                    </Button>
                )}
                {b.can.readCare && (
                    <Button asChild variant="outline">
                        <Link href={care(b.id)}>
                            <NotebookPen aria-hidden />
                            {t('booking.care')}
                        </Link>
                    </Button>
                )}
                {b.can.giveFeedback && (
                    <Button asChild variant="outline">
                        <Link href={feedback({ query: { booking: b.id } })}>
                            <Star aria-hidden />
                            {t('booking.review')}
                        </Link>
                    </Button>
                )}
                {role !== 'admin' && (
                    <Button asChild variant="ghost">
                        <Link href={safety({ query: { booking: b.id } })}>
                            <TriangleAlert aria-hidden />
                            {t('booking.problem')}
                        </Link>
                    </Button>
                )}
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
                    <Panel title={t('booking.details')}>
                        <Facts
                            rows={[
                                [
                                    t('booking.caregiver'),
                                    b.caregiver.display_name,
                                ],
                                [t('booking.family'), b.seeker_name],
                                [
                                    t('factor.category'),
                                    categoryName(b.category_id),
                                ],
                                [
                                    t('booking.schedule'),
                                    <>
                                        {t('booking.range', {
                                            start: date(b.start_date),
                                            end: date(
                                                addDays(
                                                    b.start_date,
                                                    b.weeks * 7 - 1,
                                                ),
                                            ),
                                        })}
                                        <br />
                                        {list(b.days.map((d) => t(`day.${d}`)))}
                                        <br />
                                        {t('booking.time', {
                                            time: b.start_time,
                                            hours: b.hours,
                                        })}
                                    </>,
                                ],
                                [t('factor.location'), areaName(b.area_id)],
                                [t('book.address'), b.address],
                                [t('field.phone'), b.seeker_phone],
                                [t('book.notes'), b.notes],
                            ]}
                        />
                    </Panel>
                    <Panel title={t('booking.history')}>
                        <ol className="grid gap-5">
                            {b.events.map((event) => {
                                const Icon = statusIcon(event.status);
                                return (
                                    <li key={event.id} className="flex gap-3">
                                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                                            <Icon
                                                className="size-4"
                                                aria-hidden
                                            />
                                        </span>
                                        <div className="grid min-w-0 gap-0.5">
                                            <p className="font-semibold">
                                                {t(`status.${event.status}`)}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {dateTime(event.created_at)},{' '}
                                                {t('booking.by', {
                                                    name: event.actor_name,
                                                })}
                                            </p>
                                            {event.note && (
                                                <p className="[overflow-wrap:anywhere]">
                                                    {event.note ===
                                                    'first_report'
                                                        ? t(
                                                              'booking.firstReport',
                                                          )
                                                        : event.note}
                                                </p>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                    </Panel>
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
                    {next.length > 0 && (
                        <Panel title={t('booking.status')}>
                            <div className="flex flex-wrap gap-2">
                                {next.map((to) => {
                                    const negative =
                                        to === 'declined' || to === 'cancelled';
                                    return (
                                        <ActionDialog
                                            key={to}
                                            label={t(`booking.do.${to}`)}
                                            title={t(`booking.ask.${to}`)}
                                            text={t('booking.askText')}
                                            action={status(b.id)}
                                            data={{ status: to }}
                                            note={{
                                                label: `${t('booking.note')} (${t('form.optional').toLowerCase()})`,
                                            }}
                                            variant={
                                                negative
                                                    ? 'destructive'
                                                    : role === 'admin'
                                                      ? 'outline'
                                                      : 'default'
                                            }
                                        />
                                    );
                                })}
                            </div>
                        </Panel>
                    )}
                    <Payment booking={b} />
                </div>
            </div>
        </Page>
    );
}
