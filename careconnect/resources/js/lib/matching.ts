import type {
    Assessment,
    MatchCaregiver,
    MatchRequest,
    Weekday,
} from './types.ts';

/** Bobot berjumlah 100. Sama dengan js/matching.js di versi lama. */
export const WEIGHTS = {
    needs: 35,
    category: 20,
    schedule: 15,
    location: 20,
    budget: 10,
} as const;
export type FactorKey = keyof typeof WEIGHTS;

/** Alasan berupa data, bukan kalimat, supaya bisa ditampilkan dalam ID maupun EN. */
export type Reason =
    | { code: 'needs.all' | 'needs.some'; have: string[]; missing: string[] }
    | {
          code: 'category.main' | 'category.related' | 'category.none';
          category: string;
      }
    | { code: 'schedule.full' | 'schedule.partial' }
    | { code: 'schedule.missingDays'; days: Weekday[] }
    | { code: 'location.served' | 'location.other'; area: string }
    | {
          code: 'budget.within' | 'budget.slightlyOver' | 'budget.over';
          rate: number;
          budget: number;
      }
    | {
          code:
              | 'needs.unset'
              | 'category.unset'
              | 'schedule.unset'
              | 'location.unset'
              | 'budget.unset';
      };

export interface Factor {
    key: FactorKey;
    weight: number;
    score: number;
    ok: boolean;
    reason: Reason;
}
export type Band = 'strong' | 'good' | 'partial';
export interface Match {
    total: number;
    band: Band;
    factors: Factor[];
    strengths: Factor[];
    gaps: Factor[];
}

const RELATED: Record<string, string[]> = {
    elderly: ['recovery', 'companion'],
    recovery: ['elderly'],
    companion: ['elderly'],
    child: ['special'],
    special: ['child'],
};

type Result = Pick<Factor, 'score' | 'ok' | 'reason'>;

function scoreNeeds(cg: MatchCaregiver, { needs }: MatchRequest): Result {
    if (!needs.length)
        return { score: 0.6, ok: true, reason: { code: 'needs.unset' } };
    const have = needs.filter((n) => cg.skills.includes(n));
    const missing = needs.filter((n) => !cg.skills.includes(n));
    return {
        score: have.length / needs.length,
        ok: !missing.length,
        reason: {
            code: missing.length ? 'needs.some' : 'needs.all',
            have,
            missing,
        },
    };
}

function scoreCategory(cg: MatchCaregiver, { category }: MatchRequest): Result {
    if (!category)
        return { score: 0.6, ok: true, reason: { code: 'category.unset' } };
    if (cg.categories.includes(category))
        return {
            score: 1,
            ok: true,
            reason: { code: 'category.main', category },
        };
    if (RELATED[category]?.some((r) => cg.categories.includes(r)))
        return {
            score: 0.4,
            ok: false,
            reason: { code: 'category.related', category },
        };
    return { score: 0, ok: false, reason: { code: 'category.none', category } };
}

function scoreSchedule(
    cg: MatchCaregiver,
    { days, shifts }: MatchRequest,
): Result {
    if (!days.length || !shifts.length)
        return { score: 0.6, ok: true, reason: { code: 'schedule.unset' } };
    const covered = days.map(
        (d) => shifts.filter((s) => cg.availability[d]?.includes(s)).length,
    );
    const total = days.length * shifts.length;
    const hit = covered.reduce((a, b) => a + b, 0);
    const missingDays = days.filter((_, i) => !covered[i]);
    const reason: Reason =
        hit === total
            ? { code: 'schedule.full' }
            : missingDays.length
              ? { code: 'schedule.missingDays', days: missingDays }
              : { code: 'schedule.partial' };
    return { score: hit / total, ok: hit === total, reason };
}

function scoreLocation(cg: MatchCaregiver, { area }: MatchRequest): Result {
    if (!area)
        return { score: 0.7, ok: true, reason: { code: 'location.unset' } };
    return cg.areas.includes(area)
        ? { score: 1, ok: true, reason: { code: 'location.served', area } }
        : { score: 0.3, ok: false, reason: { code: 'location.other', area } };
}

function scoreBudget(
    { rate }: MatchCaregiver,
    { budgetMax: budget }: MatchRequest,
): Result {
    if (!budget)
        return { score: 1, ok: true, reason: { code: 'budget.unset' } };
    if (rate <= budget)
        return {
            score: 1,
            ok: true,
            reason: { code: 'budget.within', rate, budget },
        };
    if (rate <= budget * 1.15)
        return {
            score: 0.6,
            ok: false,
            reason: { code: 'budget.slightlyOver', rate, budget },
        };
    return {
        score: rate <= budget * 1.3 ? 0.3 : 0,
        ok: false,
        reason: { code: 'budget.over', rate, budget },
    };
}

const SCORERS: Record<
    FactorKey,
    (cg: MatchCaregiver, r: MatchRequest) => Result
> = {
    needs: scoreNeeds,
    category: scoreCategory,
    schedule: scoreSchedule,
    location: scoreLocation,
    budget: scoreBudget,
};

export function scoreMatch(cg: MatchCaregiver, request: MatchRequest): Match {
    const factors = (Object.keys(WEIGHTS) as FactorKey[]).map((key) => ({
        key,
        weight: WEIGHTS[key],
        ...SCORERS[key](cg, request),
    }));
    const total = Math.round(
        factors.reduce((sum, f) => sum + f.weight * f.score, 0),
    );
    return {
        total,
        band: total >= 80 ? 'strong' : total >= 65 ? 'good' : 'partial',
        factors,
        strengths: factors.filter(
            (f) => f.ok && f.score >= 0.8 && !f.reason.code.endsWith('.unset'),
        ),
        gaps: factors.filter((f) => !f.ok),
    };
}

/** Asesmen yang tersimpan ditulis ulang ke bentuk yang dipakai penilaian. */
export const toRequest = (a: Assessment): MatchRequest => ({
    category: a.category_id,
    needs: a.needs,
    days: a.days,
    shifts: a.shifts,
    area: a.area_id ?? '',
    budgetMax: a.budget_max,
});

export const rank = <T extends MatchCaregiver>(
    caregivers: T[],
    assessment: Assessment,
) =>
    caregivers
        .map((caregiver) => ({
            caregiver,
            match: scoreMatch(caregiver, toRequest(assessment)),
        }))
        .sort((a, b) => b.match.total - a.match.total);
