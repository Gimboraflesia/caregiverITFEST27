import {
    CalendarCheck,
    ClipboardCheck,
    GitCompare,
    Sparkles,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { SectionTitle } from '@/components/home/section-title';
import { useInView } from '@/hooks/use-in-view';
import { useI18n } from '@/i18n';

const STEPS = [
    { key: 'home.how.tell', icon: ClipboardCheck, tone: 'bg-secondary' },
    { key: 'home.how.score', icon: Sparkles, tone: 'bg-sunny-soft' },
    { key: 'home.how.compare', icon: GitCompare, tone: 'bg-coral-soft' },
    { key: 'home.how.book', icon: CalendarCheck, tone: 'bg-lilac-soft' },
] as const;

export function Steps() {
    const { t } = useI18n();
    const { ref, inView } = useInView<HTMLOListElement>();

    return (
        <section
            id="how"
            className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
        >
            <SectionTitle
                centered
                label={t('nav.how')}
                title={t('home.how.title')}
                text={t('home.how.text')}
            />
            <ol
                ref={ref}
                data-inview={inView}
                className="relative mt-12 grid gap-8 lg:grid-cols-4 lg:gap-6"
            >
                <svg
                    viewBox="0 0 900 60"
                    preserveAspectRatio="none"
                    fill="none"
                    className="absolute top-4 left-[12.5%] -z-10 hidden h-14 w-3/4 overflow-visible text-primary/45 lg:block"
                    aria-hidden="true"
                >
                    <path
                        d="M0 30C100-10 200-10 300 30s200 40 300 0 200-40 300 0"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeDasharray="2 9"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                    />
                </svg>
                {STEPS.map(({ key, icon: Icon, tone }, index) => (
                    <li
                        key={key}
                        className="flex animate-rise gap-5 lg:flex-col lg:items-center lg:text-center"
                        style={
                            { '--delay': `${index * 140}ms` } as CSSProperties
                        }
                    >
                        <span
                            className={`relative grid size-20 shrink-0 place-items-center rounded-full shadow-tile ring-8 ring-background ${tone}`}
                        >
                            <Icon className="size-8" aria-hidden />
                            <span className="absolute -top-1 -right-1 grid size-8 place-items-center rounded-full bg-brand font-extrabold text-white shadow-brand">
                                {index + 1}
                            </span>
                        </span>
                        <div>
                            <h3 className="text-xl font-extrabold">{t(key)}</h3>
                            <p className="mt-2 text-pretty text-muted-foreground">
                                {t(`${key}Text`)}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>
    );
}
