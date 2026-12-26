import { Check, Info, Quote } from 'lucide-react';
import { HeartDoodle } from '@/components/doodles';
import { SectionTitle } from '@/components/home/section-title';
import { useInView } from '@/hooks/use-in-view';
import { useI18n } from '@/i18n';

const CHECKS = [
    'home.trust.identity',
    'home.trust.background',
    'home.trust.certificate',
    'home.trust.references',
] as const;

export function Trust() {
    const { t } = useI18n();
    const { ref, inView } = useInView<HTMLElement>();

    return (
        <section id="trust" ref={ref} data-inview={inView} className="bg-mist">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="grid gap-10 lg:grid-cols-[1.15fr_1.2fr_0.85fr] lg:items-center">
                    <div className="relative">
                        <SectionTitle
                            label={t('nav.trust')}
                            title={t('home.trust.title')}
                        />
                        <ul className="mt-6 grid gap-4">
                            {CHECKS.map((key) => (
                                <li key={key} className="flex gap-3">
                                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white shadow-brand">
                                        <Check
                                            className="size-3.5"
                                            strokeWidth={3}
                                            aria-hidden
                                        />
                                    </span>
                                    <span>
                                        <b className="font-extrabold">
                                            {t(key)}
                                        </b>
                                        <span className="block text-muted-foreground">
                                            {t(`${key}Text`)}
                                        </span>
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <img
                        src="/images/home/together.webp"
                        alt={t('home.moments.connectPhoto')}
                        loading="lazy"
                        className="aspect-[4/3] w-full animate-rise rounded-[2rem] object-cover shadow-lift lg:aspect-square"
                    />
                    <figure className="relative rounded-3xl bg-card p-7 shadow-lift lg:-ml-16">
                        <HeartDoodle className="absolute -top-6 right-6 w-11 rotate-12" />
                        <Quote
                            className="size-8 rotate-180 fill-primary text-primary"
                            aria-hidden
                        />
                        <blockquote className="mt-4 text-lg text-pretty">
                            {t('home.trust.report')}
                        </blockquote>
                        <figcaption className="mt-5">
                            <b className="font-extrabold">Ratna Wulandari</b>
                            <span className="block text-muted-foreground">
                                {t('home.trust.reportBy')}
                            </span>
                        </figcaption>
                    </figure>
                </div>
                <p className="mt-10 max-w-3xl text-pretty text-muted-foreground">
                    {t('home.trust.text')}
                </p>
                <p className="mt-6 flex gap-3 rounded-2xl bg-sunny-soft px-5 py-4">
                    <Info className="mt-0.5 size-5 shrink-0" aria-hidden />
                    {t('home.trust.notice')}
                </p>
            </div>
        </section>
    );
}
