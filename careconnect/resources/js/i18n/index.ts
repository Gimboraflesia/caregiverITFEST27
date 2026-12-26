import { router, usePage } from '@inertiajs/react';
import { update } from '@/routes/language';
import { en } from './en';
import { id } from './id';

export type Language = 'id' | 'en';
export type TextKey = keyof typeof en;

const DICTIONARY: Record<Language, Record<TextKey, string>> = { id, en };

/** Bahasa datang dari server, jadi pesan validasi dan antarmuka selalu sama. */
export function useI18n() {
    const { language } = usePage().props;

    return {
        language,
        t: (key: TextKey, params: Record<string, string> = {}): string =>
            DICTIONARY[language][key].replace(
                /\{(\w+)\}/g,
                (match, name: string) => params[name] ?? match,
            ),
        /** Nama dari database punya dua kolom bahasa. */
        named: (item: { name_en: string; name_id: string }): string =>
            language === 'id' ? item.name_id : item.name_en,
        date: (value: string): string =>
            new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-GB', {
                dateStyle: 'medium',
                timeZone: 'UTC',
            }).format(new Date(value)),
        money: (value: number): string =>
            `Rp${value.toLocaleString(language === 'id' ? 'id-ID' : 'en-US')}`,
        switchLanguage: () =>
            router.visit(update(), {
                data: { language: language === 'id' ? 'en' : 'id' },
                preserveScroll: true,
                preserveState: true,
            }),
    };
}
