import type { ReactNode } from 'react';
import { AppNav } from '@/components/nav/app-nav';

export default function AppLayout({ children }: { children: ReactNode }) {
    return (
        <div className="min-h-svh overflow-x-clip bg-app">
            <AppNav />
            <main className="pt-20 lg:pt-26 print:pt-0">{children}</main>
        </div>
    );
}
