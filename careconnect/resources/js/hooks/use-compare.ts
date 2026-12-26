import { useSyncExternalStore } from 'react';

const KEY = 'cc-compare';
export const COMPARE_LIMIT = 3;
const listeners = new Set<() => void>();
let ids: number[] | null = null;

function read(): number[] {
    if (ids) return ids;
    try {
        const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        ids = Array.isArray(saved)
            ? saved.filter((n) => typeof n === 'number').slice(0, COMPARE_LIMIT)
            : [];
    } catch {
        ids = [];
    }
    return ids;
}

function write(next: number[]) {
    ids = next;
    try {
        localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
        // Penyimpanan browser bisa dimatikan; pilihan tetap berlaku sampai halaman ditutup.
    }
    listeners.forEach((listener) => listener());
}

/** Daftar pembanding hanya disimpan di browser ini. */
export function useCompare() {
    const selected = useSyncExternalStore((listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
    }, read);

    return {
        selected,
        full: selected.length >= COMPARE_LIMIT,
        toggle: (id: number) =>
            write(
                selected.includes(id)
                    ? selected.filter((i) => i !== id)
                    : [...selected, id].slice(0, COMPARE_LIMIT),
            ),
        clear: () => write([]),
    };
}
