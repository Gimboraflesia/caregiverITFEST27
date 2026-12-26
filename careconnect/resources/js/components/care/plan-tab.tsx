import { router, useForm } from '@inertiajs/react';
import { ClipboardList, Plus, Printer, X } from 'lucide-react';
import { useState } from 'react';
import type { CareProps } from '@/components/care/care-types';
import { TextField } from '@/components/care/form';
import { Badge, Empty, Notice, Panel } from '@/components/care/ui';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';
import { acknowledge, update } from '@/routes/bookings/plan';

function PlanForm({
    booking,
    plan,
    onDone,
}: Pick<CareProps, 'booking' | 'plan'> & { onDone: () => void }) {
    const { t } = useI18n();
    const form = useForm({
        recipient_name: plan?.recipient_name ?? booking.recipient_name,
        recipient_age: plan?.recipient_age?.toString() ?? '',
        goals: plan?.goals ?? [''],
        note: '',
    });
    const { data, setData } = form;
    const errors = form.errors as Record<string, string | undefined>;

    return (
        <Panel title={t(plan ? 'plan.edit' : 'plan.create')}>
            <form
                className="grid grid-cols-[minmax(0,1fr)] gap-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.submit(update(booking.id), {
                        preserveScroll: true,
                        onSuccess: onDone,
                    });
                }}
            >
                <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-[minmax(0,1fr)_8rem]">
                    <TextField
                        name="recipient_name"
                        label={t('assess.name')}
                        value={data.recipient_name}
                        onChange={(e) =>
                            setData('recipient_name', e.target.value)
                        }
                        maxLength={120}
                        required
                        error={errors.recipient_name}
                    />
                    <TextField
                        name="recipient_age"
                        type="number"
                        min={0}
                        max={110}
                        label={t('assess.age')}
                        value={data.recipient_age}
                        onChange={(e) =>
                            setData('recipient_age', e.target.value)
                        }
                        error={errors.recipient_age}
                    />
                </div>
                <fieldset className="grid gap-2">
                    <legend className="mb-2 text-sm font-medium">
                        {t('plan.goals')}
                    </legend>
                    {data.goals.map((goal, i) => (
                        <div key={i} className="grid gap-1">
                            <div className="flex gap-2">
                                <Input
                                    aria-label={t('plan.goal', {
                                        number: i + 1,
                                    })}
                                    className="h-11 rounded-xl bg-background"
                                    value={goal}
                                    maxLength={300}
                                    required
                                    aria-invalid={Boolean(errors[`goals.${i}`])}
                                    onChange={(e) =>
                                        setData(
                                            'goals',
                                            data.goals.map((g, j) =>
                                                j === i ? e.target.value : g,
                                            ),
                                        )
                                    }
                                />
                                {data.goals.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="size-11"
                                        aria-label={t('form.remove', {
                                            item: t('plan.goal', {
                                                number: i + 1,
                                            }),
                                        })}
                                        onClick={() =>
                                            setData(
                                                'goals',
                                                data.goals.filter(
                                                    (_, j) => j !== i,
                                                ),
                                            )
                                        }
                                    >
                                        <X aria-hidden />
                                    </Button>
                                )}
                            </div>
                            <InputError
                                role="alert"
                                message={errors[`goals.${i}`]}
                            />
                        </div>
                    ))}
                    <InputError role="alert" message={errors.goals} />
                    {data.goals.length < 20 && (
                        <Button
                            type="button"
                            variant="outline"
                            className="justify-self-start"
                            onClick={() =>
                                setData('goals', [...data.goals, ''])
                            }
                        >
                            <Plus aria-hidden />
                            {t('plan.addGoal')}
                        </Button>
                    )}
                </fieldset>
                {plan && (
                    <TextField
                        name="note"
                        label={t('plan.note')}
                        hint={t('plan.noteHint')}
                        value={data.note}
                        onChange={(e) => setData('note', e.target.value)}
                        maxLength={500}
                        error={errors.note}
                    />
                )}
                <div className="flex flex-wrap gap-2">
                    <Button type="submit" disabled={form.processing}>
                        {form.processing && <Spinner />}
                        {t('plan.save')}
                    </Button>
                    <Button type="button" variant="ghost" onClick={onDone}>
                        {t('form.cancel')}
                    </Button>
                </div>
            </form>
        </Panel>
    );
}

export function PlanTab({ booking, plan, related, can }: CareProps) {
    const { t, dateTime } = useI18n();
    const [editing, setEditing] = useState(false);
    const versions = related.find((r) => r.id === booking.id)?.versions ?? [];

    if (editing)
        return (
            <PlanForm
                booking={booking}
                plan={plan}
                onDone={() => setEditing(false)}
            />
        );
    if (!plan)
        return (
            <Empty
                icon={ClipboardList}
                title={t('plan.none')}
                text={t(
                    can.editPlan ? 'plan.noneFamily' : 'plan.noneCaregiver',
                )}
                action={
                    can.editPlan && (
                        <Button size="lg" onClick={() => setEditing(true)}>
                            {t('plan.create')}
                        </Button>
                    )
                }
            />
        );

    return (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <Panel
                title={t('plan.title', {
                    name: [plan.recipient_name, plan.recipient_age]
                        .filter(Boolean)
                        .join(', '),
                })}
                aside={
                    <Badge tone="brand">
                        {t('plan.version', { version: plan.version })}
                    </Badge>
                }
            >
                <h3 className="mb-3 font-semibold">{t('plan.goals')}</h3>
                <ol className="mb-6 grid gap-3">
                    {plan.goals.map((goal, i) => (
                        <li
                            key={goal + i}
                            className="flex items-center gap-4 rounded-2xl bg-secondary/60 p-4 text-lg"
                        >
                            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand font-extrabold text-primary-foreground shadow-brand">
                                {i + 1}
                            </span>
                            <span className="min-w-0 [overflow-wrap:anywhere]">
                                {goal}
                            </span>
                        </li>
                    ))}
                </ol>
                {plan.acknowledged_at ? (
                    <Notice tone="good">
                        {t('plan.acknowledged', {
                            name: plan.acknowledged_by ?? '',
                            date: dateTime(plan.acknowledged_at),
                        })}
                    </Notice>
                ) : (
                    <Notice
                        tone="warn"
                        action={
                            can.acknowledgePlan && (
                                <Button
                                    onClick={() =>
                                        router.visit(acknowledge(booking.id), {
                                            data: { version: plan.version },
                                            preserveScroll: true,
                                        })
                                    }
                                >
                                    {t('plan.acknowledge')}
                                </Button>
                            )
                        }
                    >
                        {t(
                            can.acknowledgePlan
                                ? 'plan.pleaseRead'
                                : 'plan.unread',
                        )}
                    </Notice>
                )}
                <div className="mt-5 flex flex-wrap gap-2 print:hidden">
                    {can.editPlan && (
                        <Button onClick={() => setEditing(true)}>
                            {t('plan.edit')}
                        </Button>
                    )}
                    <Button variant="outline" onClick={() => window.print()}>
                        <Printer aria-hidden />
                        {t('plan.print')}
                    </Button>
                </div>
            </Panel>
            <Panel title={t('plan.changes')}>
                <ol className="grid gap-4">
                    {[...versions]
                        .sort((a, b) => b.version - a.version)
                        .map((v) => (
                            <li
                                key={v.id}
                                className="relative grid gap-0.5 pl-6 before:absolute before:top-1.5 before:left-0 before:size-3 before:rounded-full before:bg-border first:before:bg-primary"
                            >
                                <p className="font-semibold">
                                    {t('plan.version', { version: v.version })}
                                </p>
                                {v.note && <p>{v.note}</p>}
                                <p className="text-sm text-muted-foreground">
                                    {v.author_name}, {dateTime(v.created_at)}
                                </p>
                            </li>
                        ))}
                </ol>
            </Panel>
        </div>
    );
}
