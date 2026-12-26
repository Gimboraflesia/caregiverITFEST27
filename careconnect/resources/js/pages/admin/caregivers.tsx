import { Link } from '@inertiajs/react';
import { FileCheck } from 'lucide-react';
import { ActionDialog } from '@/components/care/action-dialog';
import { AvailabilityGrid } from '@/components/care/availability-grid';
import { CheckBadge, VerifyBadge } from '@/components/care/status';
import {
    Badge,
    Empty,
    Facts,
    LinkTabs,
    Page,
    Pager,
    Panel,
    Photo,
} from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { CHECK_KINDS, type Caregiver, type Paginated } from '@/lib/types';
import { caregivers as index } from '@/routes/admin';
import { checks, review, suspend } from '@/routes/admin/caregivers';
import { show } from '@/routes/caregivers';

const TABS = ['all', 'applications', 'checks'] as const;
type Tab = (typeof TABS)[number];
type Row = Caregiver & {
    bio: string;
    certs: [string, string, number][];
    application_status: 'pending' | 'approved' | 'rejected';
    submitted_at: string | null;
    suspended: boolean;
    email: string | null;
    phone: string | null;
};

function CaregiverPanel({ c, tab }: { c: Row; tab: Tab }) {
    const { t, money, list, dateTime } = useI18n();
    const { areaName, categoryName, needName } = useReference();
    const pending = c.application_status === 'pending';

    return (
        <Panel className="grid grid-cols-[minmax(0,1fr)] gap-5">
            <div className="flex flex-wrap items-center gap-4">
                <Photo
                    name={c.display_name}
                    src={c.photo_url}
                    className="size-14"
                />
                <div className="min-w-0 flex-1 basis-44">
                    <h2 className="text-lg font-bold">{c.display_name}</h2>
                    <p className="text-sm text-muted-foreground">
                        {c.headline}
                    </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                    <Badge
                        tone={
                            pending
                                ? 'warn'
                                : c.application_status === 'rejected'
                                  ? 'bad'
                                  : 'good'
                        }
                    >
                        {t(`adminCare.application.${c.application_status}`)}
                    </Badge>
                    <VerifyBadge caregiver={c} />
                    {c.suspended && (
                        <Badge tone="bad">{t('users.suspended')}</Badge>
                    )}
                </div>
            </div>
            <details className="group" open={tab === 'applications'}>
                <summary className="min-h-11 cursor-pointer content-center font-semibold text-primary">
                    {t('booking.details')}
                </summary>
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6 pt-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
                    <Facts
                        rows={[
                            [t('field.email'), c.email],
                            [t('field.phone'), c.phone],
                            [
                                t('adminCare.sent'),
                                c.submitted_at && dateTime(c.submitted_at),
                            ],
                            [t('field.bio'), c.bio],
                            [
                                t('compare.exp'),
                                t('unit.years', { count: c.years_exp }),
                            ],
                            [t('compare.rate'), money(c.rate)],
                            [
                                t('factor.category'),
                                list(c.categories.map(categoryName)),
                            ],
                            [
                                t('passport.skills'),
                                list(c.skills.map(needName)),
                            ],
                            [t('passport.areas'), list(c.areas.map(areaName))],
                            [
                                t('passport.certs'),
                                list(c.certs.map((x) => x[0])),
                            ],
                        ]}
                    />
                    <AvailabilityGrid value={c.availability} />
                </div>
            </details>
            <ul className="grid gap-3">
                {CHECK_KINDS.map((kind) => {
                    const status = c.checks[kind] ?? 'none';
                    return (
                        <li
                            key={kind}
                            className="flex min-h-11 flex-wrap items-center justify-between gap-2"
                        >
                            <span className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold">
                                    {t(`check.${kind}`)}
                                </span>
                                <CheckBadge status={status} />
                            </span>
                            {status === 'pending' && (
                                <span className="flex flex-wrap gap-2">
                                    <ActionDialog
                                        label={t('adminCare.approve')}
                                        title={t('adminCare.approveCheck', {
                                            check: t(`check.${kind}`),
                                        })}
                                        text={t('adminCare.notify', {
                                            name: c.display_name,
                                        })}
                                        action={checks([c.id, kind])}
                                        data={{ approve: true }}
                                        variant="default"
                                    />
                                    <ActionDialog
                                        label={t('adminCare.reject')}
                                        title={t('adminCare.rejectCheck', {
                                            check: t(`check.${kind}`),
                                        })}
                                        text={t('adminCare.notify', {
                                            name: c.display_name,
                                        })}
                                        action={checks([c.id, kind])}
                                        data={{ approve: false }}
                                        note={{
                                            label: t('adminCare.reason'),
                                            required: true,
                                        }}
                                    />
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
            <div className="flex flex-wrap gap-2 border-t pt-5">
                {pending && (
                    <>
                        <ActionDialog
                            label={t('adminCare.approveApplication')}
                            title={t('adminCare.approveAsk', {
                                name: c.display_name,
                            })}
                            text={t('adminCare.approveText')}
                            action={review(c.id)}
                            data={{ approve: true }}
                            variant="default"
                        />
                        <ActionDialog
                            label={t('adminCare.askChanges')}
                            title={t('adminCare.askChangesTitle', {
                                name: c.display_name,
                            })}
                            text={t('adminCare.notify', {
                                name: c.display_name,
                            })}
                            action={review(c.id)}
                            data={{ approve: false }}
                            note={{
                                label: t('adminCare.reason'),
                                required: true,
                            }}
                        />
                    </>
                )}
                <Button asChild variant="outline">
                    <Link href={show(c.id)}>{t('passport.open')}</Link>
                </Button>
                {!pending && (
                    <ActionDialog
                        label={t(
                            c.suspended ? 'users.restore' : 'users.suspend',
                        )}
                        title={t(
                            c.suspended
                                ? 'users.restoreAsk'
                                : 'users.suspendAsk',
                            { name: c.display_name },
                        )}
                        text={t(
                            c.suspended
                                ? 'adminCare.restoreText'
                                : 'adminCare.suspendText',
                        )}
                        action={suspend(c.id)}
                        data={{ suspended: !c.suspended }}
                        variant={c.suspended ? 'outline' : 'destructive'}
                    />
                )}
            </div>
        </Panel>
    );
}

export default function AdminCaregivers({
    tab,
    counts,
    caregivers,
}: {
    tab: Tab;
    counts: { applications: number; checks: number };
    caregivers: Paginated<Row>;
}) {
    const { t } = useI18n();

    return (
        <Page
            title={t('menu.adminCaregivers')}
            description={t('adminCare.text')}
        >
            <LinkTabs
                label={t('menu.adminCaregivers')}
                active={tab}
                tabs={TABS.map((key) => ({
                    key,
                    label: t(`adminCare.tab.${key}`),
                    count: key === 'all' ? undefined : counts[key],
                    href: index({ query: key === 'all' ? {} : { tab: key } }),
                }))}
            />
            {caregivers.data.length === 0 ? (
                <Empty
                    icon={FileCheck}
                    title={t('dash.queueEmpty')}
                    text={t('adminCare.none')}
                />
            ) : (
                caregivers.data.map((c) => (
                    <CaregiverPanel key={c.id} c={c} tab={tab} />
                ))
            )}
            <Pager page={caregivers} />
        </Page>
    );
}
