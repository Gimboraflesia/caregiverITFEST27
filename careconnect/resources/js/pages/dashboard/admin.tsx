import { Link } from '@inertiajs/react';
import {
    CalendarDays,
    FileCheck,
    MessageSquareWarning,
    ShieldCheck,
    Star,
    Users,
} from 'lucide-react';
import { Bars } from '@/components/care/bars';
import { Badge, Page, Panel, Stat } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useReference } from '@/hooks/use-reference';
import { useI18n, type TextKey } from '@/i18n';
import type { BookingStatus, CheckKind } from '@/lib/types';
import { caregivers, moderation } from '@/routes/admin';

const STATUSES: BookingStatus[] = [
    'pending',
    'confirmed',
    'active',
    'completed',
    'declined',
    'cancelled',
];

export default function AdminDashboard({
    counts,
    byStatus,
    byCategory,
    checkQueue,
    complaints,
}: {
    counts: Record<
        | 'users'
        | 'bookings'
        | 'applications'
        | 'checks'
        | 'complaints'
        | 'feedback',
        number
    >;
    byStatus: Partial<Record<BookingStatus, number>>;
    byCategory: Record<string, number>;
    checkQueue: { id: number; kind: CheckKind; caregiver: string }[];
    complaints: {
        id: number;
        category: string;
        severity: 'low' | 'medium' | 'high';
        reporter: string;
        caregiver: string;
    }[];
}) {
    const { t } = useI18n();
    const { categories, categoryName } = useReference();

    return (
        <Page
            banner
            title={t('nav.dashboard')}
            description={t('dash.admin.text')}
        >
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                <Stat
                    icon={FileCheck}
                    value={counts.applications}
                    label={t('dash.applications')}
                />
                <Stat
                    icon={ShieldCheck}
                    value={counts.checks}
                    label={t('dash.checks')}
                />
                <Stat
                    icon={MessageSquareWarning}
                    value={counts.complaints}
                    label={t('dash.complaints')}
                />
                <Stat
                    icon={CalendarDays}
                    value={counts.bookings}
                    label={t('menu.bookings')}
                />
                <Stat
                    icon={Users}
                    value={counts.users}
                    label={t('menu.users')}
                />
                <Stat
                    icon={Star}
                    value={counts.feedback}
                    label={t('menu.feedback')}
                />
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
                <Panel
                    title={t('dash.checkQueue')}
                    aside={
                        <Button asChild variant="ghost">
                            <Link
                                href={caregivers({ query: { tab: 'checks' } })}
                            >
                                {t('dash.review')}
                            </Link>
                        </Button>
                    }
                >
                    {checkQueue.length === 0 ? (
                        <p className="text-muted-foreground">
                            {t('dash.queueEmpty')}
                        </p>
                    ) : (
                        <ul className="grid gap-3">
                            {checkQueue.map((c) => (
                                <li
                                    key={c.id}
                                    className="flex flex-wrap items-center justify-between gap-2"
                                >
                                    <span className="font-semibold">
                                        {c.caregiver}
                                    </span>
                                    <Badge tone="warn">
                                        {t(`check.${c.kind}`)}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
                <Panel
                    title={t('dash.complaints')}
                    aside={
                        <Button asChild variant="ghost">
                            <Link href={moderation()}>{t('dash.review')}</Link>
                        </Button>
                    }
                >
                    {complaints.length === 0 ? (
                        <p className="text-muted-foreground">
                            {t('dash.queueEmpty')}
                        </p>
                    ) : (
                        <ul className="grid gap-3">
                            {complaints.map((c) => (
                                <li
                                    key={c.id}
                                    className="flex flex-wrap items-center justify-between gap-2"
                                >
                                    <span>
                                        <strong>
                                            {t(
                                                `problem.${c.category}` as TextKey,
                                            )}
                                        </strong>
                                        <br />
                                        <span className="text-sm text-muted-foreground">
                                            {t('moderation.between', {
                                                reporter: c.reporter,
                                                caregiver: c.caregiver,
                                            })}
                                        </span>
                                    </span>
                                    <Badge
                                        tone={
                                            c.severity === 'high'
                                                ? 'bad'
                                                : 'warn'
                                        }
                                    >
                                        {t(`severity.${c.severity}`)}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>
                <Panel title={t('dash.byStatus')}>
                    <Bars
                        rows={STATUSES.map((s) => ({
                            label: t(`status.${s}`),
                            value: Number(byStatus[s] ?? 0),
                        }))}
                    />
                </Panel>
                <Panel title={t('dash.byCategory')}>
                    <Bars
                        rows={categories.map((c) => ({
                            label: categoryName(c.id),
                            value: Number(byCategory[c.id] ?? 0),
                        }))}
                    />
                </Panel>
            </div>
        </Page>
    );
}
