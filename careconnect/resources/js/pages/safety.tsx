import { router, useForm, usePage } from '@inertiajs/react';
import { Phone } from 'lucide-react';
import { AreaField, Choices, SelectField } from '@/components/care/form';
import { Badge, Page, Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n, type TextKey } from '@/i18n';
import { CHECK_KINDS } from '@/lib/types';
import { store } from '@/routes/bookings/complaints';
import { update } from '@/routes/safety';

const ITEMS = [0, 1, 2, 3, 4, 5, 6];
const NUMBERS = ['112', '119', '110', '113'] as const;
export const PROBLEMS = [
    'punctuality',
    'communication',
    'care',
    'safety',
    'conduct',
    'billing',
    'other',
] as const;

type Props = {
    done: number[];
    bookings: { id: number; code: string; other: string }[];
    complaints: {
        id: number;
        category: string;
        body: string;
        status: 'open' | 'review' | 'resolved';
        resolution: string;
        created_at: string;
    }[];
};

function ProblemForm({ bookings }: Pick<Props, 'bookings'>) {
    const { t } = useI18n();
    const wanted = new URLSearchParams(usePage().url.split('?')[1]).get(
        'booking',
    );
    const form = useForm({
        booking: String(
            bookings.find((b) => String(b.id) === wanted)?.id ??
                bookings[0]?.id,
        ),
        category: 'communication',
        severity: 'medium' as 'low' | 'medium' | 'high',
        body: '',
    });
    const { data, setData, errors } = form;

    return (
        <form
            className="grid grid-cols-[minmax(0,1fr)] gap-5"
            onSubmit={(e) => {
                e.preventDefault();
                form.submit(store(Number(data.booking)), {
                    preserveScroll: true,
                    onSuccess: () => form.reset('body'),
                });
            }}
        >
            <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
                <SelectField
                    name="booking"
                    label={t('problem.booking')}
                    value={data.booking}
                    onChange={(e) => setData('booking', e.target.value)}
                    options={bookings.map((b) => ({
                        value: String(b.id),
                        label: `${b.other}, ${b.code}`,
                    }))}
                />
                <SelectField
                    name="category"
                    label={t('problem.category')}
                    value={data.category}
                    onChange={(e) => setData('category', e.target.value)}
                    options={PROBLEMS.map((p) => ({
                        value: p,
                        label: t(`problem.${p}`),
                    }))}
                    error={errors.category}
                />
            </div>
            <Choices
                name="severity"
                label={t('problem.severity')}
                multiple={false}
                options={(['low', 'medium', 'high'] as const).map((s) => ({
                    value: s,
                    label: t(`severity.${s}`),
                }))}
                value={[data.severity]}
                onChange={([value = 'medium']) => setData('severity', value)}
                error={errors.severity}
            />
            <AreaField
                name="body"
                label={t('problem.body')}
                hint={t('problem.bodyHint')}
                minLength={15}
                maxLength={2000}
                required
                value={data.body}
                onChange={(e) => setData('body', e.target.value)}
                error={errors.body}
            />
            <Button
                type="submit"
                className="sm:justify-self-start"
                disabled={form.processing}
            >
                {form.processing && <Spinner />}
                {t('problem.send')}
            </Button>
        </form>
    );
}

export default function Safety({ done, bookings, complaints }: Props) {
    const { t, date } = useI18n();

    return (
        <Page title={t('menu.safety')} description={t('safety.text')}>
            <Panel title={t('safety.emergency')}>
                <p className="mb-4 max-w-prose text-muted-foreground">
                    {t('safety.emergencyText')}
                </p>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {NUMBERS.map((n) => (
                        <a
                            key={n}
                            href={`tel:${n}`}
                            className="flex items-center gap-3 rounded-xl border bg-background p-3 transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none sm:p-4"
                        >
                            <Phone
                                className="size-5 shrink-0 text-primary"
                                aria-hidden
                            />
                            <span className="grid min-w-0">
                                <strong className="text-xl tabular-nums">
                                    {n}
                                </strong>
                                <span className="text-sm text-muted-foreground">
                                    {t(`safety.${n}`)}
                                </span>
                            </span>
                        </a>
                    ))}
                </div>
            </Panel>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
                <Panel
                    title={t('safety.checklist')}
                    aside={
                        <Badge
                            tone={
                                done.length === ITEMS.length ? 'good' : 'brand'
                            }
                        >
                            {t('safety.progress', {
                                done: done.length,
                                total: ITEMS.length,
                            })}
                        </Badge>
                    }
                >
                    <ul className="grid gap-1">
                        {ITEMS.map((item) => (
                            <li key={item}>
                                <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 hover:bg-muted has-focus-visible:ring-[3px] has-focus-visible:ring-ring">
                                    <input
                                        type="checkbox"
                                        className="mt-0.5 size-5 shrink-0 accent-primary outline-none"
                                        checked={done.includes(item)}
                                        onChange={(e) =>
                                            router.visit(update(), {
                                                data: {
                                                    item,
                                                    done: e.target.checked,
                                                },
                                                preserveScroll: true,
                                                preserveState: true,
                                            })
                                        }
                                    />
                                    {t(`safety.item${item}` as TextKey)}
                                </label>
                            </li>
                        ))}
                    </ul>
                </Panel>
                <Panel title={t('safety.checks')}>
                    <p className="mb-4 text-muted-foreground">
                        {t('safety.checksText')}
                    </p>
                    <dl className="grid gap-4">
                        {CHECK_KINDS.map((kind) => (
                            <div key={kind}>
                                <dt className="font-semibold">
                                    {t(`check.${kind}`)}
                                </dt>
                                <dd className="text-muted-foreground">
                                    {t(`checkText.${kind}`)}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </Panel>
            </div>
            {bookings.length > 0 && (
                <Panel title={t('booking.problem')}>
                    <ProblemForm bookings={bookings} />
                </Panel>
            )}
            {complaints.length > 0 && (
                <Panel title={t('problem.mine')}>
                    <ul className="grid gap-4">
                        {complaints.map((c) => (
                            <li
                                key={c.id}
                                className="grid gap-1 border-b pb-4 last:border-0 last:pb-0"
                            >
                                <div className="flex flex-wrap items-center gap-2">
                                    <strong>
                                        {t(`problem.${c.category}` as TextKey)}
                                    </strong>
                                    <Badge
                                        tone={
                                            c.status === 'resolved'
                                                ? 'good'
                                                : 'warn'
                                        }
                                    >
                                        {t(`problem.status.${c.status}`)}
                                    </Badge>
                                    <time className="text-sm text-muted-foreground">
                                        {date(c.created_at)}
                                    </time>
                                </div>
                                <p className="[overflow-wrap:anywhere]">
                                    {c.body}
                                </p>
                                {c.resolution && (
                                    <p className="text-sm text-muted-foreground">
                                        {t('problem.answer', {
                                            text: c.resolution,
                                        })}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                </Panel>
            )}
        </Page>
    );
}
