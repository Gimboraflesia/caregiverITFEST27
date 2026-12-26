import { CloudDoodle } from '@/components/doodles';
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
            className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-14 lg:px-8 lg:py-24"
        >
            <figure className="relative animate-rise overflow-hidden rounded-[2rem] shadow-lift">
                <img
                    src="/images/home/walking.webp"
                    alt={t('home.moments.movePhoto')}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover object-[65%_50%] sm:aspect-[4/3] lg:aspect-[4/4.4]"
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
                <CloudDoodle className="absolute top-12 right-8 hidden w-28 xl:block" />
                <SectionTitle
                    label={t('home.moments.label')}
                    title={t('home.moments.title')}
                    text={t('home.moments.text')}
                />
                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                    {small.map((moment) => (
                        <figure key={moment.src}>
                            <img
                                src={moment.src}
                                alt=""
                                loading="lazy"
                                className="aspect-[4/3] w-full rounded-3xl object-cover shadow-card"
                            />
                            <figcaption className="mt-3">
                                <b className="text-lg font-extrabold">
                                    {moment.title}
                                </b>
                                <span className="block text-muted-foreground">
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
