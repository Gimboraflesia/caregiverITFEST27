import { router, usePage } from '@inertiajs/react';
import { SearchX } from 'lucide-react';
import { useState } from 'react';
import { ActionDialog } from '@/components/care/action-dialog';
import { SelectField, TextField } from '@/components/care/form';
import { Badge, Empty, Page, Pager, Photo } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import type { Paginated, Role } from '@/lib/types';
import { users as index } from '@/routes/admin';
import { suspend } from '@/routes/admin/users';

type Row = {
    id: number;
    name: string;
    email: string;
    role: Role;
    suspended: boolean;
};

export default function Users({
    users,
    filters,
}: {
    users: Paginated<Row>;
    filters: { q: string; role: string };
}) {
    const { t } = useI18n();
    const me = usePage().props.auth.user!.id;
    const [q, setQ] = useState(filters.q);
    const search = (role = filters.role) =>
        router.visit(
            index({
                query: { q: q.trim() || undefined, role: role || undefined },
            }),
            { preserveState: true, preserveScroll: true },
        );

    return (
        <Page title={t('menu.users')} description={t('users.text')}>
            <form
                className="grid grid-cols-[minmax(0,1fr)] items-end gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto]"
                onSubmit={(e) => {
                    e.preventDefault();
                    search();
                }}
            >
                <TextField
                    name="q"
                    type="search"
                    label={t('users.search')}
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                />
                <SelectField
                    name="role"
                    label={t('users.role')}
                    empty={t('form.any')}
                    value={filters.role}
                    onChange={(e) => search(e.target.value)}
                    options={(['seeker', 'caregiver', 'admin'] as const).map(
                        (r) => ({ value: r, label: t(`role.${r}`) }),
                    )}
                />
                <Button type="submit" className="h-11">
                    {t('users.find')}
                </Button>
            </form>
            {users.data.length === 0 ? (
                <Empty
                    icon={SearchX}
                    title={t('users.none')}
                    text={t('users.noneText')}
                />
            ) : (
                <ul className="grid gap-3">
                    {users.data.map((u) => (
                        <li
                            key={u.id}
                            className="flex flex-wrap items-center gap-4 rounded-2xl bg-card p-4 shadow-card"
                        >
                            <Photo name={u.name} />
                            <div className="min-w-0 flex-1 basis-44 [overflow-wrap:anywhere]">
                                <p className="font-bold">{u.name}</p>
                                <p className="text-sm text-muted-foreground">
                                    {u.email}
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 max-sm:w-full max-sm:justify-between">
                                <Badge>{t(`role.${u.role}`)}</Badge>
                                {u.suspended && (
                                    <Badge tone="bad">
                                        {t('users.suspended')}
                                    </Badge>
                                )}
                                {u.id !== me && u.role !== 'admin' && (
                                    <ActionDialog
                                        label={t(
                                            u.suspended
                                                ? 'users.restore'
                                                : 'users.suspend',
                                        )}
                                        title={t(
                                            u.suspended
                                                ? 'users.restoreAsk'
                                                : 'users.suspendAsk',
                                            { name: u.name },
                                        )}
                                        text={t(
                                            u.suspended
                                                ? 'users.restoreText'
                                                : 'users.suspendText',
                                        )}
                                        action={suspend(u.id)}
                                        data={{ suspended: !u.suspended }}
                                        variant={
                                            u.suspended
                                                ? 'outline'
                                                : 'destructive'
                                        }
                                    />
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            <Pager page={users} />
        </Page>
    );
}
