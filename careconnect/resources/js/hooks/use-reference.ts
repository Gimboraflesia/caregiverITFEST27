import { usePage } from '@inertiajs/react';
import { useI18n } from '@/i18n';

/** Area, kebutuhan, dan kategori beserta namanya dalam bahasa yang aktif. */
export function useReference() {
    const { reference } = usePage().props;
    const { named } = useI18n();
    const nameOf = (items: Parameters<typeof named>[0][], id: string) => {
        const item = items.find((i) => 'id' in i && i.id === id);
        return item ? named(item) : id;
    };

    return {
        ...reference,
        activeCategories: reference.categories.filter((c) => c.active),
        areaName: (id: string | null) =>
            reference.areas.find((a) => a.id === id)?.name ?? '',
        needName: (id: string) => nameOf(reference.needs, id),
        categoryName: (id: string) => nameOf(reference.categories, id),
    };
}
