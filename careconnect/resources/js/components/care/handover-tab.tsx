import { router, useForm } from '@inertiajs/react';
import { ArrowLeftRight, WandSparkles } from 'lucide-react';
import { useState } from 'react';
import { HANDOVER_PARTS, type CareProps } from '@/components/care/care-types';
import { AreaField, SelectField, TextField } from '@/components/care/form';
import { Badge, Empty, Facts, Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';
import { store } from '@/routes/bookings/handovers';
import { acknowledge } from '@/routes/handovers';

function HandoverForm({
    booking,
    plan,
    related,
    recipients,
    onDone,
}: CareProps & { onDone: () => void }) {
    const { t, date } = useI18n();
    const form = useForm({
        to_caregiver_id: '',
        reason: '',
        rhythm: '',
        works: '',
        avoid: '',
        health: '',
        family: '',
        open_items: '',
    });
    const { data, setData, errors } = form;

    /** Menyalin catatan yang sudah ada saja. Bagian lain tetap harus ditulis sendiri. */
    const draft = () => {
        const reports = related.flatMap((b) => b.reports);
        const line = (text: string, day: string) => `${date(day)}: ${text}`;
        const works = reports
            .filter((r) => r.mood >= 4 && r.activities)
            .slice(-4)
            .map((r) => line(r.activities, r.report_date));
        const health = reports
            .filter((r) => r.incident_severity)
            .map((r) => line(r.incident_text, r.report_date));
        setData({
            ...data,
            works: data.works || works.join('\n'),
            health: data.health || health.join('\n'),
            open_items: data.open_items || (plan?.goals ?? []).join('\n'),
        });
    };

    return (
        <Panel
            title={t('handover.new')}
            aside={
                <Button type="button" variant="outline" onClick={draft}>
                    <WandSparkles aria-hidden />
                    {t('handover.draft')}
                </Button>
            }
        >
            <p className="mb-5 text-sm text-muted-foreground">
                {t('handover.draftHint')}
            </p>
            <form
                className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.submit(store(booking.id), {
                        preserveScroll: true,
                        onSuccess: onDone,
                    });
                }}
            >
                <SelectField
                    name="to_caregiver_id"
                    label={t('handover.to')}
                    empty={t('handover.undecided')}
                    options={recipients.map((r) => ({
                        value: String(r.id),
                        label: r.display_name,
                    }))}
                    value={data.to_caregiver_id}
                    onChange={(e) => setData('to_caregiver_id', e.target.value)}
                    error={errors.to_caregiver_id}
                />
                <TextField
                    name="reason"
                    label={t('handover.reason')}
                    maxLength={255}
                    required
                    value={data.reason}
                    onChange={(e) => setData('reason', e.target.value)}
                    error={errors.reason}
                />
                {HANDOVER_PARTS.map((part) => (
                    <AreaField
                        key={part}
                        name={part}
                        label={t(`handover.${part}`)}
                        maxLength={2000}
                        value={data[part]}
                        onChange={(e) => setData(part, e.target.value)}
                        error={errors[part]}
                    />
                ))}
                <div className="button-row md:col-span-2">
                    <Button type="submit" disabled={form.processing}>
                        {form.processing && <Spinner />}
                        {t('handover.save')}
                    </Button>
                    <Button type="button" variant="ghost" onClick={onDone}>
                        {t('form.cancel')}
                    </Button>
                </div>
            </form>
        </Panel>
    );
}

export function HandoverTab(props: CareProps) {
    const { t, date } = useI18n();
    const [writing, setWriting] = useState(false);
    const start = (
        <Button
            size="lg"
            className="max-sm:w-full"
            onClick={() => setWriting(true)}
        >
            {t('handover.new')}
        </Button>
    );

    return (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
            {writing && (
                <HandoverForm {...props} onDone={() => setWriting(false)} />
            )}
            {!writing && props.handovers.length > 0 && <div>{start}</div>}
            {!writing && props.handovers.length === 0 && (
                <Empty
                    icon={ArrowLeftRight}
                    title={t('handover.none')}
                    text={t('handover.noneText')}
                    action={start}
                />
            )}
            {props.handovers.map((h) => (
                <Panel
                    key={h.id}
                    title={t('handover.route', {
                        from: h.from,
                        to: h.to ?? t('handover.next'),
                    })}
                    aside={
                        <Badge tone={h.acknowledged_at ? 'good' : 'warn'}>
                            {h.acknowledged_at
                                ? t('handover.read', {
                                      date: date(h.acknowledged_at),
                                  })
                                : t('handover.unread')}
                        </Badge>
                    }
                >
                    <p className="mb-5 text-sm text-muted-foreground">
                        {date(h.created_at)}. {h.reason}
                    </p>
                    <Facts
                        rows={HANDOVER_PARTS.map((part) => [
                            t(`handover.${part}`),
                            h[part] && (
                                <span className="whitespace-pre-line">
                                    {h[part]}
                                </span>
                            ),
                        ])}
                    />
                    {h.can_acknowledge && !h.acknowledged_at && (
                        <Button
                            className="mt-5 max-sm:w-full"
                            onClick={() =>
                                router.visit(acknowledge(h.id), {
                                    preserveScroll: true,
                                })
                            }
                        >
                            {t('handover.acknowledge')}
                        </Button>
                    )}
                </Panel>
            ))}
        </div>
    );
}
