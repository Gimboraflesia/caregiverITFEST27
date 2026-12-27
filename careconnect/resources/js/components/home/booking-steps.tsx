import type { CSSProperties } from 'react';
import { useInView } from '@/hooks/use-in-view';
import { useI18n } from '@/i18n';

const STEPS = [
    'home.book.need',
    'home.book.choose',
    'home.book.accept',
    'home.book.pay',
    'home.book.care',
] as const;

/** Urutan memesan, sama dengan yang dijalani keluarga di dalam aplikasi. */
export function BookingSteps() {
    const { t } = useI18n();
    const { ref, inView } = useInView<HTMLElement>();

    return (
        <section
            id="booking"
            ref={ref}
            data-inview={inView}
            className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
        >
            <div className="rounded-3xl bg-shell p-6 sm:p-8 lg:p-10">
                <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                    {t('home.book.title')}
                </h2>
                <ol className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
                    {STEPS.map((key, index) => (
                        <li
                            key={key}
                            className="flex animate-rise gap-4 xl:flex-col"
                            style={
                                {
                                    '--delay': `${index * 90}ms`,
                                } as CSSProperties
                            }
                        >
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-extrabold text-white shadow-brand">
                                {index + 1}
                            </span>
                            <div>
                                <h3 className="font-extrabold">{t(key)}</h3>
                                <p className="mt-1 text-pretty text-muted-foreground">
                                    {t(`${key}Text`)}
                                </p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
