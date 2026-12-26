import { WEIGHTS, type FactorKey } from '@/lib/matching';
import { cn } from '@/lib/utils';

/** Warna tiap faktor sama di kelopak dan rinciannya. */
export const FACTOR_COLOR: Record<FactorKey, string> = {
    needs: 'var(--chart-1)',
    category: 'var(--chart-2)',
    schedule: 'var(--chart-3)',
    location: 'var(--chart-4)',
    budget: 'var(--chart-5)',
};
const KEYS = Object.keys(WEIGHTS) as FactorKey[];
const PETAL = 'M0 0C-17-9-25-31-9-44Q0-50 9-44C25-31 17-9 0 0Z';
/** Bagian kelopak yang tertutup lingkaran tengah: nilai kecil baru terlihat setelah melewatinya. */
const HIDDEN = 0.41;

/**
 * Bunga kecocokan. Satu kelopak untuk satu faktor, panjangnya mengikuti nilai faktor itu.
 * Hanya gambar: teks untuk pembaca layar disediakan pemakainya.
 */
export function Bloom({
    values,
    center,
    active,
    className,
}: {
    /** Nilai 0 sampai 1 per faktor. */
    values: Partial<Record<FactorKey, number>>;
    center?: string | number;
    /** Kelopak yang sedang ditunjuk; yang lain memudar. */
    active?: FactorKey | null;
    className?: string;
}) {
    return (
        <svg
            viewBox="0 0 100 100"
            aria-hidden
            className={cn('size-20 shrink-0 overflow-visible', className)}
        >
            <g transform="translate(50 52)">
                {KEYS.map((key, i) => (
                    <path
                        key={`${key}-bed`}
                        d={PETAL}
                        transform={`rotate(${i * 72})`}
                        className="fill-white stroke-border"
                        strokeWidth="0.8"
                    />
                ))}
                {KEYS.map((key, i) => {
                    const score = values[key] ?? 0;
                    const size = score && HIDDEN + (1 - HIDDEN) * score;
                    return (
                        <g
                            key={key}
                            className={cn(
                                'animate-bloom transition-[transform,opacity] duration-700 ease-spring',
                                active && active !== key && 'opacity-25',
                            )}
                            style={{
                                transform: `rotate(${i * 72}deg) scale(${active === key ? size * 1.1 : size})`,
                                animationDelay: `${i * 70}ms`,
                            }}
                        >
                            <path d={PETAL} fill={FACTOR_COLOR[key]} />
                            <path
                                d="M0-22V-37M-4-22Q-9-28-10-34M4-22Q9-28 10-34"
                                fill="none"
                                stroke="white"
                                strokeOpacity="0.45"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                            />
                        </g>
                    );
                })}
                <circle
                    r={center === undefined ? 15 : 20}
                    className={
                        center === undefined ? 'fill-sunny' : 'fill-white'
                    }
                />
                {center !== undefined && (
                    <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        className="fill-foreground text-[19px] font-extrabold tabular-nums"
                    >
                        {center}
                    </text>
                )}
            </g>
        </svg>
    );
}
