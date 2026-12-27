import { CircleAlert, CircleCheck } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { Bloom, FACTOR_COLOR } from '@/components/care/bloom';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import type { FactorKey, Factor, Match } from '@/lib/matching';
import { cn } from '@/lib/utils';

export const petals = (match: Match) =>
    Object.fromEntries(match.factors.map((f) => [f.key, f.score])) as Record<
        FactorKey,
        number
    >;

/** Bunga kecil berisi skor. Angkanya tetap terbaca tanpa melihat warna. */
export function ScoreBloom({
    match,
    active,
    className,
}: {
    match: Match;
    active?: FactorKey | null;
    className?: string;
}) {
    const { t } = useI18n();
    return (
        <span
            role="img"
            aria-label={t('score.aria', {
                total: match.total,
                band: t(`score.band.${match.band}`),
            })}
            className={cn('grid size-20 shrink-0', className)}
        >
            <Bloom
                values={petals(match)}
                center={match.total}
                active={active}
                className="size-full"
            />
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

/** Bunga besar dan rinciannya. Menunjuk satu baris menyorot kelopaknya. */
export function ScoreDetail({
    match,
    wide = false,
}: {
    match: Match;
    /** Bunga di samping rincian, untuk panel yang lebar. */
    wide?: boolean;
}) {
    const [active, setActive] = useState<FactorKey | null>(null);
    return (
        <div
            className={cn(
                'grid grid-cols-[minmax(0,1fr)] items-center gap-6',
                wide && 'sm:grid-cols-[14rem_minmax(0,1fr)]',
            )}
        >
            <ScoreBloom
                match={match}
                active={active}
                className="mx-auto size-44 sm:size-56"
            />
            <ScoreBreakdown match={match} onActive={setActive} />
        </div>
    );
}

export function ScoreBreakdown({
    match,
    onActive,
}: {
    match: Match;
    onActive?: (key: FactorKey | null) => void;
}) {
    const { t, number } = useI18n();
    const reason = useReason();
    return (
        <ul className="grid gap-1" onPointerLeave={() => onActive?.(null)}>
            {match.factors.map((f, i) => (
                <li
                    key={f.key}
                    onPointerEnter={() => onActive?.(f.key)}
                    className="-mx-3 grid gap-1 rounded-xl px-3 py-2 transition-colors hover:bg-muted"
                >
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
                            className="block h-full animate-grow-x rounded-full"
                            style={
                                {
                                    width: `${f.score * 100}%`,
                                    background: FACTOR_COLOR[f.key],
                                    '--delay': `${i * 80}ms`,
                                } as CSSProperties
                            }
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
    const row = (f: Factor, ok: boolean, index: number) => {
        const Icon = ok ? CircleCheck : CircleAlert;
        return (
            <li
                key={f.key}
                className={cn(
                    'flex gap-2 text-sm',
                    // Di HP cukup satu kelebihan dan satu catatan; sisanya ada di rincian nilai.
                    index > 0 && 'max-sm:hidden',
                )}
            >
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
            {match.strengths.slice(0, good).map((f, i) => row(f, true, i))}
            {match.gaps.slice(0, gaps).map((f, i) => row(f, false, i))}
        </ul>
    );
}
