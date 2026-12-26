import { Link } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { useI18n } from '@/i18n';
import { home, login, register } from '@/routes';

const PHOTOS = [
    'https://unsplash.com/photos/woman-in-scrubs-talking-to-senior-qW3DLnehg9w',
    'https://unsplash.com/photos/caregiver-assists-elderly-woman-with-walker-2obyM4zYt3Y',
    'https://unsplash.com/photos/caregiver-assisting-elderly-women-with-knitting-activity-D394dKgOjec',
];

export function SiteFooter() {
    const { t } = useI18n();
    const link =
        'py-1.5 text-muted-foreground hover:text-primary hover:underline underline-offset-4';

    return (
        <footer className="bg-shell">
            <div className="mx-auto grid max-w-7xl gap-10 px-4 pt-12 pb-36 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr_1.6fr] md:gap-0 md:divide-x lg:px-8 lg:pb-12 [&>div]:md:px-8 [&>div:first-child]:md:pl-0 [&>div:last-child]:md:pr-0">
                <div>
                    <Link href={home()} className="flex items-center">
                        <AppLogo />
                    </Link>
                    <p className="mt-4 max-w-xs text-muted-foreground">
                        {t('home.footer.text')}
                    </p>
                </div>
                <div className="flex flex-col items-start">
                    <h2 className="mb-2 font-extrabold">
                        {t('home.footer.explore')}
                    </h2>
                    <a className={link} href="#categories">
                        {t('nav.care')}
                    </a>
                    <a className={link} href="#how">
                        {t('nav.how')}
                    </a>
                    <a className={link} href="#features">
                        {t('nav.features')}
                    </a>
                    <a className={link} href="#trust">
                        {t('nav.trust')}
                    </a>
                </div>
                <div className="flex flex-col items-start">
                    <h2 className="mb-2 font-extrabold">
                        {t('home.footer.account')}
                    </h2>
                    <Link className={link} href={register()}>
                        {t('auth.register')}
                    </Link>
                    <Link className={link} href={login()}>
                        {t('auth.login')}
                    </Link>
                    <a className={link} href="#demo">
                        {t('nav.demo')}
                    </a>
                </div>
                <div>
                    <h2 className="mb-3 font-extrabold">
                        {t('home.footer.prototype')}
                    </h2>
                    <p className="text-muted-foreground">
                        {t('home.footer.disclaimer')}
                    </p>
                    <p className="mt-4 text-sm text-muted-foreground">
                        {t('home.footer.photos')}{' '}
                        {PHOTOS.map((url, index) => (
                            <a
                                key={url}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="mr-2 whitespace-nowrap underline underline-offset-4 hover:text-primary"
                            >
                                Age Cymru {index + 1}
                            </a>
                        ))}
                    </p>
                </div>
            </div>
        </footer>
    );
}
