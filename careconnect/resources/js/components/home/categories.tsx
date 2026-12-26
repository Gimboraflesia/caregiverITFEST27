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
    'text-primary',
    'text-sunny',
    'text-coral',
    'text-lilac',
    'text-tangerine',
    'text-leaf',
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
                                    className="group flex h-full items-start gap-4 rounded-2xl bg-card p-5 shadow-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:flex-col sm:items-center sm:px-5 sm:py-8 sm:text-center"
                                >
                                    <Icon
                                        className={cn(
                                            'size-10 shrink-0 transition-transform duration-300 group-hover:-rotate-6 sm:size-12',
                                            TONES[index % TONES.length],
                                        )}
                                        strokeWidth={1.7}
                                        aria-hidden
                                    />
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
