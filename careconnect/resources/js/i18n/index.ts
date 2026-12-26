import { router, usePage } from '@inertiajs/react';
import { update } from '@/routes/language';
import { en } from './en';
import { id } from './id';
import { pagesEn } from './pages-en';
import { pagesId } from './pages-id';

export type Language = 'id' | 'en';
export type TextKey = keyof typeof en | keyof typeof pagesEn;

const DICTIONARY: Record<Language, Record<TextKey, string>> = {
    id: { ...id, ...pagesId },
    en: { ...en, ...pagesEn },
};

/** Bahasa datang dari server, jadi pesan validasi dan antarmuka selalu sama. */
export function useI18n() {
    const { language } = usePage().props;
    const locale = language === 'id' ? 'id-ID' : 'en-GB';
    const format = (value: string, options: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat(locale, options).format(new Date(value));

    return {
        language,
        t: (
            key: TextKey,
            params: Record<string, string | number> = {},
        ): string =>
            DICTIONARY[language][key].replace(/\{(\w+)\}/g, (match, name) =>
                String(params[name as string] ?? match),
            ),
        /** Nama dari database punya dua kolom bahasa. */
        named: (item: { name_en: string; name_id: string }): string =>
            language === 'id' ? item.name_id : item.name_en,
        /** Tanggal tanpa jam, misalnya tanggal mulai. */
        date: (value: string): string =>
            format(value, { dateStyle: 'medium', timeZone: 'UTC' }),
        shortDate: (value: string): string =>
            format(value, { day: 'numeric', month: 'short', timeZone: 'UTC' }),
        weekday: (value: string): string =>
            format(value, { weekday: 'long', timeZone: 'UTC' }),
        /** Waktu kejadian, selalu dalam WIB. */
        dateTime: (value: string): string =>
            format(value, {
                dateStyle: 'medium',
                timeStyle: 'short',
                timeZone: 'Asia/Jakarta',
            }),
        /** Hari kejadian dalam WIB, tanpa jam. */
        eventDay: (value: string): string =>
            format(value, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                timeZone: 'Asia/Jakarta',
            }),
        time: (value: string): string =>
            format(value, { timeStyle: 'short', timeZone: 'Asia/Jakarta' }),
        number: (value: number): string =>
            value.toLocaleString(locale, { maximumFractionDigits: 1 }),
        money: (value: number): string =>
            `Rp${value.toLocaleString(language === 'id' ? 'id-ID' : 'en-US')}`,
        list: (items: string[]): string =>
            new Intl.ListFormat(locale, { type: 'conjunction' }).format(items),
        switchLanguage: () =>
            router.visit(update(), {
                data: { language: language === 'id' ? 'en' : 'id' },
                preserveScroll: true,
                preserveState: true,
            }),
    };
}
