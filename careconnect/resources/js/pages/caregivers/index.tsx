import { Link } from '@inertiajs/react';
import { SearchX, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { CaregiverCard, CompareBar } from '@/components/care/caregiver-card';
import { SelectField, TextField } from '@/components/care/form';
import { verificationLevel } from '@/components/care/status';
import { Empty, Notice, Page } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { scoreMatch, toRequest } from '@/lib/matching';
import {
    WEEKDAYS,
    type Assessment,
    type Caregiver,
    type Weekday,
} from '@/lib/types';
import { edit } from '@/routes/assessment';
import { usePage } from '@inertiajs/react';

type Props = { caregivers: Caregiver[]; assessment: Assessment | null };

const NONE = {
    q: '',
    category: '',
    area: '',
    day: '',
    maxRate: '',
    minRating: '',
    verified: '',
};
const SORTS = ['match', 'rating', 'rate', 'exp'] as const;
type Sort = (typeof SORTS)[number];

export default function Caregivers({ caregivers, assessment }: Props) {
    const { t, money, number } = useI18n();
    const { areas, categories, categoryName, needName } = useReference();
    const page = usePage();
    const isFamily = page.props.auth.user?.role === 'seeker';
    const [filter, setFilter] = useState(() => ({
        ...NONE,
        category:
            new URLSearchParams(page.url.split('?')[1]).get('category') ?? '',
    }));
    const [sort, setSort] = useState<Sort>(assessment ? 'match' : 'rating');
    const [open, setOpen] = useState(false);
    const active = Object.values(filter).filter(Boolean).length;
    const set = (name: keyof typeof NONE) => ({
        name,
        value: filter[name],
        onChange: (e: { target: { value: string } }) =>
            setFilter({ ...filter, [name]: e.target.value }),
    });

    const q = filter.q.trim().toLowerCase();
    const rows = caregivers
        .filter(
            (c) =>
                (!q ||
                    [
                        c.display_name,
                        c.headline,
                        ...c.skills.map(needName),
                        ...c.categories.map(categoryName),
                    ]
                        .join(' ')
                        .toLowerCase()
                        .includes(q)) &&
                (!filter.category || c.categories.includes(filter.category)) &&
                (!filter.area || c.areas.includes(filter.area)) &&
                (!filter.day ||
                    c.availability[filter.day as Weekday]?.length) &&
                (!filter.maxRate || c.rate <= Number(filter.maxRate)) &&
                (!filter.minRating || c.rating >= Number(filter.minRating)) &&
                (!filter.verified ||
                    ['full', 'verified'].includes(verificationLevel(c))),
        )
        .map((caregiver) => ({
            caregiver,
            match: assessment
                ? scoreMatch(caregiver, toRequest(assessment))
                : undefined,
        }))
        .sort((a, b) => {
            const by: Record<Sort, number> = {
                match: (b.match?.total ?? 0) - (a.match?.total ?? 0),
                rating: b.caregiver.rating - a.caregiver.rating,
                rate: a.caregiver.rate - b.caregiver.rate,
                exp: b.caregiver.years_exp - a.caregiver.years_exp,
            };
            return by[sort] || b.caregiver.rating - a.caregiver.rating;
        });

    return (
        <Page title={t('menu.caregivers')} description={t('explore.text')}>
            {isFamily && !assessment && (
                <Notice
                    action={
                        <Button asChild>
                            <Link href={edit()}>
                                {t('explore.assessAction')}
                            </Link>
                        </Button>
                    }
                >
                    {t('explore.assess')}
                </Notice>
            )}
            <section
                aria-label={t('explore.filters')}
                className="grid gap-4 rounded-2xl bg-card p-4 shadow-card md:p-5"
            >
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 max-[22rem]:grid-cols-[minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_13rem_auto]">
                    <div className="max-sm:col-span-full">
                        <TextField
                            type="search"
                            label={t('explore.search')}
                            {...set('q')}
                        />
                    </div>
                    <SelectField
                        name="sort"
                        label={t('explore.sort')}
                        value={sort}
                        onChange={(e) => setSort(e.target.value as Sort)}
                        options={SORTS.filter(
                            (s) => s !== 'match' || assessment,
                        ).map((s) => ({
                            value: s,
                            label: t(`explore.sort.${s}`),
                        }))}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        className="h-11"
                        aria-expanded={open}
                        aria-controls="filters"
                        onClick={() => setOpen(!open)}
                    >
                        <SlidersHorizontal aria-hidden />
                        {t('explore.filters')}
                        {active > 0 && ` (${active})`}
                    </Button>
                </div>
                <div
                    id="filters"
                    hidden={!open}
                    className="grid animate-in grid-cols-[minmax(0,1fr)] gap-4 duration-200 fade-in-0 slide-in-from-top-1 motion-reduce:animate-none sm:grid-cols-2 lg:grid-cols-3 [&[hidden]]:hidden"
                >
                    <SelectField
                        label={t('factor.category')}
                        empty={t('form.any')}
                        options={categories
                            .filter((c) => c.active)
                            .map((c) => ({
                                value: c.id,
                                label: categoryName(c.id),
                            }))}
                        {...set('category')}
                    />
                    <SelectField
                        label={t('factor.location')}
                        empty={t('form.any')}
                        options={areas.map((a) => ({
                            value: a.id,
                            label: a.name,
                        }))}
                        {...set('area')}
                    />
                    <SelectField
                        label={t('explore.day')}
                        empty={t('form.any')}
                        options={WEEKDAYS.map((d) => ({
                            value: d,
                            label: t(`day.${d}`),
                        }))}
                        {...set('day')}
                    />
                    <SelectField
                        label={t('explore.maxRate')}
                        empty={t('form.any')}
                        options={[60, 80, 100, 120].map((n) => ({
                            value: String(n * 1000),
                            label: money(n * 1000),
                        }))}
                        {...set('maxRate')}
                    />
                    <SelectField
                        label={t('explore.minRating')}
                        empty={t('form.any')}
                        options={[4.5, 4.7, 4.9].map((n) => ({
                            value: String(n),
                            label: t('matches.minOption', { score: number(n) }),
                        }))}
                        {...set('minRating')}
                    />
                    <SelectField
                        label={t('compare.checks')}
                        empty={t('form.any')}
                        options={[{ value: '1', label: t('explore.verified') }]}
                        {...set('verified')}
                    />
                </div>
            </section>
            <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
                <p aria-live="polite" className="font-semibold">
                    {t('explore.found', { count: rows.length })}
                </p>
                {active > 0 && (
                    <Button variant="ghost" onClick={() => setFilter(NONE)}>
                        {t('explore.reset')}
                    </Button>
                )}
            </div>
            {rows.length === 0 ? (
                <Empty
                    icon={SearchX}
                    title={t('explore.none')}
                    text={t('explore.noneText')}
                />
            ) : (
                <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
                    {rows.map((row) => (
                        <CaregiverCard key={row.caregiver.id} {...row} />
                    ))}
                </div>
            )}
            <CompareBar />
        </Page>
    );
}
