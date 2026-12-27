import { Link, usePage } from '@inertiajs/react';
import * as Dialog from '@radix-ui/react-dialog';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import AppLogo from '@/components/app-logo';
import {
    NoticeWatcher,
    NotificationBell,
} from '@/components/care/notification-bell';
import { BottomNav } from '@/components/nav/bottom-nav';
import { Capsule } from '@/components/nav/capsule';
import { SideMenu } from '@/components/nav/side-menu';
import { useI18n } from '@/i18n';
import { NAVIGATION, TAB_COUNT } from '@/lib/navigation';
import { home } from '@/routes';

const ROUND =
    'grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none';

/**
 * Navigasi halaman dalam. Layar lebar: menu samping kiri yang selalu terbuka. Layar kecil: bar bawah
 * untuk menu utama, dan tombol di kiri atas yang membuka menu lengkap dari kiri. `path` boleh
 * halaman yang masih dimuat, jadi menunya langsung berpindah saat ditekan.
 */
export function AppNav({ path: here }: { path: string }) {
    const { t } = useI18n();
    const { props } = usePage();
    const [open, setOpen] = useState(false);
    const role = props.auth.user?.role;
    const items = role ? NAVIGATION[role] : [];
    // Catatan perawatan sebuah pemesanan termasuk menu Perawatan.
    const path = `${here}/`.replace(/^\/bookings\/\d+\/care\//, '/care/');
    const active = items.find((item) => path.startsWith(`${item.href.url}/`))
        ?.href.url;

    return (
        <>
            <NoticeWatcher />
            <aside className="fixed inset-y-4 left-4 z-40 hidden w-64 rounded-3xl bg-card shadow-float lg:block print:hidden">
                <SideMenu
                    items={items}
                    active={active}
                    corner={<NotificationBell />}
                />
            </aside>
            <div className="lg:hidden">
                <Capsule>
                    <Dialog.Root open={open} onOpenChange={setOpen}>
                        <Dialog.Trigger
                            className={`${ROUND} -ml-2`}
                            aria-label={t('nav.open')}
                        >
                            <Menu className="size-6" aria-hidden />
                        </Dialog.Trigger>
                        <Dialog.Portal>
                            <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/45 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 lg:hidden" />
                            <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[min(20rem,86vw)] rounded-r-[2rem] bg-card pb-[env(safe-area-inset-bottom)] shadow-float duration-300 outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left lg:hidden">
                                <Dialog.Title className="sr-only">
                                    {t('nav.menu')}
                                </Dialog.Title>
                                <Dialog.Description className="sr-only">
                                    {t('nav.menuText')}
                                </Dialog.Description>
                                <SideMenu
                                    items={items}
                                    active={active}
                                    onNavigate={() => setOpen(false)}
                                    corner={
                                        <Dialog.Close
                                            className={ROUND}
                                            aria-label={t('nav.close')}
                                        >
                                            <X className="size-5" aria-hidden />
                                        </Dialog.Close>
                                    }
                                />
                            </Dialog.Content>
                        </Dialog.Portal>
                    </Dialog.Root>
                    <Link
                        href={home()}
                        className="flex items-center rounded-full"
                    >
                        <AppLogo />
                    </Link>
                    <div className="ml-auto">
                        <NotificationBell />
                    </div>
                </Capsule>
                <BottomNav
                    label={t('nav.main')}
                    active={active}
                    items={items.slice(0, TAB_COUNT).map((item) => ({
                        key: item.href.url,
                        label: t(item.tab ?? item.label),
                        icon: item.icon,
                        href: item.href,
                    }))}
                />
            </div>
        </>
    );
}
