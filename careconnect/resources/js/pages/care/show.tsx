import { router, usePage } from '@inertiajs/react';
import type { CareProps } from '@/components/care/care-types';
import { SelectField } from '@/components/care/form';
import { HandoverTab } from '@/components/care/handover-tab';
import { HistoryTab } from '@/components/care/history-tab';
import { PlanTab } from '@/components/care/plan-tab';
import { ReportsTab } from '@/components/care/reports-tab';
import { StatusBadge } from '@/components/care/status';
import { LinkTabs, Page } from '@/components/care/ui';
import { useI18n } from '@/i18n';
import { care } from '@/routes/bookings';

const TABS = {
    plan: PlanTab,
    reports: ReportsTab,
    history: HistoryTab,
    handover: HandoverTab,
};
type Key = keyof typeof TABS;

export default function Care(props: CareProps) {
    const { t } = useI18n();
    const { url, props: shared } = usePage();
    const { booking: b, bookings } = props;
    const isFamily = shared.auth.user!.role === 'seeker';
    const wanted = new URLSearchParams(url.split('?')[1]).get('tab') ?? 'plan';
    const active: Key = Object.hasOwn(TABS, wanted) ? (wanted as Key) : 'plan';
    const Tab = TABS[active];

    return (
        <Page
            title={t('care.title', { name: b.recipient_name })}
            description={
                <span className="flex flex-wrap items-center gap-3">
                    <StatusBadge status={b.status} />
                    {t(isFamily ? 'booking.with' : 'booking.from', {
                        name: isFamily
                            ? b.caregiver.display_name
                            : b.seeker_name,
                    })}
                </span>
            }
            actions={
                bookings.length > 1 && (
                    <div className="w-72 max-w-full">
                        <SelectField
                            name="booking"
                            label={t('care.switch')}
                            value={b.id}
                            onChange={(e) =>
                                router.visit(
                                    care(Number(e.target.value), {
                                        query: { tab: active },
                                    }),
                                )
                            }
                            options={bookings.map((o) => ({
                                value: String(o.id),
                                label: `${o.recipient_name}, ${isFamily ? o.caregiver : o.seeker_name}`,
                            }))}
                        />
                    </div>
                )
            }
        >
            <LinkTabs
                label={t('booking.care')}
                active={active}
                tabs={(Object.keys(TABS) as Key[]).map((key) => ({
                    key,
                    label: t(`care.tab.${key}`),
                    href: care(b.id, { query: { tab: key } }),
                }))}
            />
            <Tab key={b.id} {...props} />
        </Page>
    );
}
