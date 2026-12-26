import { useForm, usePage } from '@inertiajs/react';
import { Mail, Users } from 'lucide-react';
import { ActionDialog } from '@/components/care/action-dialog';
import { TextField } from '@/components/care/form';
import { Empty, Page, Panel, Photo } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';
import { destroy, store } from '@/routes/contacts';

export default function Contacts({
    contacts,
}: {
    contacts: { id: number; name: string; email: string }[];
}) {
    const { t } = useI18n();
    const user = usePage().props.auth.user!;
    const form = useForm({ name: '', email: '' });
    const mail = (email: string) =>
        `mailto:${email}?subject=${encodeURIComponent(t('contacts.subject'))}&body=${encodeURIComponent(t('contacts.body', { name: user.name }))}`;

    return (
        <Page title={t('menu.contacts')} description={t('contacts.text')}>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                {contacts.length === 0 ? (
                    <Empty
                        icon={Users}
                        title={t('contacts.none')}
                        text={t('contacts.noneText')}
                    />
                ) : (
                    <ul className="grid gap-3">
                        {contacts.map((c) => (
                            <li
                                key={c.id}
                                className="flex flex-wrap items-center gap-4 rounded-2xl bg-card p-4 shadow-card"
                            >
                                <Photo name={c.name || c.email} />
                                <div className="min-w-0 flex-1 basis-40 [overflow-wrap:anywhere]">
                                    <p className="font-bold">
                                        {c.name || c.email}
                                    </p>
                                    {c.name && (
                                        <p className="text-sm text-muted-foreground">
                                            {c.email}
                                        </p>
                                    )}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button asChild variant="outline">
                                        <a href={mail(c.email)}>
                                            <Mail aria-hidden />
                                            {t('contacts.mail')}
                                        </a>
                                    </Button>
                                    <ActionDialog
                                        label={t('contacts.remove')}
                                        title={t('contacts.removeAsk', {
                                            name: c.name || c.email,
                                        })}
                                        text={t('contacts.removeText')}
                                        action={destroy(c.id)}
                                        variant="destructive"
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
                <Panel title={t('contacts.add')}>
                    <form
                        className="grid gap-5"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.submit(store(), {
                                preserveScroll: true,
                                onSuccess: () => form.reset(),
                            });
                        }}
                    >
                        <TextField
                            name="name"
                            label={`${t('contacts.name')} (${t('form.optional').toLowerCase()})`}
                            maxLength={120}
                            value={form.data.name}
                            onChange={(e) =>
                                form.setData('name', e.target.value)
                            }
                            error={form.errors.name}
                        />
                        <TextField
                            name="email"
                            type="email"
                            label={t('field.email')}
                            required
                            value={form.data.email}
                            onChange={(e) =>
                                form.setData('email', e.target.value)
                            }
                            error={form.errors.email}
                        />
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            {t('contacts.add')}
                        </Button>
                        <p className="text-sm text-muted-foreground">
                            {t('contacts.private')}
                        </p>
                    </form>
                </Panel>
            </div>
        </Page>
    );
}
