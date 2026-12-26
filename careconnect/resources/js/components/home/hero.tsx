import { Link } from '@inertiajs/react';
import { ClipboardList, Play, Search, ShieldCheck, Star } from 'lucide-react';
import type { CSSProperties } from 'react';
import {
    CloudDoodle,
    HeartDoodle,
    SparkDoodle,
    StarDoodle,
    Swoosh,
} from '@/components/doodles';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { RouteDefinition } from '@/wayfinder';

const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties;

const PROOFS = [
    { key: 'home.proof.score', icon: Star, tone: 'bg-primary text-white' },
    { key: 'home.proof.checks', icon: ShieldCheck, tone: 'bg-sunny' },
    { key: 'home.proof.record', icon: ClipboardList, tone: 'bg-coral' },
] as const;

export function Hero({ start }: { start: RouteDefinition<'get'> }) {
    const { t } = useI18n();

    return (
        <section
            id="top"
            className="relative isolate overflow-hidden bg-shell lg:min-h-[38rem]"
        >
            <svg className="absolute size-0" aria-hidden="true">
                <clipPath id="hero-curve" clipPathUnits="objectBoundingBox">
                    <path d="M.32 0C.14.13.1.5 0 1H1V0Z" />
                </clipPath>
            </svg>
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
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
                    <HeartDoodle
                        className="absolute top-20 right-0 hidden w-10 rotate-12 xl:block"
                        style={delay(900)}
                    />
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
                                        'grid size-11 shrink-0 place-items-center rounded-full',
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
                        className="mt-9 flex animate-rise flex-wrap gap-3"
                        style={delay(320)}
                    >
                        <Button asChild size="lg">
                            <Link href={start}>
                                <Search aria-hidden />
                                {t('home.cta.find')}
                            </Link>
                        </Button>
                        <Button asChild size="lg" variant="outline">
                            <a href="#demo">
                                <Play aria-hidden />
                                {t('home.cta.demo')}
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
            <CloudDoodle
                className="absolute top-8 left-[44%] hidden w-28 animate-drift lg:block"
                style={delay(700)}
            />
            <StarDoodle className="absolute top-52 left-[51%] hidden w-9 -rotate-6 lg:block" />
            <SparkDoodle
                className="absolute bottom-40 left-[49%] hidden w-7 lg:block"
                style={delay(1000)}
            />
            <img
                src="/images/home/listening.jpg"
                alt={t('home.hero.photo')}
                fetchPriority="high"
                className="h-80 w-full rounded-tl-[7rem] object-cover object-[60%_30%] sm:h-[28rem] lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:h-full lg:w-[52%] lg:rounded-none lg:[clip-path:url(#hero-curve)]"
            />
        </section>
    );
}
