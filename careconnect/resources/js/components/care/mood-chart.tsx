import { useI18n, type TextKey } from '@/i18n';
import type { Report } from '@/lib/types';

const W = 600;
const H = 180;
const PAD = { left: 28, right: 12, top: 12, bottom: 26 };

/** Suasana hati 1 sampai 5 per laporan. Isinya juga ada di daftar laporan, jadi grafik ini ringkasan. */
export function MoodChart({ reports }: { reports: Report[] }) {
    const { t, shortDate } = useI18n();
    const points = reports.slice(-14);
    if (points.length < 2) return null;

    const x = (i: number) =>
        PAD.left + (i * (W - PAD.left - PAD.right)) / (points.length - 1);
    const y = (mood: number) =>
        PAD.top + ((5 - mood) * (H - PAD.top - PAD.bottom)) / 4;
    const every = Math.ceil(points.length / 5);
    const mood = (n: number) => t(`mood.${n}` as TextKey);

    return (
        <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full max-w-2xl"
            role="img"
            aria-label={t('mood.chart', {
                count: points.length,
                last: mood(points.at(-1)!.mood),
            })}
        >
            {[1, 2, 3, 4, 5].map((n) => (
                <g key={n}>
                    <line
                        x1={PAD.left}
                        x2={W - PAD.right}
                        y1={y(n)}
                        y2={y(n)}
                        stroke="var(--border)"
                    />
                    <text
                        x={PAD.left - 10}
                        y={y(n) + 4}
                        textAnchor="end"
                        className="fill-muted-foreground text-[13px]"
                    >
                        {n}
                    </text>
                </g>
            ))}
            <polyline
                points={points.map((r, i) => `${x(i)},${y(r.mood)}`).join(' ')}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
            />
            {points.map((r, i) => (
                <g key={r.id}>
                    <circle
                        cx={x(i)}
                        cy={y(r.mood)}
                        r="6"
                        fill="var(--primary)"
                        stroke="var(--card)"
                        strokeWidth="2"
                    >
                        <title>{`${shortDate(r.report_date)}: ${mood(r.mood)}`}</title>
                    </circle>
                    {i % every === 0 && (
                        <text
                            x={x(i)}
                            y={H - 6}
                            textAnchor={
                                i === 0
                                    ? 'start'
                                    : i === points.length - 1
                                      ? 'end'
                                      : 'middle'
                            }
                            className="fill-muted-foreground text-[13px]"
                        >
                            {shortDate(r.report_date)}
                        </text>
                    )}
                </g>
            ))}
        </svg>
    );
}
