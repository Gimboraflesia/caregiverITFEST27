import { Link, router } from '@inertiajs/react';
import { GitCompare, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { ScoreReasons, ScoreRing } from '@/components/care/score';
import { VerifyBadge } from '@/components/care/status';
import { Badge, Empty, Page, Photo, Stars } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useCompare } from '@/hooks/use-compare';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { scoreMatch, toRequest } from '@/lib/matching';
import type { Assessment, Passport } from '@/lib/types';
import { compare } from '@/routes';
import { create } from '@/routes/bookings';
import { index, show } from '@/routes/caregivers';

type Props = { caregivers: Passport[]; assessment: Assessment | null };
type Row = {
    label: string;
    cell: (c: Passport) => ReactNode;
    /** Angka yang dibandingkan. Terbesar menang; pakai minus kalau terkecil yang terbaik. */
    value?: (c: Passport) => number;
};

export default function Compare({ caregivers, assessment }: Props) {
    const { t, money, list } = useI18n();
    const { areaName, needName, categoryName } = useReference();
    const { selected, toggle } = useCompare();
    const [shown, setShown] = useState(0);
    const saved = selected.join(',');

    // Dibuka dari menu tanpa pilihan di alamat: pakai pilihan yang tersimpan di browser.
    useEffect(() => {
        if (saved && !new URLSearchParams(location.search).has('ids'))
            router.visit(compare({ query: { ids: saved } }), { replace: true });
    }, [saved]);

    if (caregivers.length === 0)
        return (
            <Page title={t('compare.title')}>
                <Empty
                    icon={GitCompare}
                    title={t('compare.empty')}
                    text={t('compare.emptyText')}
                    action={
                        <Button asChild size="lg">
                            <Link href={index()}>{t('menu.caregivers')}</Link>
                        </Button>
                    }
                />
            </Page>
        );

    const matchOf = (c: Passport) =>
        assessment ? scoreMatch(c, toRequest(assessment)) : null;
    const rows: Row[] = [
        ...(assessment
            ? [
                  {
                      label: t('compare.score'),
                      cell: (c: Passport) => (
                          <ScoreRing match={matchOf(c)!} className="size-16" />
                      ),
                      value: (c: Passport) => matchOf(c)!.total,
                  },
              ]
            : []),
        {
            label: t('compare.rate'),
            cell: (c) => money(c.rate),
            value: (c) => -c.rate,
        },
        ...(assessment
            ? [
                  {
                      label: t('compare.weekly'),
                      cell: (c: Passport) =>
                          money(
                              c.rate *
                                  assessment.hours *
                                  assessment.days.length,
                          ),
                  },
              ]
            : []),
        {
            label: t('compare.rating'),
            cell: (c) => <Stars value={c.rating} reviews={c.reviews} />,
            value: (c) => c.rating,
        },
        {
            label: t('compare.exp'),
            cell: (c) => t('unit.years', { count: c.years_exp }),
            value: (c) => c.years_exp,
        },
        {
            label: t('compare.checks'),
            cell: (c) => <VerifyBadge caregiver={c} />,
        },
        ...(assessment
            ? [
                  {
                      label: t('compare.fit'),
                      cell: (c: Passport) => (
                          <ScoreReasons match={matchOf(c)!} good={3} gaps={2} />
                      ),
                  },
              ]
            : []),
        {
            label: t('factor.category'),
            cell: (c) => list(c.categories.map(categoryName)),
        },
        {
            label: t('passport.skills'),
            cell: (c) => list(c.skills.map(needName)),
        },
        {
            label: t('passport.areas'),
            cell: (c) => list(c.areas.map(areaName)),
        },
        { label: t('compare.style'), cell: (c) => c.style },
    ];
    const isBest = ({ value }: Row, c: Passport) => {
        if (!value || caregivers.length < 2) return false;
        const values = caregivers.map(value);
        const top = Math.max(...values);
        return value(c) === top && values.filter((v) => v === top).length === 1;
    };
    const body = (row: Row, c: Passport) => (
        <div className="grid justify-items-start gap-1.5">
            {row.cell(c)}
            {isBest(row, c) && <Badge tone="good">{t('compare.best')}</Badge>}
        </div>
    );
    const remove = (c: Passport) => {
        if (selected.includes(c.id)) toggle(c.id);
        setShown(0);
        router.visit(
            compare({
                query: {
                    ids: caregivers
                        .filter((other) => other !== c)
                        .map((other) => other.id)
                        .join(','),
                },
            }),
            { preserveScroll: true },
        );
    };
    const head = (c: Passport) => (
        <div className="grid justify-items-start gap-3">
            <div className="flex w-full items-start justify-between gap-2">
                <Photo
                    name={c.display_name}
                    src={c.photo_url}
                    className="size-16 text-lg"
                />
                <button
                    type="button"
                    onClick={() => remove(c)}
                    aria-label={t('form.remove', { item: c.display_name })}
                    className="grid size-11 place-items-center rounded-full hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
                >
                    <X className="size-5" aria-hidden />
                </button>
            </div>
            <Link
                href={show(c.id)}
                className="text-lg font-bold hover:underline"
            >
                {c.display_name}
            </Link>
            <Button asChild>
                <Link href={create(c.id)}>{t('book.short')}</Link>
            </Button>
        </div>
    );
    const current = caregivers[shown] ?? caregivers[0]!;

    return (
        <Page
            title={t('compare.title')}
            description={t('compare.text')}
            actions={
                <Button asChild variant="outline">
                    <Link href={index()}>{t('menu.caregivers')}</Link>
                </Button>
            }
        >
            <div className="hidden overflow-hidden rounded-2xl bg-card shadow-card md:block">
                <table className="w-full table-fixed text-left align-top">
                    <thead>
                        <tr>
                            <th className="w-36 p-4 lg:w-44" />
                            {caregivers.map((c) => (
                                <th
                                    key={c.id}
                                    scope="col"
                                    className="border-l p-4 align-top font-normal"
                                >
                                    {head(c)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.label} className="border-t">
                                <th
                                    scope="row"
                                    className="p-4 align-top text-sm font-semibold"
                                >
                                    {row.label}
                                </th>
                                {caregivers.map((c) => (
                                    <td
                                        key={c.id}
                                        className="border-l p-4 align-top text-sm"
                                    >
                                        {body(row, c)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:hidden">
                <div
                    role="group"
                    aria-label={t('compare.pick')}
                    className="flex gap-2"
                >
                    {caregivers.map((c, i) => (
                        <button
                            key={c.id}
                            type="button"
                            aria-pressed={c === current}
                            onClick={() => setShown(i)}
                            className="grid min-w-0 flex-1 justify-items-center gap-1.5 rounded-2xl bg-card p-3 text-sm font-semibold shadow-card focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-primary aria-pressed:bg-primary/10"
                        >
                            <Photo name={c.display_name} src={c.photo_url} />
                            <span className="[overflow-wrap:anywhere]">
                                {c.display_name.split(' ')[0]}
                            </span>
                        </button>
                    ))}
                </div>
                <div className="rounded-2xl bg-card shadow-card">
                    <div className="p-4">{head(current)}</div>
                    <dl>
                        {rows.map((row) => (
                            <div
                                key={row.label}
                                className="grid gap-1 border-t p-4"
                            >
                                <dt className="text-sm font-semibold">
                                    {row.label}
                                </dt>
                                <dd>{body(row, current)}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
            {assessment && (
                <p className="text-sm text-muted-foreground">
                    {t('compare.weeklyNote')} {t('score.note')}
                </p>
            )}
        </Page>
    );
}
