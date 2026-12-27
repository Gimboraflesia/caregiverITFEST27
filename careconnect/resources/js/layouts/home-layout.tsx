import type { ReactNode } from 'react';
import { PageSkeleton } from '@/components/page-skeleton';
import { usePendingVisit } from '@/hooks/use-pending-visit';

/** Halaman depan mengatur tata letaknya sendiri. Di sini cuma kerangka halaman berikutnya. */
export default function HomeLayout({ children }: { children: ReactNode }) {
    const { url, slow } = usePendingVisit();

    return (
        <>
            {children}
            {slow && url && <PageSkeleton path={url.pathname} />}
        </>
    );
}
