import { Plus, X } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/i18n';

/** Daftar baris yang bisa ditambah dan dihapus. Satu baris bisa punya beberapa kolom. */
export function RowsField({
    name,
    label,
    columns,
    rows,
    onChange,
    errors,
    max = 12,
}: {
    name: string;
    label: string;
    columns: { label: string; type?: 'text' | 'number'; maxLength?: number }[];
    rows: string[][];
    onChange: (rows: string[][]) => void;
    errors: Record<string, string | undefined>;
    max?: number;
}) {
    const { t } = useI18n();
    const found = Object.entries(errors).find(
        ([key]) => key === name || key.startsWith(`${name}.`),
    )?.[1];
    const set = (row: number, column: number, value: string) =>
        onChange(
            rows.map((r, i) =>
                i === row ? r.map((v, j) => (j === column ? value : v)) : r,
            ),
        );

    return (
        <fieldset className="grid min-w-0 gap-3">
            <legend className="mb-2 text-sm font-medium">{label}</legend>
            {rows.map((row, i) => (
                <div key={i} className="flex items-start gap-2">
                    <div
                        className="grid min-w-0 flex-1 gap-2 sm:[grid-auto-columns:minmax(0,1fr)] sm:grid-flow-col"
                        role="group"
                        aria-label={`${label} ${i + 1}`}
                    >
                        {columns.map((c, j) => (
                            <Input
                                key={c.label}
                                type={c.type ?? 'text'}
                                aria-label={`${c.label} ${i + 1}`}
                                placeholder={c.label}
                                maxLength={c.maxLength}
                                value={row[j]}
                                required
                                className="h-11 rounded-xl bg-background"
                                onChange={(e) => set(i, j, e.target.value)}
                            />
                        ))}
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        className="size-11"
                        aria-label={t('form.remove', {
                            item: `${label} ${i + 1}`,
                        })}
                        onClick={() => onChange(rows.filter((_, j) => j !== i))}
                    >
                        <X aria-hidden />
                    </Button>
                </div>
            ))}
            <InputError role="alert" message={found} />
            {rows.length < max && (
                <Button
                    type="button"
                    variant="outline"
                    className="justify-self-start"
                    onClick={() => onChange([...rows, columns.map(() => '')])}
                >
                    <Plus aria-hidden />
                    {t('form.add')}
                </Button>
            )}
        </fieldset>
    );
}
