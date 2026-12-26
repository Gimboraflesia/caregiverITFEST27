import { Head, Link, usePage } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { LanguageSwitch } from '@/components/language-switch';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { dashboard, login, register } from '@/routes';

/** Halaman depan sementara, menunggu desain. */
export default function Welcome() {
    const { t } = useI18n();
    const { auth } = usePage().props;

    return (
        <div className="mx-auto flex min-h-svh max-w-3xl flex-col p-6">
            <Head title={t('home.title')} />
            <header className="flex items-center justify-between">
                <div className="flex items-center">
                    <AppLogo />
                </div>
                <LanguageSwitch />
            </header>
            <main className="flex flex-1 flex-col justify-center gap-6 py-16">
                <h1 className="text-4xl font-bold tracking-tight text-balance">
                    {t('home.title')}
                </h1>
                <p className="max-w-prose text-lg text-muted-foreground">
                    {t('home.text')}
                </p>
                <div className="flex flex-wrap gap-3">
                    {auth.user ? (
                        <Button asChild size="lg">
                            <Link href={dashboard()}>{t('nav.dashboard')}</Link>
                        </Button>
                    ) : (
                        <>
                            <Button asChild size="lg">
                                <Link href={register()}>
                                    {t('auth.register')}
                                </Link>
                            </Button>
                            <Button asChild size="lg" variant="outline">
                                <Link href={login()}>{t('auth.login')}</Link>
                            </Button>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
