import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AppSidebar } from '@/components/app-sidebar';
import { NotificationBell } from '@/components/care/notification-bell';
import { LanguageSwitch } from '@/components/language-switch';
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';

export default function AppLayout({ children }: { children: ReactNode }) {
    const { sidebarOpen } = usePage().props;

    return (
        <SidebarProvider defaultOpen={sidebarOpen}>
            <AppSidebar />
            <SidebarInset className="min-w-0 overflow-x-clip">
                <header className="flex h-16 shrink-0 items-center justify-between border-b px-4">
                    <SidebarTrigger className="size-11" />
                    <div className="flex items-center gap-1">
                        <LanguageSwitch />
                        <NotificationBell />
                    </div>
                </header>
                {children}
            </SidebarInset>
        </SidebarProvider>
    );
}
