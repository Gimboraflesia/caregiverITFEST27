import { useEffect, useRef, useState } from 'react';
import type { Errors } from '@/components/care/wizard';

/** Jeda mengetik sebelum isian dinilai, supaya pesannya tidak muncul di huruf pertama. */
const PAUSE = 700;

/**
 * Pesan salah yang muncul saat isian ditinggalkan atau berhenti diketik, dan hilang begitu benar.
 * `errors` adalah hasil pemeriksaan isian saat ini, `shown` pesan dari tombol Lanjut atau server.
 */
export function useLiveErrors(errors: Errors, shown: Errors) {
    const [seen, setSeen] = useState<string[]>([]);
    const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

    useEffect(() => {
        const pending = timers.current;
        return () => Object.values(pending).forEach(clearTimeout);
    }, []);

    const judge = (name: string) => {
        clearTimeout(timers.current[name]);
        setSeen((names) => (names.includes(name) ? names : [...names, name]));
    };

    return {
        errorOf: (name: string) =>
            shown[name] ?? (seen.includes(name) ? errors[name] : undefined),
        /** Dipanggil saat isian diubah. */
        typing: (name: string) => {
            clearTimeout(timers.current[name]);
            // Kalau pesannya sudah tampil, langsung dinilai ulang di tiap huruf.
            if (shown[name]) judge(name);
            else timers.current[name] = setTimeout(() => judge(name), PAUSE);
        },
        /** Dipanggil saat isian ditinggalkan. Isian yang masih kosong ditagih saat menekan Lanjut. */
        left: (name: string, value: string) => {
            if (value) judge(name);
        },
    };
}
