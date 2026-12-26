import { router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_ICONS, CategoryIcon } from '@/components/care/category-icon';
import { Choices, TextField } from '@/components/care/form';
import { Modal } from '@/components/care/modal';
import { Badge, Page } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import type { Category } from '@/lib/types';
import { save } from '@/routes/admin/categories';

const BLANK: Category = {
    id: '',
    name_en: '',
    name_id: '',
    blurb_en: '',
    blurb_id: '',
    icon: 'heart',
    active: true,
    needs: [],
};
const slug = (text: string) =>
    text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40);

function CategoryForm({
    category,
    onDone,
}: {
    category: Category;
    onDone: () => void;
}) {
    const { t } = useI18n();
    const { needs, needName } = useReference();
    const form = useForm(category);
    const { data, setData, errors } = form;
    const text = (name: 'name_en' | 'name_id' | 'blurb_en' | 'blurb_id') => ({
        name,
        label: t(`category.${name}`),
        value: data[name] ?? '',
        onChange: (e: { target: { value: string } }) =>
            setData(name, e.target.value),
        error: errors[name],
    });
    // Kode dibuat dari nama Inggris saat menambah, lalu tidak berubah lagi.
    const id = category.id || slug(data.name_en);
    form.transform((values) => ({ ...values, id }));

    return (
        <form
            className="grid grid-cols-[minmax(0,1fr)] gap-5"
            onSubmit={(e) => {
                e.preventDefault();
                form.submit(save(id || 'baru'), {
                    preserveScroll: true,
                    onSuccess: onDone,
                });
            }}
        >
            <TextField maxLength={80} required {...text('name_id')} />
            <TextField maxLength={80} required {...text('name_en')} />
            <TextField maxLength={255} {...text('blurb_id')} />
            <TextField maxLength={255} {...text('blurb_en')} />
            <fieldset>
                <legend className="mb-2 text-sm font-medium">
                    {t('category.icon')}
                </legend>
                <div className="flex flex-wrap gap-2">
                    {Object.keys(CATEGORY_ICONS).map((icon) => (
                        <label
                            key={icon}
                            className="grid size-11 cursor-pointer place-items-center rounded-xl border bg-background has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring"
                        >
                            <input
                                type="radio"
                                name="icon"
                                value={icon}
                                aria-label={icon.replaceAll('-', ' ')}
                                checked={data.icon === icon}
                                onChange={() => setData('icon', icon)}
                                className="sr-only"
                            />
                            <CategoryIcon icon={icon} className="size-5" />
                        </label>
                    ))}
                </div>
            </fieldset>
            <Choices
                name="needs"
                label={t('category.needs')}
                options={needs.map((n) => ({
                    value: n.id,
                    label: needName(n.id),
                }))}
                value={data.needs}
                onChange={(value) => setData('needs', value)}
                error={errors.needs}
            />
            {errors.id && (
                <p role="alert" className="text-sm text-red-700">
                    {errors.id}
                </p>
            )}
            <Button type="submit" disabled={form.processing}>
                {form.processing && <Spinner />}
                {t('category.save')}
            </Button>
        </form>
    );
}

export default function Categories({
    usage,
}: {
    usage: Record<string, { caregivers: number; bookings: number }>;
}) {
    const { t, language } = useI18n();
    const { categories, categoryName } = useReference();
    const [editing, setEditing] = useState<Category | null>(null);
    const onlyOne = categories.filter((c) => c.active).length === 1;

    return (
        <Page
            title={t('menu.categories')}
            description={t('category.text')}
            actions={
                <Button onClick={() => setEditing(BLANK)}>
                    <Plus aria-hidden />
                    {t('category.add')}
                </Button>
            }
        >
            <ul className="grid gap-3">
                {categories.map((c) => (
                    <li
                        key={c.id}
                        className="flex flex-wrap items-center gap-4 rounded-2xl bg-card p-4 shadow-card"
                    >
                        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                            <CategoryIcon icon={c.icon} className="size-6" />
                        </span>
                        <div className="min-w-0 flex-1 basis-56">
                            <p className="flex flex-wrap items-center gap-2 font-bold">
                                {categoryName(c.id)}
                                {!c.active && (
                                    <Badge>{t('category.off')}</Badge>
                                )}
                            </p>
                            <p className="text-sm">
                                {language === 'id' ? c.blurb_id : c.blurb_en}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {t('category.usage', {
                                    caregivers: usage[c.id]?.caregivers ?? 0,
                                    bookings: usage[c.id]?.bookings ?? 0,
                                })}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setEditing(c)}
                            >
                                {t('form.edit')}
                            </Button>
                            <Button
                                variant="ghost"
                                disabled={c.active && onlyOne}
                                title={
                                    c.active && onlyOne
                                        ? t('category.last')
                                        : undefined
                                }
                                onClick={() =>
                                    router.visit(save(c.id), {
                                        data: { ...c, active: !c.active },
                                        preserveScroll: true,
                                    })
                                }
                            >
                                {t(
                                    c.active
                                        ? 'category.turnOff'
                                        : 'category.turnOn',
                                )}
                            </Button>
                        </div>
                    </li>
                ))}
            </ul>
            <Modal
                open={editing !== null}
                onClose={() => setEditing(null)}
                title={t(editing?.id ? 'category.edit' : 'category.add')}
            >
                {editing && (
                    <CategoryForm
                        category={editing}
                        onDone={() => setEditing(null)}
                    />
                )}
            </Modal>
        </Page>
    );
}
