import { Link } from '@inertiajs/react';
import { ClipboardCheck, HandHeart } from 'lucide-react';
import { SparkDoodle } from '@/components/doodles';
import { buttonVariants } from '@/components/ui/button';
import { useInView } from '@/hooks/use-in-view';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import { register } from '@/routes';
import type { RouteDefinition } from '@/wayfinder';

export function Closing({ start }: { start: RouteDefinition<'get'> }) {
    const { t } = useI18n();
    const { ref, inView } = useInView<HTMLElement>();
    const actions = [
        { key: 'home.closing.family', icon: ClipboardCheck, href: start },
        { key: 'home.closing.caregiver', icon: HandHeart, href: register() },
    ] as const;

    return (
        <section
            ref={ref}
            data-inview={inView}
            className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
        >
            <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] bg-brand text-white shadow-lift lg:grid-cols-[17rem_1fr]">
                <img
                    src="/images/home/walking.webp"
                    alt=""
                    loading="lazy"
                    className="h-52 w-full object-cover object-[70%_40%] lg:h-full lg:rounded-r-[5rem]"
                />
                <div className="grid min-w-0 gap-8 p-6 sm:p-10 xl:grid-cols-[1.1fr_1fr_1fr] xl:items-center xl:gap-0">
                    <div className="relative xl:pr-8">
                        <SparkDoodle className="absolute top-1 -left-8 hidden w-5 text-sunny xl:block" />
                        <h2 className="text-3xl leading-tight font-extrabold">
                            {t('home.closing.title')}
                        </h2>
                        <p className="mt-3 text-white/90">
                            {t('home.closing.text')}
                        </p>
                    </div>
                    {actions.map(({ key, icon: Icon, href }) => (
                        <div
                            key={key}
                            className="flex flex-col gap-4 border-white/30 min-[400px]:flex-row xl:border-l xl:px-6"
                        >
                            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white text-primary shadow-tile">
                                <Icon className="size-7" aria-hidden />
                            </span>
                            <div>
                                <h3 className="text-lg font-extrabold">
                                    {t(key)}
                                </h3>
                                <p className="mt-1 text-white/90">
                                    {t(`${key}Text`)}
                                </p>
                                <Link
                                    href={href}
                                    className={cn(
                                        buttonVariants(),
                                        'mt-4 bg-white bg-none text-foreground shadow-tile hover:bg-secondary',
                                    )}
                                >
                                    {t(`${key}Open`)}
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
