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

export function CompareButton({
    id,
    compact = false,
}: {
    id: number;
    /** Hanya ikon di HP, supaya sebaris dengan tombol lain. */
    compact?: boolean;
}) {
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
            title={t(
                on ? 'compare.added' : full ? 'compare.full' : 'compare.add',
            )}
            onClick={() => toggle(id)}
            className={compact ? 'max-sm:size-11 max-sm:p-0' : undefined}
        >
            <Icon aria-hidden />
            <span className={compact ? 'max-sm:sr-only' : undefined}>
                {t(on ? 'compare.added' : 'compare.add')}
            </span>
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
                        'absolute drop-shadow-[0_4px_8px_rgb(58_32_16/0.25)]',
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
        <article className="group/card flex min-w-0 card-lift flex-col gap-3 rounded-3xl bg-card p-4 shadow-card sm:gap-4 sm:p-5">
            <div className="flex items-start gap-4 sm:gap-5">
                <CaregiverPortrait
                    caregiver={c}
                    match={match}
                    className="max-sm:h-27 max-sm:w-22"
                    bloomClass="-right-4 -bottom-4 max-sm:-right-3 max-sm:-bottom-3 max-sm:size-16"
                />
                <div className="grid min-w-0 flex-1 gap-1.5 sm:gap-2">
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
                    <p className="text-sm text-muted-foreground max-sm:line-clamp-2">
                        {c.headline}
                    </p>
                </div>
            </div>
            <div className="flex flex-wrap gap-1.5 max-sm:mt-1">
                {match && (
                    <Badge
                        tone={match.band === 'partial' ? 'neutral' : 'brand'}
                    >
                        {t(`score.band.${match.band}`)}
                    </Badge>
                )}
                <VerifyBadge caregiver={c} />
                {c.categories.map((id) => (
                    <span key={id} className="max-sm:hidden">
                        <Badge>{categoryName(id)}</Badge>
                    </span>
                ))}
            </div>
            <div className="flex items-baseline justify-between gap-x-4 gap-y-1 sm:flex-wrap">
                <p className="shrink-0">
                    <span className="text-lg font-extrabold tabular-nums">
                        {money(c.rate)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                        {' '}
                        {t('unit.perHour')}
                    </span>
                </p>
                <p className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="size-4 shrink-0" aria-hidden />
                    <span className="max-sm:truncate">
                        {list(c.areas.map(areaName))}
                    </span>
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
            <div className="mt-auto flex gap-2 sm:flex-wrap">
                {isFamily && (
                    <Button asChild className="max-sm:flex-1">
                        <Link href={create(c.id)}>{t('book.short')}</Link>
                    </Button>
                )}
                <Button asChild variant="outline" className="max-sm:flex-1">
                    <Link href={show(c.id)} viewTransition>
                        {t('passport.open')}
                    </Link>
                </Button>
                {isFamily && <CompareButton id={c.id} compact />}
            </div>
        </article>
    );
}

/** Menempel di bawah layar selama ada pendamping yang dipilih. `raised` memberi tempat untuk bilah lain di HP. */
export function CompareBar({ raised = false }: { raised?: boolean }) {
    const { t } = useI18n();
    const { selected, clear } = useCompare();
    const isFamily = usePage().props.auth.user?.role === 'seeker';
    if (!isFamily || selected.length === 0) return null;

    return (
        <>
            {/* Ruang supaya isi terakhir tidak tertutup bilahnya. */}
            <div aria-hidden className="h-12 lg:hidden" />
            <div
                role="region"
                aria-label={t('compare.title')}
                className={cn(
                    'fixed inset-x-4 z-30 mx-auto flex max-w-md animate-in items-center justify-between gap-2 rounded-2xl bg-foreground p-3 pl-4 text-background shadow-float duration-300 slide-in-from-bottom-8 motion-reduce:animate-none lg:bottom-6 lg:left-72 print:hidden',
                    raised ? 'bottom-46' : 'bottom-26',
                )}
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
        </>
    );
}
