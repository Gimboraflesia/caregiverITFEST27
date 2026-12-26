import { CircleAlert, CircleCheck } from 'lucide-react';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import type { FactorKey, Factor, Match } from '@/lib/matching';
import { cn } from '@/lib/utils';

/** Warna tiap faktor sama di cincin dan rinciannya. */
const COLOR: Record<FactorKey, string> = {
    needs: 'var(--chart-1)',
    category: 'var(--chart-2)',
    schedule: 'var(--chart-3)',
    location: 'var(--chart-4)',
    budget: 'var(--chart-5)',
};

/** Cincin berisi poin tiap faktor. Angkanya tetap terbaca tanpa melihat warna. */
export function ScoreRing({
    match,
    className,
}: {
    match: Match;
    className?: string;
}) {
    const { t } = useI18n();
    let start = 0;
    return (
        <span
            role="img"
            aria-label={t('score.aria', {
                total: match.total,
                band: t(`score.band.${match.band}`),
            })}
            className={cn('relative grid size-20 shrink-0', className)}
        >
            <svg viewBox="0 0 36 36" className="-rotate-90" aria-hidden>
                <circle
                    cx="18"
                    cy="18"
                    r="15.9155"
                    fill="none"
                    stroke="var(--muted)"
                    strokeWidth="4"
                />
                {match.factors.map((f) => {
                    const points = f.weight * f.score;
                    const offset = -start;
                    start += points;
                    return (
                        points > 0 && (
                            <circle
                                key={f.key}
                                cx="18"
                                cy="18"
                                r="15.9155"
                                fill="none"
                                stroke={COLOR[f.key]}
                                strokeWidth="4"
                                strokeDasharray={`${Math.max(points - 0.6, 0.1)} ${100 - Math.max(points - 0.6, 0.1)}`}
                                strokeDashoffset={offset}
                            />
                        )
                    );
                })}
            </svg>
            <span className="absolute inset-0 grid place-items-center text-xl font-extrabold tabular-nums">
                {match.total}
            </span>
        </span>
    );
}

export function useReason() {
    const { t, list, money } = useI18n();
    const { areaName, needName, categoryName } = useReference();
    const needs = (ids: string[]) =>
        list(ids.map((id) => needName(id).toLowerCase()));

    return ({ reason: r }: Factor): string => {
        switch (r.code) {
            case 'needs.all':
                return t('reason.needs.all', { count: r.have.length });
            case 'needs.some':
                return t('reason.needs.some', {
                    have: r.have.length,
                    total: r.have.length + r.missing.length,
                    missing: needs(r.missing),
                });
            case 'category.main':
            case 'category.related':
            case 'category.none':
                return t(`reason.${r.code}`, {
                    category: categoryName(r.category).toLowerCase(),
                });
            case 'schedule.missingDays':
                return t('reason.schedule.missingDays', {
                    days: list(r.days.map((d) => t(`day.${d}`))),
                });
            case 'location.served':
            case 'location.other':
                return t(`reason.${r.code}`, { area: areaName(r.area) });
            case 'budget.within':
            case 'budget.slightlyOver':
            case 'budget.over':
                return t(`reason.${r.code}`, {
                    rate: money(r.rate),
                    budget: money(r.budget),
                });
            default:
                return t(`reason.${r.code}`);
        }
    };
}

export function ScoreBreakdown({ match }: { match: Match }) {
    const { t, number } = useI18n();
    const reason = useReason();
    return (
        <ul className="grid gap-4">
            {match.factors.map((f) => (
                <li key={f.key} className="grid gap-1">
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-semibold">
                            {t(`factor.${f.key}`)}
                        </span>
                        <span className="tabular-nums">
                            {number(Math.round(f.weight * f.score * 10) / 10)}
                            <span className="text-muted-foreground">
                                /{f.weight}
                            </span>
                        </span>
                    </div>
                    <span className="h-2 overflow-hidden rounded-full bg-muted">
                        <span
                            className="block h-full rounded-full"
                            style={{
                                width: `${f.score * 100}%`,
                                background: COLOR[f.key],
                            }}
                        />
                    </span>
                    <span className="text-sm text-muted-foreground">
                        {reason(f)}
                    </span>
                </li>
            ))}
        </ul>
    );
}

/** Alasan terpenting: hal yang cocok lebih dulu, lalu yang perlu diperhatikan. */
export function ScoreReasons({
    match,
    good = 2,
    gaps = 1,
}: {
    match: Match;
    good?: number;
    gaps?: number;
}) {
    const reason = useReason();
    const row = (f: Factor, ok: boolean) => {
        const Icon = ok ? CircleCheck : CircleAlert;
        return (
            <li key={f.key} className="flex gap-2 text-sm">
                <Icon
                    aria-hidden
                    className={cn(
                        'mt-0.5 size-4 shrink-0',
                        ok ? 'text-emerald-600' : 'text-amber-600',
                    )}
                />
                {reason(f)}
            </li>
        );
    };
    return (
        <ul className="grid gap-1.5">
            {match.strengths.slice(0, good).map((f) => row(f, true))}
            {match.gaps.slice(0, gaps).map((f) => row(f, false))}
        </ul>
    );
}
