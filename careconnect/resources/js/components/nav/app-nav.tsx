import { Link, usePage } from '@inertiajs/react';
import { Ellipsis } from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import { NotificationBell } from '@/components/care/notification-bell';
import { LanguageSwitch } from '@/components/language-switch';
import { BottomNav } from '@/components/nav/bottom-nav';
import { Capsule, CapsuleNav, capsuleItem } from '@/components/nav/capsule';
import { MoreMenu } from '@/components/nav/more-menu';
import { useI18n } from '@/i18n';
import { NAVIGATION, TAB_COUNT } from '@/lib/navigation';
import { home } from '@/routes';

/** Navigasi halaman dalam: kapsul di atas, dan bar bawah di layar kecil. */
export function AppNav() {
    const { t } = useI18n();
    const { url, props } = usePage();
    const [open, setOpen] = useState(false);
    const role = props.auth.user?.role;
    const items = role ? NAVIGATION[role] : [];
    const tabs = items.slice(0, TAB_COUNT);
    // Catatan perawatan sebuah pemesanan termasuk menu Perawatan.
    const path = `${url.split('?')[0]}/`.replace(
        /^\/bookings\/\d+\/care\//,
        '/care/',
    );
    const current = items.find((item) => path.startsWith(`${item.href.url}/`))
        ?.href.url;
    const active = tabs.some((tab) => tab.href.url === current)
        ? current
        : 'more';

    return (
        <>
            <Capsule>
                <Link href={home()} className="flex items-center rounded-full">
                    <AppLogo />
                </Link>
                <CapsuleNav
                    label={t('nav.menu')}
                    active={active}
                    className="mx-auto hidden lg:flex"
                >
                    {tabs.map((item) => (
                        <Link
                            key={item.href.url}
                            href={item.href}
                            data-active={item.href.url === active}
                            aria-current={
                                item.href.url === active ? 'page' : undefined
                            }
                            className={capsuleItem}
                        >
                            <item.icon className="size-4.5" aria-hidden />
                            {t(item.tab ?? item.label)}
                        </Link>
                    ))}
                    <button
                        type="button"
                        data-active={active === 'more'}
                        aria-haspopup="dialog"
                        onClick={() => setOpen(true)}
                        className={capsuleItem}
                    >
                        <Ellipsis className="size-4.5" aria-hidden />
                        {t('nav.more')}
                    </button>
                </CapsuleNav>
                <div className="ml-auto flex items-center lg:ml-0">
                    <LanguageSwitch />
                    <NotificationBell />
                </div>
            </Capsule>
            <BottomNav
                label={t('nav.menu')}
                active={active}
                items={[
                    ...tabs.map((item) => ({
                        key: item.href.url,
                        label: t(item.tab ?? item.label),
                        icon: item.icon,
                        href: item.href,
                    })),
                    {
                        key: 'more',
                        label: t('nav.more'),
                        icon: Ellipsis,
                        onSelect: () => setOpen(true),
                    },
                ]}
            />
            <MoreMenu
                open={open}
                onOpenChange={setOpen}
                items={items.slice(TAB_COUNT)}
                activeUrl={current}
            />
        </>
    );
}
