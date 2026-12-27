export const PASSWORD_MIN = 8;

/** Syarat kata sandi. Harus sama dengan `Password::defaults()` di AppServiceProvider. */
export const PASSWORD_RULES = [
    { key: 'length', ok: (v: string) => Array.from(v).length >= PASSWORD_MIN },
    {
        key: 'mixed',
        ok: (v: string) => /\p{Ll}/u.test(v) && /\p{Lu}/u.test(v),
    },
    { key: 'number', ok: (v: string) => /\p{N}/u.test(v) },
] as const;

export type PasswordLevel = 'empty' | 'bad' | 'weak' | 'good';

/** Merah: belum 8 karakter. Kuning: sudah 8, tapi ada syarat yang kurang. Hijau: bisa dipakai. */
export function passwordLevel(value: string): PasswordLevel {
    if (!value) return 'empty';
    if (!PASSWORD_RULES[0].ok(value)) return 'bad';
    return PASSWORD_RULES.every((rule) => rule.ok(value)) ? 'good' : 'weak';
}
