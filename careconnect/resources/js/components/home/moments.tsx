import {
    Briefcase,
    Coffee,
    Ear,
    Footprints,
    MessagesSquare,
    NotebookPen,
    Pill,
    Users,
    Utensils,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { SectionTitle } from '@/components/home/section-title';
import { useInView } from '@/hooks/use-in-view';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

const HELP = [
    { key: 'home.moments.helpMeal', icon: Utensils, tone: 'bg-sunny-soft' },
    {
        key: 'home.moments.helpTalk',
        icon: MessagesSquare,
        tone: 'bg-lilac-soft',
    },
    { key: 'home.moments.helpReport', icon: NotebookPen, tone: 'bg-leaf-soft' },
] as const;

const SMALL = [
    {
        key: 'home.moments.listen',
        src: '/images/home/listening.webp',
        icon: Ear,
        tone: 'bg-sunny',
    },
    {
        key: 'home.moments.connect',
        src: '/images/home/together.webp',
        icon: Users,
        tone: 'bg-coral',
    },
] as const;

/** Contoh satu hari kerja: yang terjadi di rumah, dan yang sedang Anda lakukan saat itu. */
const DAY = [
    { key: 'home.day.morning', time: '08.00', icon: Pill },
    { key: 'home.day.walk', time: '10.00', icon: Footprints },
    { key: 'home.day.noon', time: '13.00', icon: Coffee },
    { key: 'home.day.report', time: '16.00', icon: NotebookPen },
] as const;

const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties;

function Day() {
    const { t, language } = useI18n();
    const { ref, inView } = useInView<HTMLDivElement>();

    return (
        <div
            ref={ref}
            data-inview={inView}
            className="mt-12 rounded-[2rem] bg-linear-to-b from-[#ffedc2] via-[#ffe0cc] to-[#eadcf3] p-5 shadow-card sm:p-8 lg:mt-16 lg:bg-linear-to-r"
        >
            <h3 className="text-xl font-extrabold sm:text-2xl">
                {t('home.day.title')}
            </h3>
            <p className="mt-1 text-pretty">{t('home.day.text')}</p>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {DAY.map(({ key, time, icon: Icon }, index) => (
                    <li
                        key={key}
                        className="flex animate-rise flex-col rounded-3xl bg-card p-5 shadow-card"
                        style={delay(index * 120)}
                    >
                        <p className="flex items-center justify-between">
                            <time className="text-2xl font-extrabold tracking-tight text-primary tabular-nums">
                                {language === 'id'
                                    ? time
                                    : time.replace('.', ':')}
                            </time>
                            <span className="grid size-11 place-items-center rounded-full bg-secondary text-primary">
                                <Icon className="size-5" aria-hidden />
                            </span>
                        </p>
                        <b className="mt-3 text-lg leading-tight font-extrabold">
                            {t(key)}
                        </b>
                        <p className="mt-1 mb-4 text-pretty text-muted-foreground">
                            {t(`${key}Text`)}
                        </p>
                        <p className="mt-auto flex items-start gap-2 border-t border-dashed border-input pt-3 text-sm font-bold">
                            <Briefcase
                                className="mt-0.5 size-4 shrink-0 text-primary"
                                aria-hidden
                            />
                            {t(`${key}You`)}
                        </p>
                    </li>
                ))}
            </ol>
        </div>
    );
}

/** Tiga foto momen perawatan, lalu contoh satu hari kerja. */
export function Moments() {
    const { t } = useI18n();
    const { ref, inView } = useInView<HTMLDivElement>();

    return (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
            <div
                ref={ref}
                data-inview={inView}
                className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-14"
            >
                <figure className="relative animate-rise overflow-hidden rounded-[2rem] shadow-lift">
                    <img
                        src="/images/home/walking.webp"
                        alt={t('home.moments.movePhoto')}
                        loading="lazy"
                        className="aspect-[4/5] w-full object-cover object-[65%_50%] sm:aspect-[4/3] lg:aspect-[4/5]"
                    />
                    <figcaption className="absolute inset-x-4 bottom-4 flex items-start gap-4 rounded-2xl bg-card/95 p-4 shadow-float sm:px-5">
                        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-white shadow-brand max-[22rem]:hidden">
                            <Footprints className="size-6" aria-hidden />
                        </span>
                        <span>
                            <b className="text-lg font-extrabold">
                                {t('home.moments.move')}
                            </b>
                            <span className="block text-pretty text-muted-foreground">
                                {t('home.moments.moveText')}
                            </span>
                        </span>
                    </figcaption>
                </figure>
                <div>
                    <SectionTitle
                        label={t('home.moments.label')}
                        title={t('home.moments.title')}
                        text={t('home.moments.text')}
                    />
                    <ul className="mt-5 flex flex-wrap gap-2">
                        {HELP.map(({ key, icon: Icon, tone }, index) => (
                            <li
                                key={key}
                                className={cn(
                                    'inline-flex min-h-10 animate-rise items-center gap-2 rounded-full px-4 text-sm font-bold',
                                    tone,
                                )}
                                style={delay(150 + index * 90)}
                            >
                                <Icon className="size-4" aria-hidden />
                                {t(key)}
                            </li>
                        ))}
                    </ul>
                    <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-6">
                        {SMALL.map(({ key, src, icon: Icon, tone }) => (
                            <figure key={key}>
                                <div className="relative">
                                    <img
                                        src={src}
                                        alt=""
                                        loading="lazy"
                                        className="aspect-[4/3] w-full rounded-3xl object-cover shadow-card"
                                    />
                                    <span
                                        className={cn(
                                            'absolute right-4 -bottom-5 grid size-11 place-items-center rounded-full shadow-tile ring-4 ring-background',
                                            tone,
                                        )}
                                    >
                                        <Icon className="size-5" aria-hidden />
                                    </span>
                                </div>
                                <figcaption className="mt-7">
                                    <b className="block leading-tight font-extrabold sm:text-lg">
                                        {t(key)}
                                    </b>
                                    <span className="mt-1 block text-sm text-pretty text-muted-foreground sm:text-base">
                                        {t(`${key}Text`)}
                                    </span>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </div>
            </div>
            <Day />
        </section>
    );
}
