import { Link, useForm, usePage } from '@inertiajs/react';
import {
    Lock,
    MessagesSquare,
    NotebookPen,
    Star,
    TriangleAlert,
} from 'lucide-react';
import { useState } from 'react';
import { ActionDialog } from '@/components/care/action-dialog';
import { FinishCare } from '@/components/care/finish-care';
import { Choices } from '@/components/care/form';
import { Journey } from '@/components/care/journey';
import { StatusBadge, statusIcon } from '@/components/care/status';
import { Badge, Facts, Notice, Page, Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { addDays, awaitsPayment, nextStatuses } from '@/lib/booking';
import { visitTime } from '@/lib/schedule';
import type { BookingDetail } from '@/lib/types';
import { feedback, safety } from '@/routes';
import { care, chat, index, status } from '@/routes/bookings';
import { cash, store as pay } from '@/routes/bookings/payment';

const METHODS = ['transfer', 'ewallet', 'cash'] as const;

/** Selama belum lunas, panel ini menjadi tahap tersendiri dengan penjelasan untuk tiap peran. */
function Payment({ booking: b }: { booking: BookingDetail }) {
    const { t, money, dateTime } = useI18n();
    const role = usePage().props.auth.user!.role;
    const { payment: p, can } = b;
    const waiting = awaitsPayment(b);
    const form = useForm({ method: 'transfer' as (typeof METHODS)[number] });
    const [changing, setChanging] = useState(false);
    // Tunai butuh pendamping yang bisa mengonfirmasi, dan tidak ditawarkan lagi saat mengganti cara bayar.
    const methods = METHODS.filter(
        (m) =>
            m !== 'cash' || (p.status === 'unpaid' && b.caregiver.has_account),
    );
    const showForm = can.pay && (p.status === 'unpaid' || changing);
    const tone =
        p.status === 'paid'
            ? 'good'
            : p.status === 'cash_due'
              ? 'warn'
              : 'neutral';

    return (
        <div className="drop-shadow-[0_12px_18px_rgb(122_62_20/0.16)]">
            <Panel
                id="payment"
                title={t(waiting ? 'pay.stage' : 'pay.title')}
                aside={<Badge tone={tone}>{t(`pay.status.${p.status}`)}</Badge>}
                className="rounded-b-none pb-8 shadow-none receipt-edge md:pb-9"
            >
                {waiting && (
                    <p className="mb-5 max-w-prose">
                        {t(
                            `pay.next.${role}.${p.status as 'unpaid' | 'cash_due'}`,
                            {
                                name: b.caregiver.display_name,
                            },
                        )}
                    </p>
                )}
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
                {p.status === 'cash_due' && can.pay && !changing && (
                    <Button
                        variant="outline"
                        className="mt-4"
                        onClick={() => {
                            form.setData('method', 'transfer');
                            setChanging(true);
                        }}
                    >
                        {t('pay.change')}
                    </Button>
                )}
                {showForm && (
                    <form
                        className="grid gap-4 not-first:mt-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.submit(pay(b.id), {
                                preserveScroll: true,
                                onSuccess: () => setChanging(false),
                            });
                        }}
                    >
                        <Choices
                            name="method"
                            label={t('pay.method')}
                            multiple={false}
                            options={methods.map((m) => ({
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
                            className="sm:justify-self-start"
                        >
                            {form.processing && <Spinner />}
                            {t(
                                form.data.method === 'cash'
                                    ? 'pay.submitCash'
                                    : 'pay.submit',
                            )}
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
                    {t('pay.noDetails')}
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
    const { areaName, categoryName, needName } = useReference();
    const role = usePage().props.auth.user!.role;
    const isFamily = role === 'seeker';
    const paid = b.payment.status === 'paid';
    const next = nextStatuses(role, b.status, paid);
    const waiting = awaitsPayment(b);
    const unfinished =
        b.visits && b.visits.past.length + b.visits.ahead.length > 0
            ? b.visits
            : null;

    return (
        <Page
            title={t('booking.title', { name: b.recipient_name })}
            description={
                <span className="flex flex-wrap items-center gap-3">
                    <StatusBadge booking={b} /> {b.code}
                </span>
            }
            back={{ href: index(), label: t('bookings.back') }}
        >
            {b.status === 'pending' && isFamily && (
                <Notice>
                    {t('booking.waiting')}
                    {!b.caregiver.has_account && ` ${t('booking.noAccount')}`}
                </Notice>
            )}
            <Journey booking={b} />
            {waiting && <Payment booking={b} />}
            <div className="button-row">
                {waiting && role !== 'admin' && (
                    <div className="grid gap-1.5">
                        <Button
                            type="button"
                            aria-disabled
                            aria-describedby="chat-locked"
                            className="cursor-not-allowed opacity-50"
                        >
                            <Lock aria-hidden />
                            {t('booking.chat')}
                        </Button>
                        <p
                            id="chat-locked"
                            className="text-sm text-muted-foreground"
                        >
                            {t('booking.chatLocked')}
                        </p>
                    </div>
                )}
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
                {b.can.previewCare && (
                    <Button asChild variant="outline">
                        <Link href={care(b.id)}>
                            <NotebookPen aria-hidden />
                            {t('care.previous')}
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
                                    t('booking.age'),
                                    b.recipient_age !== null &&
                                        t('unit.years', {
                                            count: b.recipient_age,
                                        }),
                                ],
                                [
                                    t('factor.needs'),
                                    b.needs &&
                                        list(
                                            b.needs.map((id) =>
                                                id === 'other'
                                                    ? (b.recovery_other ?? '')
                                                    : needName(id),
                                            ),
                                        ),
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
                                        {t('booking.time', visitTime(b))}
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
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6 max-lg:-order-1">
                    {next.length > 0 && (
                        <Panel title={t('booking.status')}>
                            {unfinished ? (
                                <FinishCare id={b.id} visits={unfinished} />
                            ) : (
                                <div className="button-row">
                                    {next.map((to) => {
                                        const negative =
                                            to === 'declined' ||
                                            to === 'cancelled';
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
                            )}
                        </Panel>
                    )}
                    {!waiting && <Payment booking={b} />}
                </div>
            </div>
        </Page>
    );
}
