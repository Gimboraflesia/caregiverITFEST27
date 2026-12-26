import { useId } from 'react';
import { MoodShape } from '@/components/care/mood-face';
import { useInView } from '@/hooks/use-in-view';
import { useI18n, type TextKey } from '@/i18n';
import type { Report } from '@/lib/types';

const W = 480;
const H = 210;
const PAD = { left: 24, right: 24, top: 24, bottom: 40 };

/** Suasana hati 1 sampai 5 per laporan. Isinya juga ada di daftar laporan, jadi grafik ini ringkasan. */
export function MoodChart({ reports }: { reports: Report[] }) {
    const { t, shortDate } = useI18n();
    const { ref, inView } = useInView<SVGSVGElement>();
    const fill = useId();
    const points = reports.slice(-10);
    if (points.length < 2) return null;

    const x = (i: number) =>
        PAD.left + (i * (W - PAD.left - PAD.right)) / (points.length - 1);
    const y = (mood: number) =>
        PAD.top + ((5 - mood) * (H - PAD.top - PAD.bottom)) / 4;
    const every = Math.ceil(points.length / 5);
    const mood = (n: number) => t(`mood.${n}` as TextKey);
    const line = points.reduce((path, r, i) => {
        if (i === 0) return `M${x(0)} ${y(r.mood)}`;
        const mid = (x(i - 1) + x(i)) / 2;
        return `${path}C${mid} ${y(points[i - 1]!.mood)} ${mid} ${y(r.mood)} ${x(i)} ${y(r.mood)}`;
    }, '');

    return (
        <svg
            ref={ref}
            data-inview={inView}
            viewBox={`0 0 ${W} ${H}`}
            className="mx-auto h-auto w-full max-w-2xl"
            role="img"
            aria-label={t('mood.chart', {
                count: points.length,
                last: mood(points.at(-1)!.mood),
            })}
        >
            <defs>
                <linearGradient id={fill} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#ffc95a" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#ffc95a" stopOpacity="0" />
                </linearGradient>
            </defs>
            {[1, 3, 5].map((n) => (
                <line
                    key={n}
                    x1={PAD.left}
                    x2={W - PAD.right}
                    y1={y(n)}
                    y2={y(n)}
                    stroke="var(--border)"
                    strokeDasharray="2 7"
                    strokeLinecap="round"
                    strokeWidth="1.5"
                />
            ))}
            <path
                d={`${line}V${H - PAD.bottom + 12}H${x(0)}Z`}
                fill={`url(#${fill})`}
                className="animate-rise"
            />
            <path
                d={line}
                pathLength={1}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="animate-draw"
            />
            {points.map((r, i) => (
                <g key={r.id} transform={`translate(${x(i)} ${y(r.mood)})`}>
                    <g
                        className="animate-pop"
                        style={{
                            animationDelay: `${(i / points.length) * 900}ms`,
                        }}
                    >
                        <title>{`${shortDate(r.report_date)}: ${mood(r.mood)}`}</title>
                        <circle r="18.5" fill="var(--card)" />
                        <MoodShape value={r.mood} />
                    </g>
                </g>
            ))}
            {points.map(
                (r, i) =>
                    i % every === 0 && (
                        <text
                            key={r.id}
                            x={x(i)}
                            y={H - 6}
                            textAnchor={
                                i === 0
                                    ? 'start'
                                    : i === points.length - 1
                                      ? 'end'
                                      : 'middle'
                            }
                            className="fill-muted-foreground text-[14px]"
                        >
                            {shortDate(r.report_date)}
                        </text>
                    ),
            )}
        </svg>
    );
}
