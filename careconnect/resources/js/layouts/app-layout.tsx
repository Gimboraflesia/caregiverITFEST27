import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { AppNav } from '@/components/nav/app-nav';
import { PageSkeleton } from '@/components/page-skeleton';
import { usePendingVisit } from '@/hooks/use-pending-visit';
import { cn } from '@/lib/utils';

export default function AppLayout({ children }: { children: ReactNode }) {
    const here = usePage().url.split('?')[0]!;
    const { url, slow } = usePendingVisit();
    const path = url?.pathname ?? here;

    return (
        <div className="min-h-svh overflow-x-clip bg-app">
            <AppNav path={path} />
            <main
                aria-busy={slow}
                className={cn(
                    'pt-20 transition-opacity duration-300 lg:pt-4 lg:pl-68 print:pt-0',
                    // Tab atau saringan di halaman yang sama: isinya cukup diredupkan.
                    slow && path === here && 'pointer-events-none opacity-45',
                )}
            >
                {children}
            </main>
            {slow && path !== here && (
                <PageSkeleton path={path} className="lg:pt-4 lg:pl-68" />
            )}
        </div>
    );
}
