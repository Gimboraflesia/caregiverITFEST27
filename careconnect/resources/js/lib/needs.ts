/** Kelompok kebutuhan menurut tempatnya dalam keseharian. Id-nya sama dengan tabel `needs`. */
export const NEED_GROUPS = {
    daily: ['mobility', 'hygiene', 'meals'],
    health: ['transport', 'medication', 'nursing', 'rehab', 'other'],
    mind: ['dementia', 'special', 'behav'],
    child: ['infant', 'childdev'],
    home: ['companion', 'night', 'housework'],
} as const satisfies Record<string, readonly string[]>;

/** Tidak ditawarkan lagi, tetapi tetap tampil di data lama yang sudah memilihnya. */
const RETIRED = ['housework'];

export const offeredNeeds = (ids: string[], chosen: string[] = []) =>
    ids.filter((id) => !RETIRED.includes(id) || chosen.includes(id));

export type NeedGroup = keyof typeof NEED_GROUPS;

/**
 * Membagi kebutuhan ke kelompoknya. Yang ada di `typical` didahulukan, begitu juga kelompok yang
 * paling banyak memuatnya. Kebutuhan yang belum dikenal masuk kelompok terakhir, supaya tidak hilang.
 */
export function groupNeeds(
    ids: string[],
    typical: string[] = [],
): { key: NeedGroup; ids: string[] }[] {
    const keys = Object.keys(NEED_GROUPS) as NeedGroup[];
    const groupOf = (id: string) =>
        keys.find((key) =>
            (NEED_GROUPS[key] as readonly string[]).includes(id),
        ) ?? 'home';
    const common = (list: string[]) =>
        list.filter((id) => typical.includes(id)).length;

    return keys
        .map((key) => ({
            key,
            ids: ids
                .filter((id) => groupOf(id) === key)
                .sort(
                    (a, b) =>
                        Number(typical.includes(b)) -
                        Number(typical.includes(a)),
                ),
        }))
        .filter((group) => group.ids.length > 0)
        .sort((a, b) => common(b.ids) - common(a.ids));
}
