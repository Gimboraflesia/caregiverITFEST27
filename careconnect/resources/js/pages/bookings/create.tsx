import { Link, useForm, usePage } from '@inertiajs/react';
import { CalendarX } from 'lucide-react';
import { useState } from 'react';
import { AreaField, SelectField, TextField } from '@/components/care/form';
import { Empty, Facts, Notice, Page, Panel, Photo } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useReference } from '@/hooks/use-reference';
import { useI18n, type TextKey } from '@/i18n';
import { addDays, estimateCost } from '@/lib/booking';
import { shiftOf, visitTime } from '@/lib/schedule';
import type { Assessment, Caregiver } from '@/lib/types';
import { store } from '@/routes/bookings';
import { edit } from '@/routes/assessment';
import { index } from '@/routes/caregivers';

export default function BookCaregiver({
    caregiver: c,
    assessment,
}: {
    caregiver: Caregiver;
    assessment: Assessment | null;
}) {
    const { t, money, list, date } = useI18n();
    const { activeCategories, areas, categoryName, needName } = useReference();
    const user = usePage().props.auth.user!;
    const [agreed, setAgreed] = useState(false);
    const services = activeCategories.filter((a) =>
        c.categories.includes(a.id),
    );
    const form = useForm({
        category_id:
            services.find((s) => s.id === assessment?.category_id)?.id ??
            services[0]?.id ??
            '',
        area_id: assessment?.area_id ?? user.area_id ?? '',
        address: '',
        seeker_phone: user.phone,
        notes: assessment?.notes ?? '',
    });
    const { data, setData, errors } = form;
    // Penolakan server yang tidak menunjuk satu isian, misalnya pendamping baru saja tutup.
    const refused = (errors as Record<string, string | undefined>).booking;

    if (!c.listed || !assessment)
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

    // Server hanya membuka form ini kalau jadwalnya sudah lengkap.
    const plan = {
        days: assessment.days,
        start_date: assessment.start_date ?? '',
        start_time: assessment.start_time ?? '',
        hours: assessment.hours,
        weeks: assessment.weeks ?? 1,
    };
    const missing = plan.days.filter(
        (d) => !c.availability[d]?.includes(shiftOf(plan.start_time)),
    );
    const visits = plan.days.length * plan.weeks;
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
                    <Panel
                        title={t('book.who')}
                        aside={
                            <Button asChild variant="outline">
                                <Link
                                    href={edit({ query: { caregiver: c.id } })}
                                >
                                    {t('book.edit')}
                                </Link>
                            </Button>
                        }
                    >
                        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
                            <div className="grid gap-1 [overflow-wrap:anywhere]">
                                <p className="text-xl font-bold">
                                    {assessment.recipient_name}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {[
                                        assessment.recipient_age !== null &&
                                            t('unit.years', {
                                                count: assessment.recipient_age,
                                            }),
                                        t(
                                            `relation.${assessment.relation}` as TextKey,
                                        ),
                                    ]
                                        .filter(Boolean)
                                        .join(', ')}
                                </p>
                                <p>
                                    {list(
                                        assessment.needs.map((id) =>
                                            id === 'other'
                                                ? assessment.recovery_other
                                                : needName(id),
                                        ),
                                    )}
                                </p>
                            </div>
                            {!c.categories.includes(assessment.category_id) && (
                                <Notice tone="warn">
                                    {t('book.otherService', {
                                        name: c.display_name,
                                        service: categoryName(
                                            assessment.category_id,
                                        ),
                                    })}
                                </Notice>
                            )}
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
                    <Panel
                        title={t('book.when')}
                        aside={
                            <Button asChild variant="outline">
                                <Link
                                    href={edit({
                                        query: {
                                            caregiver: c.id,
                                            step: 'schedule',
                                        },
                                    })}
                                    aria-label={t('book.editSchedule')}
                                >
                                    {t('book.edit')}
                                </Link>
                            </Button>
                        }
                    >
                        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
                            <Facts
                                rows={[
                                    [
                                        t('book.days'),
                                        list(
                                            plan.days.map((d) => t(`day.${d}`)),
                                        ),
                                    ],
                                    [
                                        t('book.shift'),
                                        t('booking.time', visitTime(plan)),
                                    ],
                                    [
                                        t('assess.period'),
                                        `${t('booking.range', {
                                            start: date(plan.start_date),
                                            end: date(
                                                addDays(
                                                    plan.start_date,
                                                    plan.weeks * 7 - 1,
                                                ),
                                            ),
                                        })} (${weekLabel(plan.weeks)})`,
                                    ],
                                ]}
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
                        </div>
                    </Panel>
                    <Panel title={t('book.where')}>
                        <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
                            <div className={pair}>
                                <SelectField
                                    name="area_id"
                                    label={t('factor.location')}
                                    placeholder={t('field.choose')}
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
                <Panel title={t('book.summary')} className="lg:sticky lg:top-6">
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
                        <p>
                            {t('dashboard.starts', {
                                date: date(plan.start_date),
                            })}
                        </p>
                        <p>{t('booking.time', visitTime(plan))}</p>
                        <p>
                            {weekLabel(plan.weeks)},{' '}
                            {t('book.visits', { count: visits })}
                        </p>
                    </div>
                    <p
                        className="my-4 flex flex-wrap items-baseline justify-between gap-2 border-t pt-4"
                        aria-live="polite"
                    >
                        <span className="text-sm">{t('book.total')}</span>
                        <span
                            key={visits * plan.hours}
                            className="animate-pop text-3xl font-extrabold tracking-tight tabular-nums"
                        >
                            {money(
                                estimateCost({
                                    ...plan,
                                    rate: c.rate,
                                    days: plan.days.length,
                                }),
                            )}
                        </span>
                    </p>
                    <p className="mb-3 text-sm text-muted-foreground">
                        {t('book.demo')}
                    </p>
                    <p className="mb-3 text-sm text-muted-foreground">
                        {t('booking.shareNote')}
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
                    {refused && (
                        <div role="alert" className="mb-4">
                            <Notice tone="bad">{refused}</Notice>
                        </div>
                    )}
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
