import {
    ArrowLeftRight,
    CalendarCheck,
    ClipboardList,
    Download,
    History,
    NotebookPen,
    Star,
    TriangleAlert,
    type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import type { CareProps } from '@/components/care/care-types';
import { TextField } from '@/components/care/form';
import { MoodChart } from '@/components/care/mood-chart';
import { Empty, Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n, type TextKey } from '@/i18n';

const KINDS = [
    'all',
    'report',
    'incident',
    'plan',
    'handover',
    'status',
    'feedback',
] as const;
type Kind = (typeof KINDS)[number];
type Item = {
    key: string;
    kind: Exclude<Kind, 'all'>;
    at: string;
    title: string;
    detail: string;
};
const ICONS: Record<Item['kind'], LucideIcon> = {
    report: NotebookPen,
    incident: TriangleAlert,
    plan: ClipboardList,
    handover: ArrowLeftRight,
    status: CalendarCheck,
    feedback: Star,
};

export function HistoryTab({ booking, related, handovers }: CareProps) {
    const { t, date } = useI18n();
    const [kind, setKind] = useState<Kind>('all');
    const [q, setQ] = useState('');

    const items: Item[] = [
        ...related.flatMap((b) => [
            ...b.reports.map((r): Item => ({
                key: `r${r.id}`,
                kind: r.incident_severity ? 'incident' : 'report',
                at: r.report_date,
                title: r.incident_severity
                    ? t(`incident.${r.incident_severity}`)
                    : t('history.report', {
                          mood: t(`mood.${r.mood}` as TextKey),
                      }),
                detail: [r.incident_text, r.activities, r.note]
                    .filter(Boolean)
                    .join('\n'),
            })),
            ...b.versions.map((v): Item => ({
                key: `v${v.id}`,
                kind: 'plan',
                at: v.created_at,
                title: t('history.plan', { version: v.version }),
                detail: v.note,
            })),
            ...b.events.map((e): Item => ({
                key: `e${e.id}`,
                kind: 'status',
                at: e.created_at,
                title: `${t(`status.${e.status}`)} (${b.caregiver})`,
                detail:
                    e.note === 'first_report'
                        ? t('booking.firstReport')
                        : e.note,
            })),
            ...(b.feedback
                ? [
                      {
                          key: `f${b.id}`,
                          kind: 'feedback' as const,
                          at: b.feedback.created_at,
                          title: t('history.feedback', { name: b.caregiver }),
                          detail: b.feedback.comment,
                      },
                  ]
                : []),
        ]),
        ...handovers.map((h): Item => ({
            key: `h${h.id}`,
            kind: 'handover',
            at: h.created_at,
            title: t('handover.route', {
                from: h.from,
                to: h.to ?? t('handover.next'),
            }),
            detail: h.reason,
        })),
    ].sort((a, b) => b.at.localeCompare(a.at));

    const shown = items.filter(
        (i) =>
            (kind === 'all' || i.kind === kind) &&
            `${i.title} ${i.detail}`
                .toLowerCase()
                .includes(q.trim().toLowerCase()),
    );
    const reports = related
        .flatMap((b) => b.reports)
        .sort((a, b) => a.report_date.localeCompare(b.report_date));

    const download = () => {
        const text = [
            t('history.fileTitle', { name: booking.recipient_name }),
            '',
            ...shown.map((i) =>
                [`${date(i.at)}: ${i.title}`, i.detail]
                    .filter(Boolean)
                    .join('\n'),
            ),
        ].join('\n\n');
        const url = URL.createObjectURL(
            new Blob([text], { type: 'text/plain;charset=utf-8' }),
        );
        const link = document.createElement('a');
        link.href = url;
        link.download = `careconnect-${booking.code}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
            {reports.length > 1 && (
                <Panel title={t('mood.title')}>
                    <MoodChart reports={reports} />
                </Panel>
            )}
            <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
                <div className="w-full max-w-sm">
                    <TextField
                        name="q"
                        type="search"
                        label={t('history.search')}
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                    />
                </div>
                <Button
                    variant="outline"
                    className="h-11"
                    onClick={download}
                    disabled={!shown.length}
                >
                    <Download aria-hidden />
                    {t('history.download')}
                </Button>
            </div>
            <div
                role="group"
                aria-label={t('history.filter')}
                className="flex flex-wrap gap-2 print:hidden"
            >
                {KINDS.map((k) => (
                    <button
                        key={k}
                        type="button"
                        aria-pressed={k === kind}
                        onClick={() => setKind(k)}
                        className="min-h-11 rounded-full border bg-card px-4 text-sm font-semibold transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary"
                    >
                        {t(`history.kind.${k}`)}
                    </button>
                ))}
            </div>
            {shown.length === 0 ? (
                <Empty
                    icon={History}
                    title={t('history.none')}
                    text={t('history.noneText')}
                />
            ) : (
                <ol className="grid gap-0">
                    {shown.map((i) => {
                        const Icon = ICONS[i.kind];
                        return (
                            <li
                                key={i.key}
                                className="relative flex gap-4 pb-6 before:absolute before:top-10 before:bottom-0 before:left-5 before:w-px before:bg-border last:pb-0 last:before:hidden"
                            >
                                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                                    <Icon className="size-5" aria-hidden />
                                </span>
                                <div className="grid min-w-0 gap-0.5 pt-1.5">
                                    <p className="font-semibold">{i.title}</p>
                                    <time className="text-sm text-muted-foreground">
                                        {date(i.at)}
                                    </time>
                                    {i.detail && (
                                        <p className="mt-1 [overflow-wrap:anywhere] whitespace-pre-line">
                                            {i.detail}
                                        </p>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}
