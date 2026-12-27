import { Baby, Brain, HeartPulse, House, Utensils } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { Choices } from '@/components/care/form';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { groupNeeds, offeredNeeds, type NeedGroup } from '@/lib/needs';

const LOOK: Record<NeedGroup, [LucideIcon, string]> = {
    daily: [Utensils, 'bg-secondary'],
    health: [HeartPulse, 'bg-coral-soft'],
    mind: [Brain, 'bg-lilac-soft'],
    child: [Baby, 'bg-sunny-soft'],
    home: [House, 'bg-tangerine-soft'],
};

/** Daftar kebutuhan atau keahlian, dibagi per kategori supaya tidak jadi satu daftar panjang. */
export function NeedChoices({
    typical,
    ...props
}: {
    name: string;
    label: string;
    hint?: string;
    error?: string;
    value: string[];
    onChange: (value: string[]) => void;
    /** Kebutuhan yang umum untuk jenis perawatan yang dipilih, tampil lebih dulu. */
    typical?: string[];
}) {
    const { t } = useI18n();
    const { needs, needName } = useReference();
    // Pilihan lama yang dilepas tetap terlihat sampai halaman ditutup.
    const [chosen] = useState(props.value);

    return (
        <Choices
            {...props}
            groups={groupNeeds(
                offeredNeeds(
                    needs.map((n) => n.id),
                    chosen,
                ),
                typical,
            ).map(({ key, ids }) => {
                const [icon, tone] = LOOK[key];
                return {
                    key,
                    icon,
                    tone,
                    label: t(`needGroup.${key}`),
                    options: ids.map((id) => ({
                        value: id,
                        label: needName(id),
                    })),
                };
            })}
        />
    );
}
