import { Link } from '@inertiajs/react';
import {
    Baby,
    Coffee,
    HandHeart,
    HeartHandshake,
    Puzzle,
    Stethoscope,
    type LucideIcon,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { SectionTitle } from '@/components/home/section-title';
import { useInView } from '@/hooks/use-in-view';
import { useI18n } from '@/i18n';
import type { Category } from '@/lib/types';
import { cn } from '@/lib/utils';
import type { RouteDefinition } from '@/wayfinder';

const ICONS: Record<string, LucideIcon> = {
    'hand-heart': HandHeart,
    baby: Baby,
    puzzle: Puzzle,
    stethoscope: Stethoscope,
    coffee: Coffee,
};
const TONES = [
    'bg-secondary text-primary',
    'bg-sunny-soft text-[#a87a00]',
    'bg-coral-soft text-[#d8505d]',
    'bg-lilac-soft text-[#7c52c4]',
    'bg-tangerine-soft text-[#c9600f]',
    'bg-leaf-soft text-leaf',
];

export function Categories({
    categories,
    start,
}: {
    categories: Category[];
    start: RouteDefinition<'get'>;
}) {
    const { t, named, language } = useI18n();
    const { ref, inView } = useInView<HTMLDivElement>();

    return (
        <section id="categories" className="bg-mist">
            <div
                ref={ref}
                data-inview={inView}
                className="mx-auto max-w-7xl px-4 pt-16 pb-8 sm:px-6 lg:px-8"
            >
                <SectionTitle
                    centered
                    label={t('nav.care')}
                    title={t('home.categories.title')}
                    text={t('home.categories.text')}
                />
                <ul className="mt-10 flex flex-wrap justify-center gap-4">
                    {categories.map((category, index) => {
                        const Icon = ICONS[category.icon] ?? HeartHandshake;

                        return (
                            <li
                                key={category.id}
                                className="w-full animate-rise sm:w-[calc(50%-0.5rem)] md:w-[calc(33.333%-0.7rem)] xl:w-[calc(20%-0.8rem)]"
                                style={
                                    {
                                        '--delay': `${index * 80}ms`,
                                    } as CSSProperties
                                }
                            >
                                <Link
                                    href={start}
                                    className="group flex h-full card-lift items-start gap-4 rounded-3xl bg-card p-5 shadow-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:flex-col sm:items-center sm:px-5 sm:py-8 sm:text-center"
                                >
                                    <span
                                        className={cn(
                                            'grid size-14 shrink-0 place-items-center rounded-2xl shadow-tile transition-transform duration-400 ease-spring group-hover:-translate-y-1 group-hover:-rotate-6 sm:size-18 sm:rounded-3xl',
                                            TONES[index % TONES.length],
                                        )}
                                    >
                                        <Icon
                                            className="size-7 sm:size-9"
                                            strokeWidth={1.8}
                                            aria-hidden
                                        />
                                    </span>
                                    <span>
                                        <b className="block text-lg leading-snug font-extrabold text-balance group-hover:text-primary">
                                            {named(category)}
                                        </b>
                                        <span className="mt-2 block text-[0.95rem] text-pretty text-muted-foreground">
                                            {language === 'id'
                                                ? category.blurb_id
                                                : category.blurb_en}
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>
            <svg
                viewBox="0 0 1440 70"
                preserveAspectRatio="none"
                className="block h-10 w-full fill-background sm:h-16"
                aria-hidden="true"
            >
                <path d="M0 45C240 75 420 5 720 25s480 50 720 5v40H0Z" />
            </svg>
        </section>
    );
}
