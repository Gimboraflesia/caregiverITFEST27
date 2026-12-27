import { SectionTitle } from '@/components/home/section-title';
import { useInView } from '@/hooks/use-in-view';
import { useI18n } from '@/i18n';

/** Tiga foto momen perawatan: satu besar, dua kecil di samping teks. */
export function Moments() {
    const { t } = useI18n();
    const { ref, inView } = useInView<HTMLElement>();
    const small = [
        {
            src: '/images/home/listening.webp',
            title: t('home.moments.listen'),
            text: t('home.moments.listenText'),
        },
        {
            src: '/images/home/together.webp',
            title: t('home.moments.connect'),
            text: t('home.moments.connectText'),
        },
    ];

    return (
        <section
            ref={ref}
            data-inview={inView}
            className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-14 lg:px-8 lg:py-24"
        >
            <figure className="relative animate-rise overflow-hidden rounded-[2rem] shadow-lift">
                <img
                    src="/images/home/walking.webp"
                    alt={t('home.moments.movePhoto')}
                    loading="lazy"
                    className="aspect-square w-full object-cover object-[65%_50%] sm:aspect-[4/3] lg:aspect-[4/4.4]"
                />
                <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl bg-card/95 px-5 py-4 shadow-float">
                    <b className="text-lg font-extrabold">
                        {t('home.moments.move')}
                    </b>
                    <span className="block text-muted-foreground">
                        {t('home.moments.moveText')}
                    </span>
                </figcaption>
            </figure>
            <div>
                <SectionTitle
                    label={t('home.moments.label')}
                    title={t('home.moments.title')}
                    text={t('home.moments.text')}
                />
                <div className="mt-6 grid grid-cols-2 gap-4 sm:mt-8 sm:gap-6">
                    {small.map((moment) => (
                        <figure key={moment.src}>
                            <img
                                src={moment.src}
                                alt=""
                                loading="lazy"
                                className="aspect-[4/3] w-full rounded-3xl object-cover shadow-card"
                            />
                            <figcaption className="mt-3">
                                <b className="leading-tight font-extrabold sm:text-lg">
                                    {moment.title}
                                </b>
                                <span className="mt-1 block text-sm text-muted-foreground sm:text-base">
                                    {moment.text}
                                </span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </div>
        </section>
    );
}
