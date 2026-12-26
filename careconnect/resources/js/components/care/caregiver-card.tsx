import { Link, usePage } from '@inertiajs/react';
import { Check, ChevronDown, GitCompare, MapPin } from 'lucide-react';
import {
    ScoreBreakdown,
    ScoreReasons,
    ScoreBloom,
} from '@/components/care/score';
import { VerifyBadge } from '@/components/care/status';
import { Badge, Photo, Stars } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useCompare } from '@/hooks/use-compare';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { Match } from '@/lib/matching';
import type { Caregiver } from '@/lib/types';
import { compare } from '@/routes';
import { create } from '@/routes/bookings';
import { show } from '@/routes/caregivers';

export function CompareButton({ id }: { id: number }) {
    const { t } = useI18n();
    const { selected, full, toggle } = useCompare();
    const on = selected.includes(id);
    const Icon = on ? Check : GitCompare;
    return (
        <Button
            type="button"
            variant={on ? 'secondary' : 'outline'}
            aria-pressed={on}
            disabled={full && !on}
            title={full && !on ? t('compare.full') : undefined}
            onClick={() => toggle(id)}
        >
            <Icon aria-hidden />
            {t(on ? 'compare.added' : 'compare.add')}
        </Button>
    );
}

/** Foto pendamping. Bunga skornya menempel di sudut, dan fotonya ikut bergerak ke halaman profil. */
export function CaregiverPortrait({
    caregiver: c,
    match,
    className,
    bloomClass = '-right-4 -bottom-4',
}: {
    caregiver: Caregiver;
    match?: Match | null;
    className?: string;
    bloomClass?: string;
}) {
    return (
        <span
            className={cn('relative block h-32 w-26 shrink-0', className)}
            style={{ viewTransitionName: `caregiver-${c.id}` }}
        >
            <span className="block size-full overflow-hidden rounded-t-full rounded-b-3xl">
                <Photo
                    name={c.display_name}
                    src={c.photo_url}
                    className="size-full rounded-none text-3xl transition-[scale] duration-500 ease-out group-hover/card:scale-106"
                />
            </span>
            {match && (
                <ScoreBloom
                    match={match}
                    className={cn(
                        'absolute drop-shadow-[0_4px_8px_rgb(12_27_58/0.25)]',
                        bloomClass,
                    )}
                />
            )}
        </span>
    );
}

export function CaregiverCard({
    caregiver: c,
    match,
}: {
    caregiver: Caregiver;
    match?: Match;
}) {
    const { t, money, list } = useI18n();
    const { areaName, categoryName } = useReference();
    const isFamily = usePage().props.auth.user?.role === 'seeker';

    return (
        <article className="group/card flex min-w-0 card-lift flex-col gap-4 rounded-3xl bg-card p-5 shadow-card">
            <div className="flex items-start gap-5">
                <CaregiverPortrait caregiver={c} match={match} />
                <div className="grid min-w-0 flex-1 gap-2">
                    <h2 className="text-xl leading-tight font-extrabold tracking-tight">
                        <Link
                            href={show(c.id)}
                            viewTransition
                            className="hover:underline focus-visible:underline"
                        >
                            {c.display_name}
                        </Link>
                    </h2>
                    <Stars value={c.rating} reviews={c.reviews} />
                    <p className="text-sm text-muted-foreground">
                        {c.headline}
                    </p>
                </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
                {match && (
                    <Badge
                        tone={match.band === 'partial' ? 'neutral' : 'brand'}
                    >
                        {t(`score.band.${match.band}`)}
                    </Badge>
                )}
                <VerifyBadge caregiver={c} />
                {c.categories.map((id) => (
                    <Badge key={id}>{categoryName(id)}</Badge>
                ))}
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p>
                    <span className="text-lg font-extrabold tabular-nums">
                        {money(c.rate)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                        {' '}
                        {t('unit.perHour')}
                    </span>
                </p>
                <p className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="size-4 shrink-0" aria-hidden />
                    {list(c.areas.map(areaName))}
                </p>
            </div>
            {match && (
                <>
                    <ScoreReasons match={match} />
                    <details className="group">
                        <summary className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-md text-sm font-semibold text-primary focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none">
                            {t('score.why', { total: match.total })}
                            <ChevronDown
                                className="size-4 transition-transform group-open:rotate-180"
                                aria-hidden
                            />
                        </summary>
                        <div className="pt-2">
                            <ScoreBreakdown match={match} />
                        </div>
                    </details>
                </>
            )}
            <div className="mt-auto flex flex-wrap gap-2">
                {isFamily && (
                    <Button asChild>
                        <Link href={create(c.id)}>{t('book.short')}</Link>
                    </Button>
                )}
                <Button asChild variant="outline">
                    <Link href={show(c.id)} viewTransition>
                        {t('passport.open')}
                    </Link>
                </Button>
                {isFamily && <CompareButton id={c.id} />}
            </div>
        </article>
    );
}

/** Menempel di bawah layar selama ada pendamping yang dipilih. */
export function CompareBar() {
    const { t } = useI18n();
    const { selected, clear } = useCompare();
    const isFamily = usePage().props.auth.user?.role === 'seeker';
    if (!isFamily || selected.length === 0) return null;

    return (
        <div
            role="region"
            aria-label={t('compare.title')}
            className="fixed inset-x-4 bottom-26 z-30 mx-auto flex max-w-md animate-in flex-wrap items-center justify-between gap-2 rounded-2xl bg-foreground p-3 pl-5 text-background shadow-float duration-300 slide-in-from-bottom-8 motion-reduce:animate-none lg:bottom-6 print:hidden"
        >
            <p className="text-sm font-semibold" aria-live="polite">
                {t('compare.count', { count: selected.length })}
            </p>
            <div className="flex gap-2">
                <Button
                    type="button"
                    variant="ghost"
                    onClick={clear}
                    className="text-background hover:bg-background/15 hover:text-background"
                >
                    {t('compare.clear')}
                </Button>
                {selected.length > 1 && (
                    <Button asChild>
                        <Link
                            href={compare({
                                query: { ids: selected.join(',') },
                            })}
                        >
                            {t('compare.open')}
                        </Link>
                    </Button>
                )}
            </div>
        </div>
    );
}
