import { Link, useForm, usePage } from '@inertiajs/react';
import { CalendarX } from 'lucide-react';
import { useState } from 'react';
import {
    AreaField,
    Choices,
    SelectField,
    TextField,
} from '@/components/care/form';
import { Empty, Notice, Page, Panel, Photo } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { SHIFT_SKY, ShiftIcon } from '@/components/care/shift';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { addDays, estimateCost, todayInJakarta } from '@/lib/booking';
import {
    SHIFTS,
    WEEKDAYS,
    type Assessment,
    type Caregiver,
    type Shift,
    type Weekday,
} from '@/lib/types';
import { store } from '@/routes/bookings';
import { index } from '@/routes/caregivers';

const START: Record<Shift, string> = {
    morning: '07:00',
    afternoon: '13:00',
    evening: '18:00',
    night: '22:00',
};
const TIMES = Array.from(
    { length: 17 },
    (_, i) => `${String(i + 6).padStart(2, '0')}:00`,
);
const HOURS = [2, 3, 4, 5, 6, 8, 10, 12];
const WEEKS = [1, 2, 4, 8, 12];

export default function BookCaregiver({
    caregiver: c,
    assessment,
}: {
    caregiver: Caregiver;
    assessment: Assessment | null;
}) {
    const { t, money, list, date } = useI18n();
    const { activeCategories, areas, categoryName } = useReference();
    const user = usePage().props.auth.user!;
    const tomorrow = addDays(todayInJakarta(), 1);
    const [agreed, setAgreed] = useState(false);
    const services = activeCategories.filter((a) =>
        c.categories.includes(a.id),
    );
    const shift = assessment?.shifts[0] ?? 'morning';
    const form = useForm({
        recipient_name: assessment?.recipient_name ?? '',
        category_id:
            services.find((s) => s.id === assessment?.category_id)?.id ??
            services[0]?.id ??
            '',
        start_date:
            assessment?.start_date && assessment.start_date >= tomorrow
                ? assessment.start_date
                : tomorrow,
        days:
            assessment?.days ??
            WEEKDAYS.filter((d) => c.availability[d]?.length).slice(0, 5),
        shift,
        start_time: START[shift],
        hours: assessment?.hours ?? 4,
        weeks: 4,
        area_id: assessment?.area_id ?? user.area_id ?? '',
        address: '',
        seeker_phone: user.phone,
        notes: assessment?.notes ?? '',
    });
    const { data, setData, errors } = form;

    if (!c.listed)
        return (
            <Page title={t('book.title', { name: c.display_name })}>
                <Empty
                    icon={CalendarX}
                    title={t('book.closed', { name: c.display_name })}
                    text={t('book.closedText')}
                    action={
                        <Button asChild size="lg">
                            <Link href={index()}>{t('menu.caregivers')}</Link>
                        </Button>
                    }
                />
            </Page>
        );

    const missing = data.days.filter(
        (d) => !c.availability[d]?.includes(data.shift),
    );
    const visits = data.days.length * data.weeks;
    const weekLabel = (n: number) =>
        n === 1 ? t('unit.week') : t('unit.weeks', { count: n });
    const pair =
        'grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2 [&>*]:min-w-0';

    return (
        <Page
            title={t('book.title', { name: c.display_name })}
            description={t('book.text', { name: c.display_name })}
        >
            <form
                className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.submit(store(c.id));
                }}
            >
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
                    <Panel title={t('book.who')}>
                        <div className={pair}>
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
                            <SelectField
                                name="category_id"
                                label={t('factor.category')}
                                value={data.category_id}
                                onChange={(e) =>
                                    setData('category_id', e.target.value)
                                }
                                options={services.map((s) => ({
                                    value: s.id,
                                    label: categoryName(s.id),
                                }))}
                                error={errors.category_id}
                            />
                        </div>
                    </Panel>
                    <Panel title={t('book.when')}>
                        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
                            <Choices<Weekday>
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
                            <Choices<Shift>
                                name="shift"
                                label={t('book.shift')}
                                layout="row"
                                multiple={false}
                                options={SHIFTS.map((s) => ({
                                    value: s,
                                    label: t(`shift.${s}`),
                                    icon: (
                                        <ShiftIcon
                                            shift={s}
                                            className="size-7"
                                        />
                                    ),
                                    checkedClass: SHIFT_SKY[s],
                                }))}
                                value={[data.shift]}
                                onChange={([next = 'morning']) =>
                                    setData({
                                        ...data,
                                        shift: next,
                                        start_time: START[next],
                                    })
                                }
                                error={errors.shift}
                            />
                            {missing.length > 0 && (
                                <Notice tone="warn">
                                    {t('book.unavailable', {
                                        name: c.display_name,
                                        days: list(
                                            missing.map((d) => t(`day.${d}`)),
                                        ),
                                    })}
                                </Notice>
                            )}
                            <div className={pair}>
                                <TextField
                                    name="start_date"
                                    type="date"
                                    min={tomorrow}
                                    required
                                    label={t('book.startDate')}
                                    value={data.start_date}
                                    onChange={(e) =>
                                        setData('start_date', e.target.value)
                                    }
                                    error={errors.start_date}
                                />
                                <SelectField
                                    name="start_time"
                                    label={t('book.startTime')}
                                    value={data.start_time}
                                    onChange={(e) =>
                                        setData('start_time', e.target.value)
                                    }
                                    options={TIMES.map((time) => ({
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
                                <SelectField
                                    name="weeks"
                                    label={t('book.weeks')}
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
                        </div>
                    </Panel>
                    <Panel title={t('book.where')}>
                        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
                            <div className={pair}>
                                <SelectField
                                    name="area_id"
                                    label={t('factor.location')}
                                    empty={t('field.choose')}
                                    value={data.area_id}
                                    onChange={(e) =>
                                        setData('area_id', e.target.value)
                                    }
                                    options={areas.map((a) => ({
                                        value: a.id,
                                        label: a.name,
                                    }))}
                                    error={errors.area_id}
                                />
                                <TextField
                                    name="seeker_phone"
                                    type="tel"
                                    label={t('book.phone')}
                                    value={data.seeker_phone}
                                    onChange={(e) =>
                                        setData('seeker_phone', e.target.value)
                                    }
                                    autoComplete="tel"
                                    required
                                    error={errors.seeker_phone}
                                />
                            </div>
                            <TextField
                                name="address"
                                label={t('book.address')}
                                hint={t('book.addressHint')}
                                value={data.address}
                                onChange={(e) =>
                                    setData('address', e.target.value)
                                }
                                autoComplete="street-address"
                                maxLength={500}
                                required
                                error={errors.address}
                            />
                            <AreaField
                                name="notes"
                                label={`${t('book.notes')} (${t('form.optional').toLowerCase()})`}
                                hint={t('assess.notesHint')}
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                                maxLength={2000}
                                error={errors.notes}
                            />
                        </div>
                    </Panel>
                </div>
                <Panel
                    title={t('book.summary')}
                    className="lg:sticky lg:top-28"
                >
                    <div className="mb-4 flex items-center gap-3">
                        <Photo name={c.display_name} src={c.photo_url} />
                        <div>
                            <p className="font-bold">{c.display_name}</p>
                            <p className="text-sm text-muted-foreground">
                                {money(c.rate)} {t('unit.perHour')}
                            </p>
                        </div>
                    </div>
                    <div className="grid gap-1 text-sm">
                        {data.start_date && (
                            <p>
                                {t('dashboard.starts', {
                                    date: date(data.start_date),
                                })}
                            </p>
                        )}
                        <p>
                            {t('booking.time', {
                                time: data.start_time,
                                hours: data.hours,
                            })}
                        </p>
                        <p>
                            {weekLabel(data.weeks)},{' '}
                            {t('book.visits', { count: visits })}
                        </p>
                    </div>
                    <p
                        className="my-4 flex flex-wrap items-baseline justify-between gap-2 border-t pt-4"
                        aria-live="polite"
                    >
                        <span className="text-sm">{t('book.total')}</span>
                        <span
                            key={visits * data.hours}
                            className="animate-pop text-3xl font-extrabold tracking-tight tabular-nums"
                        >
                            {money(
                                estimateCost({
                                    ...data,
                                    rate: c.rate,
                                    days: data.days.length,
                                }),
                            )}
                        </span>
                    </p>
                    <p className="mb-3 text-sm text-muted-foreground">
                        {t('book.demo')}
                    </p>
                    <div className="mb-4 flex min-h-11 items-center gap-3">
                        <Checkbox
                            id="agree"
                            checked={agreed}
                            onCheckedChange={(value) =>
                                setAgreed(value === true)
                            }
                        />
                        <Label htmlFor="agree" className="leading-snug">
                            {t('book.consent')}
                        </Label>
                    </div>
                    <Button
                        type="submit"
                        size="lg"
                        className="w-full"
                        disabled={!agreed || form.processing}
                    >
                        {form.processing && <Spinner />}
                        {t('book.submit')}
                    </Button>
                    {!c.has_account && (
                        <p className="mt-3 text-sm text-muted-foreground">
                            {t('booking.noAccount')}
                        </p>
                    )}
                </Panel>
            </form>
        </Page>
    );
}
