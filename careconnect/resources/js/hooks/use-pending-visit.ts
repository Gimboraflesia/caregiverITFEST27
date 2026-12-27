import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/** Halaman yang datang lebih cepat dari ini tidak perlu kerangka, supaya layar tidak berkedip. */
const PATIENCE = 140;

/** Halaman tujuan selama masih dimuat. `slow` menyala kalau servernya butuh waktu. */
export function usePendingVisit(): { url: URL | null; slow: boolean } {
    const [url, setUrl] = useState<URL | null>(null);
    const [slow, setSlow] = useState(false);

    useEffect(() => {
        let current: string | undefined;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const stops = [
            router.on('start', ({ detail: { visit } }) => {
                // Pengiriman form dan pembaruan sebagian punya penandanya sendiri.
                if (
                    visit.method !== 'get' ||
                    visit.async ||
                    visit.prefetch ||
                    visit.only.length > 0
                )
                    return;
                current = visit.id;
                clearTimeout(timer);
                timer = setTimeout(() => setSlow(true), PATIENCE);
                setUrl(visit.url);
            }),
            router.on('finish', ({ detail: { visit } }) => {
                if (visit.id !== current) return;
                clearTimeout(timer);
                setSlow(false);
                setUrl(null);
            }),
        ];

        return () => {
            clearTimeout(timer);
            stops.forEach((stop) => stop());
        };
    }, []);

    return { url, slow };
}
