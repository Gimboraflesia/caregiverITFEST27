import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, Settings } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useI18n } from '@/i18n';
import { NAVIGATION } from '@/lib/navigation';
import { dashboard, logout } from '@/routes';
import { edit } from '@/routes/profile';

export function AppSidebar() {
    const { t } = useI18n();
    const { url, props } = usePage();
    const path = url.split('?')[0];
    const role = props.auth.user?.role;
    const items = [
        ...(role ? NAVIGATION[role] : []),
        { href: edit(), label: 'nav.settings', icon: Settings } as const,
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <Link href={dashboard()} className="flex items-center">
                    <AppLogo />
                </Link>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarMenu>
                        {items.map((item) => (
                            <SidebarMenuItem key={item.href.url}>
                                <SidebarMenuButton
                                    asChild
                                    className="h-11 rounded-lg px-3 font-semibold data-[active=true]:font-bold"
                                    isActive={`${path}/`.startsWith(
                                        `${item.href.url}/`,
                                    )}
                                    tooltip={{ children: t(item.label) }}
                                >
                                    <Link href={item.href}>
                                        <item.icon aria-hidden />
                                        <span>{t(item.label)}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            className="h-11"
                            tooltip={{ children: t('nav.logout') }}
                            onClick={() => {
                                router.flushAll();
                                router.visit(logout());
                            }}
                        >
                            <LogOut aria-hidden />
                            <span>{t('nav.logout')}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
