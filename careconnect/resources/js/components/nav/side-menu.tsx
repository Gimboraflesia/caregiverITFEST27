import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, Settings } from 'lucide-react';
import type { ReactNode } from 'react';
import AppLogo from '@/components/app-logo';
import { Photo } from '@/components/care/ui';
import { LanguageSwitch } from '@/components/language-switch';
import { useI18n } from '@/i18n';
import type { NavItem } from '@/lib/navigation';
import { home, logout } from '@/routes';
import { edit } from '@/routes/profile';

const ROW =
    'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 text-left font-bold transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:min-h-10.5';

/** Isi menu samping: semua halaman tanpa ada yang disembunyikan, lalu akun di bawahnya. */
export function SideMenu({
    items,
    active,
    corner,
    onNavigate,
}: {
    items: NavItem[];
    active: string | undefined;
    /** Tombol di sebelah logo. */
    corner?: ReactNode;
    onNavigate?: () => void;
}) {
    const { t } = useI18n();
    const { url, props } = usePage();
    const { user } = props.auth;
    const settings = edit();

    return (
        <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-1 p-4 pr-3 pb-2">
                <Link
                    href={home()}
                    onClick={onNavigate}
                    className="flex items-center rounded-full"
                >
                    <AppLogo />
                </Link>
                {corner}
            </div>
            <nav
                aria-label={t('nav.menu')}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2"
            >
                <ul className="grid gap-1">
                    {items.map(({ href, label, icon: Icon }) => (
                        <li key={href.url}>
                            <Link
                                href={href}
                                onClick={onNavigate}
                                aria-current={
                                    href.url === active ? 'page' : undefined
                                }
                                className={`${ROW} aria-[current=page]:bg-brand aria-[current=page]:text-primary-foreground aria-[current=page]:shadow-brand`}
                            >
                                <Icon className="size-5 shrink-0" aria-hidden />
                                {t(label)}
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
            <div className="grid gap-1 border-t p-3">
                {user && (
                    <Link
                        href={settings}
                        onClick={onNavigate}
                        aria-current={
                            url.startsWith(settings.url) ? 'page' : undefined
                        }
                        className={`${ROW} py-1.5 aria-[current=page]:bg-secondary`}
                    >
                        <Photo name={user.name} className="size-10" />
                        <span className="grid min-w-0 flex-1 leading-tight">
                            <span className="truncate">{user.name}</span>
                            <span className="text-sm font-medium text-muted-foreground">
                                {t('nav.settings')}
                            </span>
                        </span>
                        <Settings
                            className="size-4.5 shrink-0 text-muted-foreground"
                            aria-hidden
                        />
                    </Link>
                )}
                <div className="flex items-center justify-between">
                    <button
                        type="button"
                        className={`${ROW} w-auto`}
                        onClick={() => {
                            router.flushAll();
                            router.visit(logout());
                        }}
                    >
                        <LogOut className="size-5 shrink-0" aria-hidden />
                        {t('nav.logout')}
                    </button>
                    <LanguageSwitch compact />
                </div>
            </div>
        </div>
    );
}
