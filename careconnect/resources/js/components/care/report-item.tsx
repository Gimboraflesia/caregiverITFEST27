import { TriangleAlert } from 'lucide-react';
import { Badge } from '@/components/care/ui';
import { useI18n, type TextKey } from '@/i18n';
import type { Report } from '@/lib/types';
import { photo } from '@/routes/reports';

/** Lima bulatan, supaya suasana hati terbaca tanpa warna dan tanpa emoji. */
export function Mood({ value }: { value: number }) {
    const { t } = useI18n();
    return (
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
            <span className="flex gap-1" aria-hidden>
                {[1, 2, 3, 4, 5].map((n) => (
                    <span
                        key={n}
                        className={
                            n <= value
                                ? 'size-2.5 rounded-full bg-primary'
                                : 'size-2.5 rounded-full bg-border'
                        }
                    />
                ))}
            </span>
            {t(`mood.${value}` as TextKey)}
        </span>
    );
}

export function ReportItem({ report: r }: { report: Report }) {
    const { t, date, weekday } = useI18n();
    return (
        <article className="grid gap-2 rounded-2xl bg-card p-4 shadow-card md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">
                    {weekday(r.report_date)}, {date(r.report_date)}
                </h3>
                <Mood value={r.mood} />
            </div>
            {r.visit_type !== 'care' && (
                <div>
                    <Badge>{t(`visit.${r.visit_type}`)}</Badge>
                </div>
            )}
            {r.activities && (
                <p className="[overflow-wrap:anywhere]">{r.activities}</p>
            )}
            {r.note && (
                <p className="[overflow-wrap:anywhere] text-muted-foreground">
                    {r.note}
                </p>
            )}
            {r.incident_severity && (
                <div className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
                    <TriangleAlert
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden
                    />
                    <p className="min-w-0 [overflow-wrap:anywhere]">
                        <strong>{t(`incident.${r.incident_severity}`)}</strong>
                        <br />
                        {r.incident_text}
                    </p>
                </div>
            )}
            {r.has_photo && (
                <img
                    src={photo.url(r.id)}
                    alt={t('report.photoAlt', { date: date(r.report_date) })}
                    loading="lazy"
                    className="max-h-80 w-full rounded-xl bg-muted object-contain"
                />
            )}
        </article>
    );
}
