import { useForm, usePage } from '@inertiajs/react';
import { Bloom } from '@/components/care/bloom';
import { CategoryIcon } from '@/components/care/category-icon';
import {
    AreaField,
    Choices,
    RangeField,
    SelectField,
    TextField,
} from '@/components/care/form';
import { Page } from '@/components/care/ui';
import { SHIFT_SKY, ShiftIcon } from '@/components/care/shift';
import { ReviewRow, Wizard, type Step } from '@/components/care/wizard';
import { Checkbox } from '@/components/ui/checkbox';
import { useChecks } from '@/hooks/use-checks';
import { useReference } from '@/hooks/use-reference';
import { useI18n, type TextKey } from '@/i18n';
import { addDays, todayInJakarta } from '@/lib/booking';
import {
    SHIFTS,
    WEEKDAYS,
    type Assessment,
    type Shift,
    type Weekday,
} from '@/lib/types';
import { update } from '@/routes/assessment';

const RELATIONS = [
    'parent',
    'grandparent',
    'spouse',
    'child',
    'sibling',
    'self',
    'other',
] as const;
const HOURS = [2, 3, 4, 5, 6, 8, 10, 12];
const BUDGET = { min: 50_000, max: 200_000, step: 5_000 };

export default function AssessmentPage({
    assessment: saved,
}: {
    assessment: Assessment | null;
}) {
    const { t, money, list, date } = useI18n();
    const { activeCategories, areas, categoryName, needName, areaName, needs } =
        useReference();
    const check = useChecks();
    const page = usePage();
    const tomorrow = addDays(todayInJakarta(), 1);
    const wanted = new URLSearchParams(page.url.split('?')[1]).get('category');
    const chosen = activeCategories.find(
        (c) => c.id === (wanted ?? saved?.category_id),
    );
    const { data, setData, errors, processing, submit, clearErrors, setError } =
        useForm({
            category_id: chosen?.id ?? '',
            recipient_name: saved?.recipient_name ?? '',
            recipient_age: saved?.recipient_age?.toString() ?? '',
            relation: saved?.relation ?? 'parent',
            needs: saved?.needs ?? ([] as string[]),
            recovery_other: saved?.recovery_other ?? '',
            days:
                saved?.days ??
                (['mon', 'tue', 'wed', 'thu', 'fri'] as Weekday[]),
            shifts: saved?.shifts ?? (['morning'] as Shift[]),
            hours: saved?.hours ?? 4,
            // Tanggal lama yang sudah lewat tidak dipakai lagi.
            start_date:
                saved?.start_date && saved.start_date >= tomorrow
                    ? saved.start_date
                    : '',
            area_id: saved?.area_id ?? page.props.auth.user?.area_id ?? '',
            budget_max: saved?.budget_max ?? 100000,
            notes: saved?.notes ?? '',
        });

    const typical =
        activeCategories.find((c) => c.id === data.category_id)?.needs ?? [];
    const needOptions = [...needs]
        .sort(
            (a, b) =>
                Number(typical.includes(b.id)) - Number(typical.includes(a.id)),
        )
        .map((n) => ({ value: n.id, label: needName(n.id) }));
    const relation = t(`relation.${data.relation}` as TextKey);
    const weekly =
        data.budget_max > 0 &&
        t('assess.weekly', {
            cost: money(data.budget_max * data.hours * data.days.length),
        });

    const steps: Step[] = [
        {
            title: t('assess.step.who'),
            fields: [
                'category_id',
                'recipient_name',
                'recipient_age',
                'relation',
            ],
            check: () => ({
                category_id: check.picked(
                    data.category_id ? [data.category_id] : [],
                ),
                recipient_name: check.filled(data.recipient_name),
                recipient_age: data.recipient_age
                    ? check.between(data.recipient_age, 0, 110)
                    : undefined,
            }),
            content: (
                <>
                    <Choices
                        name="category_id"
                        label={t('assess.category')}
                        multiple={false}
                        layout="tiles"
                        options={activeCategories.map((c) => ({
                            value: c.id,
                            label: categoryName(c.id),
                            icon: (
                                <CategoryIcon
                                    icon={c.icon}
                                    className="size-7"
                                />
                            ),
                        }))}
                        value={[data.category_id]}
                        onChange={([id]) => setData('category_id', id ?? '')}
                        error={errors.category_id}
                    />
                    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.5fr)]">
                        <TextField
                            name="recipient_name"
                            label={t('assess.name')}
                            value={data.recipient_name}
                            onChange={(e) =>
                                setData('recipient_name', e.target.value)
                            }
                            maxLength={120}
                            autoComplete="off"
                            error={errors.recipient_name}
                        />
                        <TextField
                            name="recipient_age"
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={110}
                            label={`${t('assess.age')} (${t('form.optional').toLowerCase()})`}
                            value={data.recipient_age}
                            onChange={(e) =>
                                setData('recipient_age', e.target.value)
                            }
                            error={errors.recipient_age}
                        />
                        <SelectField
                            name="relation"
                            label={t('assess.relation')}
                            value={data.relation}
                            onChange={(e) =>
                                setData('relation', e.target.value)
                            }
                            options={RELATIONS.map((r) => ({
                                value: r,
                                label: t(`relation.${r}`),
                            }))}
                            error={errors.relation}
                        />
                    </div>
                </>
            ),
        },
        {
            title: t('assess.step.needs'),
            fields: ['needs', 'recovery_other'],
            check: () => ({
                needs: check.picked(data.needs),
                recovery_other: data.needs.includes('other')
                    ? check.filled(data.recovery_other)
                    : undefined,
            }),
            content: (
                <>
                    <Choices
                        name="needs"
                        label={t('assess.needs')}
                        hint={t('assess.needsHint')}
                        options={needOptions}
                        value={data.needs}
                        onChange={(value) => setData('needs', value)}
                        error={errors.needs}
                    />
                    {data.needs.includes('other') && (
                        <TextField
                            name="recovery_other"
                            label={t('assess.other')}
                            value={data.recovery_other}
                            onChange={(e) =>
                                setData('recovery_other', e.target.value)
                            }
                            maxLength={255}
                            error={errors.recovery_other}
                        />
                    )}
                </>
            ),
        },
        {
            title: t('assess.step.schedule'),
            fields: ['days', 'shifts', 'hours', 'start_date'],
            check: () => ({
                days: check.picked(data.days),
                shifts: check.picked(data.shifts),
            }),
            content: (
                <>
                    <Choices
                        name="days"
                        label={t('assess.days')}
                        layout="week"
                        options={WEEKDAYS.map((d) => ({
                            value: d,
                            label: t(`day.${d}`),
                        }))}
                        value={data.days}
                        onChange={(value) => setData('days', value)}
                        error={errors.days}
                    />
                    <Choices
                        name="shifts"
                        label={t('assess.shifts')}
                        layout="row"
                        options={SHIFTS.map((s) => ({
                            value: s,
                            label: t(`shift.${s}`),
                            icon: <ShiftIcon shift={s} className="size-7" />,
                            checkedClass: SHIFT_SKY[s],
                        }))}
                        value={data.shifts}
                        onChange={(value) => setData('shifts', value)}
                        error={errors.shifts}
                    />
                    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
                        <SelectField
                            name="hours"
                            label={t('assess.hours')}
                            value={data.hours}
                            onChange={(e) =>
                                setData('hours', Number(e.target.value))
                            }
                            options={HOURS.map((h) => ({
                                value: String(h),
                                label: t('unit.hours', { count: h }),
                            }))}
                            error={errors.hours}
                        />
                        <TextField
                            name="start_date"
                            type="date"
                            min={tomorrow}
                            label={`${t('assess.start')} (${t('form.optional').toLowerCase()})`}
                            value={data.start_date}
                            onChange={(e) =>
                                setData('start_date', e.target.value)
                            }
                            error={errors.start_date}
                        />
                    </div>
                </>
            ),
        },
        {
            title: t('assess.step.budget'),
            fields: ['area_id', 'budget_max', 'notes'],
            content: (
                <>
                    <SelectField
                        name="area_id"
                        label={t('field.area')}
                        empty={t('form.any')}
                        value={data.area_id}
                        onChange={(e) => setData('area_id', e.target.value)}
                        options={areas.map((a) => ({
                            value: a.id,
                            label: a.name,
                        }))}
                        error={errors.area_id}
                    />
                    <div className="grid gap-3">
                        <RangeField
                            name="budget_max"
                            label={t('assess.budget')}
                            hint={weekly || undefined}
                            {...BUDGET}
                            value={data.budget_max || BUDGET.max}
                            display={
                                data.budget_max
                                    ? money(data.budget_max)
                                    : t('assess.noLimit')
                            }
                            onChange={(e) =>
                                setData('budget_max', Number(e.target.value))
                            }
                            error={errors.budget_max}
                        />
                        <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
                            <Checkbox
                                checked={data.budget_max === 0}
                                onCheckedChange={(on) =>
                                    setData(
                                        'budget_max',
                                        on === true ? 0 : 100_000,
                                    )
                                }
                            />
                            {t('assess.noLimit')}
                        </label>
                    </div>
                    <AreaField
                        name="notes"
                        label={`${t('assess.notes')} (${t('form.optional').toLowerCase()})`}
                        hint={t('assess.notesHint')}
                        value={data.notes}
                        onChange={(e) => setData('notes', e.target.value)}
                        maxLength={2000}
                        error={errors.notes}
                    />
                </>
            ),
        },
        {
            title: t('assess.step.review'),
            fields: [],
            content: (
                <div className="grid gap-3">
                    <ReviewRow label={t('assess.step.who')}>
                        {[data.recipient_name, data.recipient_age, relation]
                            .filter(Boolean)
                            .join(', ')}
                    </ReviewRow>
                    <ReviewRow label={t('factor.category')}>
                        {categoryName(data.category_id)}
                    </ReviewRow>
                    <ReviewRow label={t('assess.step.needs')}>
                        {list(
                            data.needs.map((id) =>
                                id === 'other'
                                    ? data.recovery_other
                                    : needName(id),
                            ),
                        )}
                    </ReviewRow>
                    <ReviewRow label={t('assess.step.schedule')}>
                        {list(data.days.map((d) => t(`day.${d}`)))}
                        <br />
                        {list(data.shifts.map((s) => t(`shift.${s}`)))},{' '}
                        {t('unit.hours', { count: data.hours })}
                    </ReviewRow>
                    {data.start_date && (
                        <ReviewRow label={t('assess.start')}>
                            {date(data.start_date)}
                        </ReviewRow>
                    )}
                    <ReviewRow label={t('factor.location')}>
                        {areaName(data.area_id) || t('form.any')}
                    </ReviewRow>
                    <ReviewRow label={t('assess.budget')}>
                        {data.budget_max
                            ? money(data.budget_max)
                            : t('assess.noLimit')}
                    </ReviewRow>
                    {data.notes && (
                        <ReviewRow label={t('book.notes')}>
                            {data.notes}
                        </ReviewRow>
                    )}
                </div>
            ),
        },
    ];

    /** Satu kelopak tumbuh untuk tiap faktor yang sudah dijawab. */
    const grown = (step: number) => ({
        category: data.category_id ? 1 : 0,
        needs: step >= 1 ? Math.min(1, data.needs.length / 3) : 0,
        schedule:
            step >= 2 && data.shifts.length
                ? Math.min(1, 0.4 + data.days.length * 0.12)
                : 0,
        location: step >= 3 ? (data.area_id ? 1 : 0.6) : 0,
        budget: step >= 3 ? 1 : 0,
    });
    const aside = (step: number) => (
        <div className="flex items-center gap-4 lg:grid lg:justify-items-center lg:gap-5 lg:text-center">
            <Bloom values={grown(step)} className="size-24 lg:size-64" />
            <div className="grid min-w-0 gap-1">
                <p className="font-bold [overflow-wrap:anywhere] lg:text-xl">
                    {[data.recipient_name, data.recipient_age]
                        .filter(Boolean)
                        .join(', ') || t('assess.bloomTitle')}
                </p>
                <p className="text-sm text-pretty text-muted-foreground">
                    {t('assess.bloom')}
                </p>
            </div>
        </div>
    );

    return (
        <Page title={t('menu.assessment')} description={t('assess.text')}>
            <Wizard
                aside={aside}
                steps={steps}
                submitLabel={t('assess.submit')}
                processing={processing}
                setErrors={(next) => {
                    clearErrors();
                    setError(next as never);
                }}
                onSubmit={(onError) => submit(update(), { onError })}
            />
        </Page>
    );
}
