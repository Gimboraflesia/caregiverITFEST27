import { Link, router, usePage } from '@inertiajs/react';
import { LayoutGrid, LogOut, Settings } from 'lucide-react';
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
import { dashboard, logout } from '@/routes';
import { edit } from '@/routes/profile';

export function AppSidebar() {
    const { t } = useI18n();
    const { url } = usePage();
    const items = [
        { href: dashboard(), label: t('nav.dashboard'), icon: LayoutGrid },
        { href: edit(), label: t('nav.settings'), icon: Settings },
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
                                    className="h-11"
                                    isActive={url.startsWith(item.href.url)}
                                    tooltip={{ children: item.label }}
                                >
                                    <Link href={item.href}>
                                        <item.icon aria-hidden />
                                        <span>{item.label}</span>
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
