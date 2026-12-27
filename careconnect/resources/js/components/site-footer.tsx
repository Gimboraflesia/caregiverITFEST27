import { Link } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import type { ReactNode } from 'react';
import AppLogo from '@/components/app-logo';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { CONTACT, SHOW_DEMO, SOCIALS } from '@/lib/site';
import { home, login, register } from '@/routes';

const LINK =
    'py-1.5 text-muted-foreground hover:text-primary hover:underline underline-offset-4';

function Column({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="flex min-w-0 flex-col items-start">
            <h2 className="mb-2 font-extrabold">{title}</h2>
            {children}
        </div>
    );
}

function Contact() {
    const { t } = useI18n();
    const { address, maps, phone, email } = CONTACT;
    const row = 'flex items-start gap-2.5 py-1.5 text-muted-foreground';
    const icon = 'mt-0.5 size-4.5 shrink-0 text-primary';
    if (!address && !phone && !email && !SOCIALS.length) return null;

    return (
        <address className="mt-5 grid justify-items-start not-italic">
            {address && (
                <p className={row}>
                    <MapPin className={icon} aria-hidden />
                    <span>
                        {address}
                        {maps && (
                            <a
                                href={maps}
                                target="_blank"
                                rel="noreferrer"
                                className="block font-bold text-primary underline-offset-4 hover:underline"
                            >
                                {t('home.footer.maps')}
                            </a>
                        )}
                    </span>
                </p>
            )}
            {phone && (
                <a className={row} href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
                    <Phone className={icon} aria-hidden />
                    {phone}
                </a>
            )}
            {email && (
                <a className={row} href={`mailto:${email}`}>
                    <Mail className={icon} aria-hidden />
                    <span className="break-all">{email}</span>
                </a>
            )}
            {SOCIALS.length > 0 && (
                <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5">
                    {SOCIALS.map(({ name, handle, url }) => (
                        <div key={name} className="contents">
                            <dt className="font-bold">{name}</dt>
                            <dd className="truncate text-muted-foreground">
                                {url ? (
                                    <a
                                        href={url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="underline-offset-4 hover:text-primary hover:underline"
                                    >
                                        {handle}
                                    </a>
                                ) : (
                                    handle
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>
            )}
        </address>
    );
}

export function SiteFooter() {
    const { t } = useI18n();
    const { activeCategories, areas, categoryName } = useReference();

    return (
        <footer className="bg-shell">
            <div className="mx-auto max-w-7xl px-4 pt-12 pb-36 sm:px-6 lg:px-8 lg:pb-10">
                <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.7fr_1.2fr_0.9fr_1.5fr] lg:gap-x-12">
                    <div className="max-lg:col-span-2">
                        <Link href={home()} className="flex items-center">
                            <AppLogo />
                        </Link>
                        <p className="mt-4 max-w-sm text-pretty text-muted-foreground">
                            {t('home.footer.text')}
                        </p>
                        <Contact />
                    </div>
                    <Column title={t('nav.care')}>
                        {activeCategories.map(({ id }) => (
                            <a key={id} className={LINK} href="#categories">
                                {categoryName(id)}
                            </a>
                        ))}
                    </Column>
                    <Column title={t('home.footer.explore')}>
                        <a className={LINK} href="#how">
                            {t('nav.how')}
                        </a>
                        <a className={LINK} href="#booking">
                            {t('home.book.title')}
                        </a>
                        <a className={LINK} href="#features">
                            {t('nav.features')}
                        </a>
                        <a className={LINK} href="#trust">
                            {t('nav.trust')}
                        </a>
                        {SHOW_DEMO && (
                            <a className={LINK} href="#demo">
                                {t('nav.demo')}
                            </a>
                        )}
                        <Link className={LINK} href={register()}>
                            {t('auth.register')}
                        </Link>
                        <Link className={LINK} href={login()}>
                            {t('auth.login')}
                        </Link>
                    </Column>
                    <div className="max-lg:col-span-2">
                        <h2 className="mb-3 font-extrabold">
                            {t('home.footer.areas')}
                        </h2>
                        <ul className="flex flex-wrap gap-2">
                            {areas.map(({ id, name }) => (
                                <li
                                    key={id}
                                    className="rounded-full bg-card px-3 py-1.5 text-sm font-semibold shadow-tile"
                                >
                                    {name}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <p className="mt-10 border-t border-primary/15 pt-6 text-sm text-muted-foreground">
                    © {new Date().getFullYear()} CareConnect
                </p>
            </div>
        </footer>
    );
}
