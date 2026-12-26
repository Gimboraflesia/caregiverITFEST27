import { Link, usePage } from '@inertiajs/react';
import { LogIn, Menu, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AppLogo from '@/components/app-logo';
import { LanguageSwitch } from '@/components/language-switch';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import { dashboard, home, login, register } from '@/routes';

const SECTIONS = [
    { id: 'top', label: 'nav.home' },
    { id: 'categories', label: 'nav.care' },
    { id: 'how', label: 'nav.how' },
    { id: 'features', label: 'nav.features' },
    { id: 'trust', label: 'nav.trust' },
    { id: 'demo', label: 'nav.demo' },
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
    const { auth } = usePage().props;
    const current = useCurrentSection();
    const [open, setOpen] = useState(false);
    const target = useRef<string>(null);

    const actions = auth.user ? (
        <Button asChild>
            <Link href={dashboard()}>{t('nav.dashboard')}</Link>
        </Button>
    ) : (
        <>
            <Button asChild variant="ghost">
                <Link href={login()}>
                    <LogIn aria-hidden />
                    {t('auth.login')}
                </Link>
            </Button>
            <Button asChild>
                <Link href={register()}>
                    <Search aria-hidden />
                    {t('home.cta.find')}
                </Link>
            </Button>
        </>
    );

    return (
        <header className="sticky top-0 z-40 bg-background/95 backdrop-blur">
            <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
                <Link href={home()} className="flex items-center">
                    <AppLogo />
                </Link>
                <nav
                    aria-label={t('nav.menu')}
                    className="mx-auto hidden items-center gap-6 xl:flex"
                >
                    {SECTIONS.map(({ id, label }) => (
                        <a
                            key={id}
                            href={`#${id}`}
                            aria-current={current === id ? 'true' : undefined}
                            className={cn(
                                'relative py-2 text-[0.95rem] font-bold transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:rounded-full after:bg-primary after:transition-transform hover:text-primary',
                                current === id
                                    ? 'text-primary after:scale-x-100'
                                    : 'after:scale-x-0',
                            )}
                        >
                            {t(label)}
                        </a>
                    ))}
                </nav>
                <div className="ml-auto flex items-center gap-1 xl:ml-0">
                    <LanguageSwitch />
                    <div className="hidden items-center gap-1 md:flex">
                        {actions}
                    </div>
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="xl:hidden"
                                aria-label={t('nav.menu')}
                            >
                                <Menu className="size-6" aria-hidden />
                            </Button>
                        </SheetTrigger>
                        <SheetContent
                            // Halaman terkunci selama menu terbuka, jadi pindah bagian setelah menu tertutup.
                            onCloseAutoFocus={(event) => {
                                if (!target.current) return;
                                event.preventDefault();
                                document
                                    .getElementById(target.current)
                                    ?.scrollIntoView();
                                target.current = null;
                            }}
                        >
                            <SheetHeader>
                                <SheetTitle>{t('nav.menu')}</SheetTitle>
                                <SheetDescription className="sr-only">
                                    {t('nav.menuText')}
                                </SheetDescription>
                            </SheetHeader>
                            <nav
                                aria-label={t('nav.menu')}
                                className="grid px-4"
                            >
                                {SECTIONS.map(({ id, label }) => (
                                    <a
                                        key={id}
                                        href={`#${id}`}
                                        onClick={(event) => {
                                            event.preventDefault();
                                            target.current = id;
                                            setOpen(false);
                                        }}
                                        className="rounded-lg px-3 py-3 text-lg font-bold hover:bg-accent"
                                    >
                                        {t(label)}
                                    </a>
                                ))}
                            </nav>
                            <div className="mt-auto grid gap-2 p-4 md:hidden">
                                {actions}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
