import { Link } from '@inertiajs/react';
import {
    CalendarCheck,
    ClipboardList,
    ListChecks,
    NotebookPen,
    Play,
    Search,
    ShieldCheck,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { Swoosh } from '@/components/doodles';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { SHOW_DEMO } from '@/lib/site';
import { cn } from '@/lib/utils';
import type { RouteDefinition } from '@/wayfinder';

const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties;

const PROOFS = [
    {
        key: 'home.proof.score',
        icon: ListChecks,
        tone: 'bg-primary text-white',
    },
    { key: 'home.proof.checks', icon: ShieldCheck, tone: 'bg-sunny' },
    { key: 'home.proof.record', icon: ClipboardList, tone: 'bg-coral' },
] as const;

export function Hero({ start }: { start: RouteDefinition<'get'> }) {
    const { t } = useI18n();

    return (
        <section
            id="top"
            className="relative isolate overflow-hidden bg-shell lg:min-h-[44rem]"
        >
            <svg className="absolute size-0" aria-hidden="true">
                <clipPath id="hero-curve" clipPathUnits="objectBoundingBox">
                    <path d="M.32 0C.14.13.1.5 0 1H1V0Z" />
                </clipPath>
            </svg>
            <div className="mx-auto max-w-7xl px-4 pt-28 pb-10 sm:px-6 lg:px-8 lg:pt-40 lg:pb-28">
                <div className="relative lg:w-[52%]">
                    <h1 className="animate-rise text-[2.6rem] leading-[1.08] font-extrabold tracking-tight sm:text-6xl">
                        {t('home.hero.line1')}
                        <span className="relative mt-1 block w-fit text-primary">
                            {t('home.hero.line2')}
                            <Swoosh
                                className="absolute top-full left-0 mt-1 h-3 w-full"
                                style={delay(500)}
                            />
                        </span>
                    </h1>
                    <p
                        className="mt-9 max-w-lg animate-rise text-lg text-pretty sm:text-xl"
                        style={delay(120)}
                    >
                        {t('home.hero.text')}
                    </p>
                    <ul
                        className="mt-7 grid animate-rise grid-cols-3 gap-3 sm:flex sm:gap-7"
                        style={delay(220)}
                    >
                        {PROOFS.map(({ key, icon: Icon, tone }) => (
                            <li
                                key={key}
                                className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
                            >
                                <span
                                    className={cn(
                                        'grid size-12 shrink-0 place-items-center rounded-full shadow-tile',
                                        tone,
                                    )}
                                >
                                    <Icon className="size-5" aria-hidden />
                                </span>
                                <span className="max-w-28 text-sm leading-tight font-bold">
                                    {t(key)}
                                </span>
                            </li>
                        ))}
                    </ul>
                    <div
                        className="mt-9 grid animate-rise gap-3 sm:flex sm:flex-wrap"
                        style={delay(320)}
                    >
                        <Button asChild size="lg">
                            <Link href={start}>
                                <Search aria-hidden />
                                {t('home.cta.find')}
                            </Link>
                        </Button>
                        <Button asChild size="lg" variant="outline">
                            {SHOW_DEMO ? (
                                <a href="#demo">
                                    <Play aria-hidden />
                                    {t('home.cta.demo')}
                                </a>
                            ) : (
                                <a href="#booking">
                                    <CalendarCheck aria-hidden />
                                    {t('home.book.title')}
                                </a>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
            <div className="relative lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:w-[52%]">
                <img
                    src="/images/home/listening.webp"
                    alt={t('home.hero.photo')}
                    fetchPriority="high"
                    className="h-80 w-full rounded-tl-[7rem] object-cover object-[60%_30%] sm:h-[28rem] lg:h-full lg:rounded-none lg:[clip-path:url(#hero-curve)]"
                />
                <p
                    className="absolute bottom-5 left-4 flex animate-rise items-center gap-3 rounded-2xl bg-card/95 p-3 pr-5 shadow-float sm:left-8 lg:bottom-16 lg:left-2"
                    style={delay(700)}
                >
                    <span className="grid size-13 place-items-center rounded-full bg-brand text-lg font-extrabold text-white shadow-brand">
                        89
                    </span>
                    <span className="grid leading-tight">
                        <b className="font-extrabold">{t('home.hero.match')}</b>
                        <span className="text-sm text-muted-foreground">
                            {t('home.hero.matchText')}
                        </span>
                    </span>
                </p>
                <p
                    className="absolute right-10 bottom-36 hidden animate-rise items-center gap-3 rounded-2xl bg-card/95 p-3 pr-5 shadow-float xl:flex"
                    style={delay(950)}
                >
                    <span className="grid size-11 place-items-center rounded-full bg-sunny shadow-tile">
                        <NotebookPen className="size-5" aria-hidden />
                    </span>
                    <span className="grid leading-tight">
                        <b className="font-extrabold">
                            {t('home.hero.report')}
                        </b>
                        <span className="text-sm text-muted-foreground">
                            {t('home.hero.reportText')}
                        </span>
                    </span>
                </p>
            </div>
        </section>
    );
}
