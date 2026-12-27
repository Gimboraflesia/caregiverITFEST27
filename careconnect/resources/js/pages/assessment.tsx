import { useForm, usePage } from '@inertiajs/react';
import { UserPlus, UserRoundCheck, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Bloom } from '@/components/care/bloom';
import { CategoryIcon } from '@/components/care/category-icon';
import {
    AreaField,
    Choices,
    RangeField,
    SelectField,
    TextField,
} from '@/components/care/form';
import { Notice, Page } from '@/components/care/ui';
import { SHIFT_SKY, ShiftIcon } from '@/components/care/shift';
import { NeedChoices } from '@/components/care/need-choices';
import { ReviewRow, Wizard, type Step } from '@/components/care/wizard';
import { Checkbox } from '@/components/ui/checkbox';
import { useChecks } from '@/hooks/use-checks';
import { useReference } from '@/hooks/use-reference';
import { useI18n, type TextKey } from '@/i18n';
import { addDays, todayInJakarta } from '@/lib/booking';
import {
    HOURS,
    SHIFT_START,
    shiftOf,
    shiftRange,
    startTimes,
    visitTime,
    WEEKS,
} from '@/lib/schedule';
import { SHIFTS, WEEKDAYS, type Assessment, type Weekday } from '@/lib/types';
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
const BUDGET = { min: 50_000, max: 200_000, step: 5_000 };

/** Langkah jadwal, dibuka langsung dari tombol ubah jadwal di form pesan. */
const SCHEDULE = 2;
/** Langkah area dan alamat, dibuka dari tombol ubah lokasi. */
const LOCATION = 3;

type Wanted = { id: number; display_name: string };

export default function AssessmentPage({
    assessment: saved,
    caregiver,
}: {
    assessment: Assessment | null;
    /** Pendamping yang tadi mau dipesan. */
    caregiver: Wanted | null;
}) {
    const { t } = useI18n();
    const { url } = usePage();
    const editStep = url.includes('step=schedule')
        ? SCHEDULE
        : url.includes('step=location')
          ? LOCATION
          : null;
    const [who, setWho] = useState<'same' | 'new' | null>(
        !saved ? 'new' : editStep ? 'same' : null,
    );

    return (
        <Page
            title={t(who ? 'menu.assessment' : 'assess.again')}
            description={t(who ? 'assess.text' : 'assess.againText')}
        >
            {caregiver && (
                <Notice>
                    {t('assess.forBooking', { name: caregiver.display_name })}
                </Notice>
            )}
            {who === null && saved ? (
                <WhoIsItFor saved={saved} onChoose={setWho} />
            ) : (
                <AssessmentForm
                    saved={who === 'same' ? saved : null}
                    caregiver={caregiver}
                    editStep={editStep}
                />
            )}
        </Page>
    );
}

/** Pemesanan berikutnya bisa untuk orang yang sama atau orang lain. */
function WhoIsItFor({
    saved,
    onChoose,
}: {
    saved: Assessment;
    onChoose: (who: 'same' | 'new') => void;
}) {
    const { t } = useI18n();
    const { categoryName } = useReference();
    const age =
        saved.recipient_age !== null &&
        t('unit.years', { count: saved.recipient_age });
    const options: ['same' | 'new', LucideIcon, string, string, string?][] = [
        [
            'same',
            UserRoundCheck,
            t('assess.same', { name: saved.recipient_name }),
            t('assess.sameText'),
            [age, categoryName(saved.category_id)].filter(Boolean).join(', '),
        ],
        ['new', UserPlus, t('assess.new'), t('assess.newText')],
    ];

    return (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 sm:gap-6">
            {options.map(([who, Icon, title, text, detail]) => (
                <button
                    key={who}
                    type="button"
                    onClick={() => onChoose(who)}
                    className="flex card-lift items-start gap-4 rounded-3xl bg-card p-5 text-left shadow-card focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none md:p-7"
                >
                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-secondary text-primary">
                        <Icon className="size-6" aria-hidden />
                    </span>
                    <span className="grid min-w-0 gap-1 [overflow-wrap:anywhere]">
                        <span className="text-lg font-bold">{title}</span>
                        {detail && <span className="text-sm">{detail}</span>}
                        <span className="text-sm text-muted-foreground">
                            {text}
                        </span>
                    </span>
                </button>
            ))}
        </div>
    );
}

function AssessmentForm({
    saved,
    caregiver,
    editStep,
}: {
    saved: Assessment | null;
    caregiver: Wanted | null;
    editStep: number | null;
}) {
    const { t, money, list, date } = useI18n();
    const { activeCategories, areas, categoryName, needName, areaName } =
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
            start_time:
                saved?.start_time ?? SHIFT_START[saved?.shifts[0] ?? 'morning'],
            hours: saved?.hours ?? 4,
            weeks: saved?.weeks ?? 4,
            // Tanggal lama yang sudah lewat tidak dipakai lagi.
            start_date:
                saved?.start_date && saved.start_date >= tomorrow
                    ? saved.start_date
                    : '',
            area_id: saved?.area_id ?? page.props.auth.user?.area_id ?? '',
            address: saved?.address ?? '',
            budget_max: saved?.budget_max ?? 100000,
            notes: saved?.notes ?? '',
        });

    const shift = shiftOf(data.start_time);
    const scheduleIsReady =
        Boolean(saved?.start_time && saved.weeks) && data.start_date !== '';
    const weekLabel = (n: number) =>
        n === 1 ? t('unit.week') : t('unit.weeks', { count: n });
    const lastDay =
        data.start_date && date(addDays(data.start_date, data.weeks * 7 - 1));
    const typical =
        activeCategories.find((c) => c.id === data.category_id)?.needs ?? [];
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
                    <NeedChoices
                        name="needs"
                        label={t('assess.needs')}
                        hint={t('assess.needsHint')}
                        typical={typical}
                        value={data.needs}
                        onChange={(value) => {
                            setData('needs', value);
                            clearErrors('needs');
                        }}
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
            fields: ['days', 'start_time', 'hours', 'start_date', 'weeks'],
            check: () => ({
                days: check.picked(data.days),
                start_date: check.filled(
                    data.start_date >= tomorrow ? data.start_date : '',
                ),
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
                        name="shift"
                        label={t('assess.shifts')}
                        layout="row"
                        multiple={false}
                        options={SHIFTS.map((s) => ({
                            value: s,
                            label: t(`shift.${s}`),
                            detail: t('assess.shiftRange', shiftRange(s)),
                            icon: <ShiftIcon shift={s} className="size-7" />,
                            checkedClass: SHIFT_SKY[s],
                        }))}
                        value={[shift]}
                        onChange={([next = 'morning']) =>
                            setData('start_time', SHIFT_START[next])
                        }
                    />
                    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
                        <SelectField
                            name="start_time"
                            label={t('book.startTime')}
                            hint={t('assess.visitTime', visitTime(data))}
                            value={data.start_time}
                            onChange={(e) =>
                                setData('start_time', e.target.value)
                            }
                            options={startTimes(shift).map((time) => ({
                                value: time,
                                label: time,
                            }))}
                            error={errors.start_time}
                        />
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
                            label={t('book.startDate')}
                            required
                            value={data.start_date}
                            onChange={(e) =>
                                setData('start_date', e.target.value)
                            }
                            error={errors.start_date}
                        />
                        <SelectField
                            name="weeks"
                            label={t('assess.weeks')}
                            hint={
                                lastDay
                                    ? t('assess.weeksUntil', { date: lastDay })
                                    : t('assess.weeksHint')
                            }
                            value={data.weeks}
                            onChange={(e) =>
                                setData('weeks', Number(e.target.value))
                            }
                            options={WEEKS.map((n) => ({
                                value: String(n),
                                label: weekLabel(n),
                            }))}
                            error={errors.weeks}
                        />
                    </div>
                </>
            ),
        },
        {
            title: t('assess.step.budget'),
            fields: ['area_id', 'address', 'budget_max', 'notes'],
            check: () => ({ address: check.filled(data.address) }),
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
                    <TextField
                        name="address"
                        label={t('book.address')}
                        hint={t('book.addressHint')}
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        autoComplete="street-address"
                        maxLength={500}
                        required
                        error={errors.address}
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
                        {t('booking.time', visitTime(data))}
                    </ReviewRow>
                    {data.start_date && (
                        <ReviewRow label={t('assess.period')}>
                            {t('booking.range', {
                                start: date(data.start_date),
                                end: lastDay,
                            })}{' '}
                            ({weekLabel(data.weeks)})
                        </ReviewRow>
                    )}
                    <ReviewRow label={t('factor.location')}>
                        {areaName(data.area_id) || t('form.any')}
                    </ReviewRow>
                    <ReviewRow label={t('book.address')}>
                        {data.address}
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
            step >= SCHEDULE ? Math.min(1, 0.4 + data.days.length * 0.12) : 0,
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
        <Wizard
            aside={aside}
            steps={steps}
            // Data yang sudah ada tinggal diperiksa.
            start={
                !saved || wanted
                    ? 0
                    : (editStep ??
                      (!scheduleIsReady
                          ? SCHEDULE
                          : !saved.address
                            ? LOCATION
                            : steps.length - 1))
            }
            submitLabel={t(caregiver ? 'assess.submitBook' : 'assess.submit')}
            processing={processing}
            setErrors={(next) => {
                clearErrors();
                setError(next as never);
            }}
            onSubmit={(onError) =>
                submit(update({ query: { caregiver: caregiver?.id } }), {
                    onError,
                })
            }
        />
    );
}
