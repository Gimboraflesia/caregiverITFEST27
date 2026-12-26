import { useI18n } from '@/i18n';

/** Pemeriksaan ringan sebelum dikirim. Server tetap memeriksa semuanya lagi. */
export function useChecks() {
    const { t } = useI18n();
    return {
        filled: (value: string | number) =>
            String(value).trim() ? undefined : t('form.required'),
        picked: (value: unknown[] | object) =>
            Object.keys(value).length ? undefined : t('form.pickOne'),
        email: (value: string) =>
            /^\S+@\S+\.\S+$/.test(value.trim()) ? undefined : t('form.email'),
        phone: (value: string) =>
            /^\+?[0-9 ()-]{8,}$/.test(value.trim())
                ? undefined
                : t('form.phone'),
        between: (value: string | number, min: number, max: number) =>
            String(value).trim() && Number(value) >= min && Number(value) <= max
                ? undefined
                : t('form.between', { min, max }),
        minText: (value: string, count: number) =>
            value.trim().length >= count
                ? undefined
                : t('form.minText', { count }),
    };
}
