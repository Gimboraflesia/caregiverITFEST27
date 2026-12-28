import { useForm, usePage } from '@inertiajs/react';
import { NotebookPen } from 'lucide-react';
import { useState } from 'react';
import type { CareProps } from '@/components/care/care-types';
import { AreaField, SelectField, TextField } from '@/components/care/form';
import { MoodChart } from '@/components/care/mood-chart';
import { MoodInput } from '@/components/care/mood-face';
import { ReportItem } from '@/components/care/report-item';
import { Empty, Notice, Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { todayInJakarta } from '@/lib/booking';
import { store } from '@/routes/bookings/reports';

function ReportForm({ booking }: Pick<CareProps, 'booking'>) {
    const { t } = useI18n();
    const { categoryName } = useReference();
    const today = todayInJakarta();
    // Tanggal dari daftar jadwal yang belum dilaporkan (?date=2026-12-21).
    const wanted = new URLSearchParams(usePage().url.split('?')[1]).get('date');
    const [formKey, setFormKey] = useState(0);
    const form = useForm({
        report_date:
            wanted && /^\d{4}-\d\d-\d\d$/.test(wanted) && wanted <= today
                ? wanted
                : today,
        mood: 4,
        activities: '',
        note: '',
        incident_severity: '',
        incident_text: '',
        photo: null as File | null,
    });
    const { data, setData, errors } = form;

    return (
        <Panel title={t('report.new')}>
            <form
                key={formKey}
                className="grid grid-cols-[minmax(0,1fr)] gap-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.submit(store(booking.id), {
                        preserveScroll: true,
                        onSuccess: () => {
                            form.reset();
                            setFormKey(formKey + 1);
                        },
                    });
                }}
            >
                <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
                    <TextField
                        name="report_date"
                        type="date"
                        max={today}
                        label={t('report.date')}
                        hint={t('report.sameDay')}
                        value={data.report_date}
                        onChange={(e) => setData('report_date', e.target.value)}
                        required
                        error={errors.report_date}
                    />
                    <dl className="grid content-start gap-2 text-sm">
                        <dt className="font-medium">{t('factor.category')}</dt>
                        <dd className="flex min-h-11 items-center text-base font-bold">
                            {categoryName(booking.category_id)}
                        </dd>
                    </dl>
                </div>
                <MoodInput
                    name="mood"
                    label={t('report.mood', { name: booking.recipient_name })}
                    value={data.mood}
                    onChange={(mood) => setData('mood', mood)}
                    error={errors.mood}
                />
                <AreaField
                    name="activities"
                    label={t('report.activities')}
                    rows={3}
                    maxLength={2000}
                    value={data.activities}
                    onChange={(e) => setData('activities', e.target.value)}
                    error={errors.activities}
                />
                <AreaField
                    name="note"
                    label={`${t('report.note')} (${t('form.optional').toLowerCase()})`}
                    rows={3}
                    maxLength={2000}
                    value={data.note}
                    onChange={(e) => setData('note', e.target.value)}
                    error={errors.note}
                />
                <SelectField
                    name="incident_severity"
                    label={t('report.incident')}
                    empty={t('incident.none')}
                    value={data.incident_severity}
                    onChange={(e) =>
                        setData('incident_severity', e.target.value)
                    }
                    options={(['minor', 'serious'] as const).map((s) => ({
                        value: s,
                        label: t(`incident.${s}`),
                    }))}
                    error={errors.incident_severity}
                />
                {data.incident_severity && (
                    <>
                        {data.incident_severity === 'serious' && (
                            <Notice tone="bad">{t('report.emergency')}</Notice>
                        )}
                        <AreaField
                            name="incident_text"
                            label={t('report.incidentText')}
                            rows={3}
                            maxLength={2000}
                            required
                            value={data.incident_text}
                            onChange={(e) =>
                                setData('incident_text', e.target.value)
                            }
                            error={errors.incident_text}
                        />
                    </>
                )}
                <TextField
                    name="photo"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="py-2"
                    label={`${t('report.photo')} (${t('form.optional').toLowerCase()})`}
                    hint={t('report.photoHint')}
                    onChange={(e) =>
                        setData('photo', e.target.files?.[0] ?? null)
                    }
                    error={errors.photo}
                />
                <Button
                    type="submit"
                    size="lg"
                    className="sm:justify-self-start"
                    disabled={form.processing}
                >
                    {form.processing && <Spinner />}
                    {t('report.save')}
                </Button>
            </form>
        </Panel>
    );
}

export function ReportsTab({ booking, related, can }: CareProps) {
    const { t } = useI18n();
    const reports = [
        ...(related.find((r) => r.id === booking.id)?.reports ?? []),
    ].sort((a, b) => a.report_date.localeCompare(b.report_date) || a.id - b.id);

    return (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
            {can.report && <ReportForm booking={booking} />}
            {reports.length > 1 && (
                <Panel title={t('mood.title')}>
                    <MoodChart reports={reports} />
                </Panel>
            )}
            {reports.length === 0 ? (
                <Empty
                    icon={NotebookPen}
                    title={t('report.none')}
                    text={t(
                        can.report
                            ? 'report.noneCaregiver'
                            : 'report.noneFamily',
                    )}
                />
            ) : (
                <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
                    {[...reports].reverse().map((r) => (
                        <ReportItem
                            key={r.id}
                            report={r}
                            category={booking.category_id}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
