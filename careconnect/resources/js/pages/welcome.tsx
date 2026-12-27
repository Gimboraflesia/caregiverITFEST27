import { Head, usePage } from '@inertiajs/react';
import { BookingSteps } from '@/components/home/booking-steps';
import { Categories } from '@/components/home/categories';
import { Closing } from '@/components/home/closing';
import { Demo } from '@/components/home/demo';
import { Features } from '@/components/home/features';
import { Hero } from '@/components/home/hero';
import { Moments } from '@/components/home/moments';
import { Steps } from '@/components/home/steps';
import { Support } from '@/components/home/support';
import { Trust } from '@/components/home/trust';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { useI18n } from '@/i18n';
import { useReference } from '@/hooks/use-reference';
import { SHOW_DEMO } from '@/lib/site';
import { dashboard, register } from '@/routes';
import { edit as assessment } from '@/routes/assessment';

export default function Welcome() {
    const { t } = useI18n();
    const { activeCategories } = useReference();
    const role = usePage().props.auth.user?.role;
    // Asesmen hanya untuk keluarga; pengunjung perlu membuat akun dulu.
    const start = !role
        ? register()
        : role === 'seeker'
          ? assessment()
          : dashboard();

    return (
        <>
            <Head title={t('home.title')}>
                <meta name="description" content={t('home.text')} />
            </Head>
            <SiteHeader />
            <main className="overflow-x-clip">
                <Hero start={start} />
                <Moments />
                <Categories categories={activeCategories} start={start} />
                <Steps />
                <Features start={start} />
                <Support />
                <Trust />
                <BookingSteps />
                {SHOW_DEMO && <Demo />}
                <Closing start={start} />
            </main>
            <SiteFooter />
        </>
    );
}
