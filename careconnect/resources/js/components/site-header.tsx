import { Link, usePage } from '@inertiajs/react';
import {
    CalendarCheck,
    HeartHandshake,
    House,
    LayoutGrid,
    LogIn,
    Play,
    Search,
    Sparkles,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import AppLogo from '@/components/app-logo';
import { LanguageSwitch } from '@/components/language-switch';
import { BottomNav } from '@/components/nav/bottom-nav';
import { Capsule, CapsuleNav, capsuleItem } from '@/components/nav/capsule';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { SHOW_DEMO } from '@/lib/site';
import { dashboard, home, login, register } from '@/routes';

/** `tab` adalah menu bar bawah yang menyala saat bagian itu terlihat. */
const SECTIONS = [
    { id: 'top', label: 'nav.home', tab: 'top' },
    { id: 'categories', label: 'nav.care', tab: 'categories' },
    { id: 'how', label: 'nav.how', tab: 'categories' },
    { id: 'features', label: 'nav.features', tab: 'features' },
    { id: 'trust', label: 'nav.trust', tab: 'features' },
    ...(SHOW_DEMO
        ? ([{ id: 'demo', label: 'nav.demo', tab: 'demo' }] as const)
        : ([
              { id: 'booking', label: 'home.book.title', tab: 'booking' },
          ] as const)),
] as const;

/** Bagian yang sedang melewati sepertiga atas layar. */
function useCurrentSection() {
    const [current, setCurrent] = useState<string>('top');

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.find((entry) => entry.isIntersecting);
                if (visible) setCurrent(visible.target.id);
            },
            { rootMargin: '-30% 0px -69% 0px' },
        );
        for (const { id } of SECTIONS) {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        }

        return () => observer.disconnect();
    }, []);

    return current;
}

export function SiteHeader() {
    const { t } = useI18n();
    const { user } = usePage().props.auth;
    const current = useCurrentSection();

    return (
        <>
            <Capsule>
                <Link href={home()} className="flex items-center rounded-full">
                    <AppLogo />
                </Link>
                <CapsuleNav
                    label={t('nav.menu')}
                    active={current}
                    className="mx-auto hidden lg:flex"
                >
                    {SECTIONS.map(({ id, label }) => (
                        <a
                            key={id}
                            href={`#${id}`}
                            data-active={current === id}
                            aria-current={current === id ? 'true' : undefined}
                            className={capsuleItem}
                        >
                            {t(label)}
                        </a>
                    ))}
                </CapsuleNav>
                <div className="ml-auto flex items-center min-[360px]:gap-1 lg:ml-0">
                    <LanguageSwitch compact />
                    {user ? (
                        <Button asChild className="hidden rounded-full lg:flex">
                            <Link href={dashboard()}>{t('nav.dashboard')}</Link>
                        </Button>
                    ) : (
                        <>
                            <Button
                                asChild
                                variant="ghost"
                                className="hidden rounded-full lg:flex"
                            >
                                <Link href={login()}>{t('auth.login')}</Link>
                            </Button>
                            <Button
                                asChild
                                className="rounded-full max-[359px]:hidden lg:max-xl:hidden"
                            >
                                <Link href={register()}>
                                    <Search
                                        aria-hidden
                                        className="max-sm:hidden"
                                    />
                                    <span className="sm:hidden">
                                        {t('nav.search')}
                                    </span>
                                    <span className="max-sm:hidden">
                                        {t('home.cta.find')}
                                    </span>
                                </Link>
                            </Button>
                        </>
                    )}
                </div>
            </Capsule>
            <BottomNav
                label={t('nav.menu')}
                active={SECTIONS.find(({ id }) => id === current)?.tab}
                items={[
                    {
                        key: 'top',
                        label: t('nav.home'),
                        icon: House,
                        href: '#top',
                    },
                    {
                        key: 'categories',
                        label: t('nav.care'),
                        icon: HeartHandshake,
                        href: '#categories',
                    },
                    {
                        key: 'features',
                        label: t('nav.features'),
                        icon: Sparkles,
                        href: '#features',
                    },
                    SHOW_DEMO
                        ? {
                              key: 'demo',
                              label: t('nav.demoShort'),
                              icon: Play,
                              href: '#demo',
                          }
                        : {
                              key: 'booking',
                              label: t('home.book.title'),
                              icon: CalendarCheck,
                              href: '#booking',
                          },
                    user
                        ? {
                              key: 'account',
                              label: t('nav.dashboard'),
                              icon: LayoutGrid,
                              href: dashboard(),
                          }
                        : {
                              key: 'account',
                              label: t('auth.login'),
                              icon: LogIn,
                              href: login(),
                          },
                ]}
            />
        </>
    );
}
