import { useId, useState } from 'react';
import { Bloom } from '@/components/care/bloom';
import { petals } from '@/components/care/score';
import { Card } from '@/components/ui/card';
import { useInView } from '@/hooks/use-in-view';
import { useI18n } from '@/i18n';
import { scoreMatch } from '@/lib/matching';
import type { MatchCaregiver, MatchRequest } from '@/lib/types';
import { cn } from '@/lib/utils';

/** Pendamping fiktif. Skornya dihitung dengan rumus yang sama seperti hasil asli. */
const CAREGIVER: MatchCaregiver = {
    skills: ['mobility', 'medication', 'meals', 'hygiene', 'dementia'],
    categories: ['elderly', 'recovery'],
    areas: ['tebet', 'menteng'],
    availability: {
        mon: ['morning'],
        tue: ['morning'],
        wed: ['morning'],
        thu: ['morning'],
        fri: ['morning'],
    },
    rate: 90_000,
};
const REQUEST: MatchRequest = {
    category: 'elderly',
    needs: [],
    days: ['mon', 'tue', 'wed', 'thu', 'fri'],
    shifts: ['morning'],
    area: 'tebet',
    budgetMax: 0,
};
const NEEDS = ['mobility', 'medication', 'dementia', 'meals', 'night'] as const;
const BARS = {
    needs: 'bg-chart-1',
    category: 'bg-chart-2',
    schedule: 'bg-chart-3',
    location: 'bg-chart-4',
    budget: 'bg-chart-5',
} as const;

export function ScoreDemo() {
    const { t, money } = useI18n();
    const { ref, inView } = useInView<HTMLDivElement>();
    const budgetId = useId();
    const [needs, setNeeds] = useState<string[]>([...NEEDS]);
    const [budgetMax, setBudgetMax] = useState(80_000);
    const match = scoreMatch(CAREGIVER, { ...REQUEST, needs, budgetMax });

    const toggle = (need: string) =>
        setNeeds((current) =>
            current.includes(need)
                ? current.filter((item) => item !== need)
                : [...current, need],
        );

    return (
        <Card ref={ref} className="sm:p-8">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 max-sm:justify-center max-sm:text-center">
                <output
                    className="block"
                    aria-label={t('home.score.result', {
                        total: String(match.total),
                    })}
                >
                    <Bloom
                        key={String(inView)}
                        values={inView ? petals(match) : {}}
                        center={match.total}
                        className="size-48 sm:size-56"
                    />
                </output>
                <div>
                    <p className="text-xl font-extrabold">Ratna Wulandari</p>
                    <p className="text-muted-foreground">
                        {t('home.score.person')}
                    </p>
                    <p className="mt-1 font-bold text-primary">
                        {t(`home.score.band.${match.band}`)}
                    </p>
                </div>
            </div>

            <fieldset className="mt-6">
                <legend className="font-bold">
                    {t('home.score.needsAsk')}
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                    {NEEDS.map((need) => (
                        <label
                            key={need}
                            className="cursor-pointer rounded-full border-[1.5px] border-input px-4 py-2 text-sm font-bold transition-colors select-none has-checked:border-primary has-checked:bg-secondary has-checked:text-secondary-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
                        >
                            <input
                                type="checkbox"
                                className="sr-only"
                                checked={needs.includes(need)}
                                onChange={() => toggle(need)}
                            />
                            {t(`home.score.need.${need}`)}
                        </label>
                    ))}
                </div>
            </fieldset>

            <div className="mt-6">
                <label
                    htmlFor={budgetId}
                    className="flex flex-wrap justify-between gap-x-4 font-bold"
                >
                    {t('home.score.budgetAsk')}
                    <span className="tabular-nums">
                        {t('home.score.perHour', { rate: money(budgetMax) })}
                    </span>
                </label>
                <input
                    id={budgetId}
                    type="range"
                    min={50_000}
                    max={120_000}
                    step={5_000}
                    value={budgetMax}
                    aria-valuetext={money(budgetMax)}
                    onChange={(event) =>
                        setBudgetMax(Number(event.target.value))
                    }
                    className="mt-2 h-8 w-full cursor-pointer accent-primary"
                />
            </div>

            <dl className="mt-5 grid gap-3 border-t pt-5">
                {match.factors.map((factor) => {
                    const points = Math.round(factor.weight * factor.score);

                    return (
                        <div
                            key={factor.key}
                            className="grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-3 text-sm"
                        >
                            <dt className="font-bold">
                                {t(`home.score.factor.${factor.key}`)}
                            </dt>
                            <dd className="contents">
                                <span className="h-2.5 overflow-hidden rounded-full bg-muted">
                                    <span
                                        className={cn(
                                            'block h-full origin-left rounded-full transition-transform duration-700 ease-out',
                                            BARS[factor.key],
                                        )}
                                        style={{
                                            transform: `scaleX(${inView ? factor.score : 0})`,
                                        }}
                                    />
                                </span>
                                <span className="text-right font-bold tabular-nums">
                                    {points}/{factor.weight}
                                </span>
                            </dd>
                        </div>
                    );
                })}
            </dl>
        </Card>
    );
}
