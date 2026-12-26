import { useI18n } from '@/i18n';

/** Grafik batang mendatar. Angkanya ditulis langsung, jadi tidak perlu sumbu atau legenda. */
export function Bars({ rows }: { rows: { label: string; value: number }[] }) {
    const { number } = useI18n();
    const top = Math.max(1, ...rows.map((r) => r.value));
    return (
        <dl className="grid gap-3">
            {rows.map((r) => (
                <div key={r.label} className="grid gap-1">
                    <div className="flex justify-between gap-3 text-sm">
                        <dt>{r.label}</dt>
                        <dd className="font-semibold tabular-nums">
                            {number(r.value)}
                        </dd>
                    </div>
                    <span
                        aria-hidden
                        className="h-2.5 overflow-hidden rounded-full bg-muted"
                    >
                        <span
                            className="block h-full animate-grow-x rounded-full bg-primary"
                            style={{ width: `${(r.value / top) * 100}%` }}
                        />
                    </span>
                </div>
            ))}
        </dl>
    );
}
