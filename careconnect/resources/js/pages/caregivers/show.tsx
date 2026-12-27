import { Link, usePage } from '@inertiajs/react';
import { Award, Check, Quote, X } from 'lucide-react';
import { AvailabilityGrid } from '@/components/care/availability-grid';
import {
    CaregiverPortrait,
    CompareBar,
    CompareButton,
} from '@/components/care/caregiver-card';
import { ScoreDetail } from '@/components/care/score';
import { CheckBadge, VerifyBadge } from '@/components/care/status';
import { Badge, Facts, Notice, Page, Panel, Stars } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useReference } from '@/hooks/use-reference';
import { useI18n, type TextKey } from '@/i18n';
import { scoreMatch, toRequest } from '@/lib/matching';
import { CHECK_KINDS, type Assessment, type Passport } from '@/lib/types';
import { create } from '@/routes/bookings';
import { index } from '@/routes/caregivers';

type Props = { caregiver: Passport; assessment: Assessment | null };

export default function CaregiverPassport({ caregiver: c, assessment }: Props) {
    const { t, money, list, date } = useI18n();
    const { areaName, needName, categoryName } = useReference();
    const isFamily = usePage().props.auth.user?.role === 'seeker';
    const match = assessment && scoreMatch(c, toRequest(assessment));
    const actions = isFamily && c.listed && (
        <div className="flex flex-wrap gap-2">
            <Button asChild size="lg" className="max-lg:hidden">
                <Link href={create(c.id)}>{t('book.short')}</Link>
            </Button>
            <CompareButton id={c.id} />
        </div>
    );

    return (
        <Page
            bare
            title={c.display_name}
            back={{ href: index(), label: t('passport.back') }}
        >
            {!c.listed && <Notice tone="warn">{t('passport.unlisted')}</Notice>}
            <Panel className="relative isolate flex flex-wrap items-center gap-x-10 gap-y-6 overflow-hidden rounded-4xl md:p-8">
                <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 -z-10 w-1/2 rounded-r-full bg-secondary max-sm:h-40 max-sm:w-full max-sm:rounded-t-none max-sm:rounded-b-[50%] sm:w-52"
                />
                <CaregiverPortrait
                    caregiver={c}
                    match={match}
                    className="h-64 w-52 max-sm:mx-auto max-sm:h-48 max-sm:w-40"
                    bloomClass="-right-10 -bottom-3 size-32 max-sm:size-26"
                />
                <div className="grid min-w-0 flex-1 basis-64 gap-3 max-sm:justify-items-center max-sm:text-center">
                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
                        {c.display_name}
                    </h1>
                    <p className="max-w-lg text-pretty text-muted-foreground sm:text-lg">
                        {c.headline}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 max-sm:justify-center">
                        <Stars value={c.rating} reviews={c.reviews} />
                        <VerifyBadge caregiver={c} />
                    </div>
                    <p className={actions ? 'max-lg:hidden' : undefined}>
                        <span className="text-4xl font-extrabold tracking-tight tabular-nums">
                            {money(c.rate)}
                        </span>{' '}
                        <span className="text-muted-foreground">
                            {t('unit.perHour')}
                        </span>
                    </p>
                    {actions}
                </div>
            </Panel>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
                    <Panel title={t('passport.about')}>
                        <p className="mb-5 max-w-prose leading-relaxed whitespace-pre-line">
                            {c.bio}
                        </p>
                        <Facts
                            rows={[
                                [
                                    t('compare.exp'),
                                    t('unit.years', { count: c.years_exp }),
                                ],
                                [
                                    t('factor.category'),
                                    list(c.categories.map(categoryName)),
                                ],
                                [
                                    t('passport.areas'),
                                    list(c.areas.map(areaName)),
                                ],
                                [
                                    t('passport.languages'),
                                    list(
                                        c.languages.map((l) =>
                                            t(`language.${l}` as TextKey),
                                        ),
                                    ),
                                ],
                            ]}
                        />
                    </Panel>
                    <Panel title={t('passport.skills')}>
                        <ul className="flex flex-wrap gap-2">
                            {c.skills.map((id) => (
                                <li key={id}>
                                    <Badge
                                        tone={
                                            assessment?.needs.includes(id)
                                                ? 'brand'
                                                : 'neutral'
                                        }
                                        icon={
                                            assessment?.needs.includes(id)
                                                ? Check
                                                : undefined
                                        }
                                    >
                                        {needName(id)}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    </Panel>
                    {(c.style || c.communication) && (
                        <Panel title={t('passport.howIWork')}>
                            <Facts
                                rows={[
                                    [t('passport.style'), c.style],
                                    [
                                        t('passport.communication'),
                                        c.communication,
                                    ],
                                ]}
                            />
                        </Panel>
                    )}
                    {c.routine.length > 0 && (
                        <Panel title={t('passport.routine')}>
                            <ol className="grid gap-3">
                                {c.routine.map((step, i) => (
                                    <li key={step} className="flex gap-3">
                                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                                            {i + 1}
                                        </span>
                                        <span className="pt-0.5">{step}</span>
                                    </li>
                                ))}
                            </ol>
                        </Panel>
                    )}
                    {c.boundaries.length > 0 && (
                        <Panel title={t('passport.boundaries')}>
                            <ul className="grid gap-2">
                                {c.boundaries.map((item) => (
                                    <li key={item} className="flex gap-2">
                                        <X
                                            className="mt-1 size-4 shrink-0 text-muted-foreground"
                                            aria-hidden
                                        />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    )}
                    {c.refs.length > 0 && (
                        <Panel title={t('passport.refs')}>
                            <p className="mb-4 text-sm text-muted-foreground">
                                {t('passport.refsNote')}
                            </p>
                            <ul className="grid gap-4">
                                {c.refs.map(([who, text]) => (
                                    <li key={who} className="flex gap-3">
                                        <Quote
                                            className="mt-1 size-4 shrink-0 text-primary"
                                            aria-hidden
                                        />
                                        <div>
                                            <p>{text}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {who}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    )}
                    {c.recent_reviews.length > 0 && (
                        <Panel title={t('passport.reviews')}>
                            {c.accuracy > 0 && (
                                <p className="mb-4 text-sm text-muted-foreground">
                                    {t('passport.accuracy', {
                                        count: c.accuracy,
                                    })}
                                </p>
                            )}
                            <ul className="grid gap-5">
                                {c.recent_reviews.map((r) => (
                                    <li key={r.id} className="grid gap-1">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <strong>{r.author}</strong>
                                            <Stars value={r.stars} />
                                            <time className="text-sm text-muted-foreground">
                                                {date(r.created_at)}
                                            </time>
                                        </div>
                                        <p>{r.comment}</p>
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    )}
                </div>
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
                    {match && (
                        <Panel title={t('score.title')}>
                            <ScoreDetail match={match} />
                            <p className="mt-4 text-sm text-muted-foreground">
                                {t('score.note')}
                            </p>
                        </Panel>
                    )}
                    <Panel title={t('field.availability')}>
                        <AvailabilityGrid value={c.availability} />
                    </Panel>
                    <Panel title={t('passport.checks')}>
                        <ul className="grid gap-4">
                            {CHECK_KINDS.map((kind) => (
                                <li key={kind} className="grid gap-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-semibold">
                                            {t(`check.${kind}`)}
                                        </span>
                                        <CheckBadge
                                            status={c.checks[kind] ?? 'none'}
                                        />
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        {t(`checkText.${kind}`)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </Panel>
                    {c.certs.length > 0 && (
                        <Panel title={t('passport.certs')}>
                            <ul className="grid gap-3">
                                {c.certs.map(([name, issuer, year]) => (
                                    <li key={name} className="flex gap-3">
                                        <Award
                                            className="mt-0.5 size-5 shrink-0 text-primary"
                                            aria-hidden
                                        />
                                        <div>
                                            <p className="font-semibold">
                                                {name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {issuer}, {year}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    )}
                </div>
            </div>
            {!c.has_account && (
                <p className="text-sm text-muted-foreground">
                    {t('passport.demo')}
                </p>
            )}
            {actions && <div aria-hidden className="h-12 lg:hidden" />}
            {actions && (
                <div className="fixed inset-x-4 bottom-26 z-30 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-card p-2.5 pl-4 shadow-float lg:hidden print:hidden">
                    <p className="grid leading-tight">
                        <span className="text-lg font-extrabold tabular-nums">
                            {money(c.rate)}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            {t('unit.perHour')}
                        </span>
                    </p>
                    <Button asChild className="flex-1">
                        <Link href={create(c.id)}>{t('book.short')}</Link>
                    </Button>
                </div>
            )}
            <CompareBar raised={Boolean(actions)} />
        </Page>
    );
}
