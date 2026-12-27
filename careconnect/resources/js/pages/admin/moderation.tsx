import { Link, router, useForm } from '@inertiajs/react';
import { MessageSquareWarning } from 'lucide-react';
import { AreaField, Choices } from '@/components/care/form';
import {
    Badge,
    Empty,
    LinkTabs,
    Page,
    Pager,
    Panel,
    Stars,
} from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n, type TextKey } from '@/i18n';
import type { Paginated } from '@/lib/types';
import { moderation } from '@/routes/admin';
import { update } from '@/routes/admin/complaints';
import { update as updateFeedback } from '@/routes/admin/feedback';
import { show } from '@/routes/bookings';

const STATUSES = ['open', 'review', 'resolved'] as const;
type Complaint = {
    id: number;
    category: string;
    severity: 'low' | 'medium' | 'high';
    body: string;
    status: (typeof STATUSES)[number];
    resolution: string;
    created_at: string;
    reporter: string;
    caregiver: string;
    booking: { id: number; code: string };
};
type Review = {
    id: number;
    author_name: string;
    caregiver: string;
    stars: number;
    accuracy: 'close' | 'roughly' | 'off';
    comment: string;
    hidden: boolean;
    created_at: string;
};
type Props = { open: number } & (
    | { tab: 'complaints'; items: Paginated<Complaint> }
    | { tab: 'feedback'; items: Paginated<Review> }
);

function ComplaintPanel({ c }: { c: Complaint }) {
    const { t, dateTime } = useI18n();
    const form = useForm({ status: c.status, resolution: c.resolution });

    return (
        <Panel
            title={t(`problem.${c.category}` as TextKey)}
            aside={
                <span className="flex flex-wrap gap-1.5">
                    <Badge tone={c.severity === 'high' ? 'bad' : 'warn'}>
                        {t('moderation.severity', {
                            level: t(`severity.${c.severity}`).toLowerCase(),
                        })}
                    </Badge>
                    <Badge tone={c.status === 'resolved' ? 'good' : 'neutral'}>
                        {t(`problem.status.${c.status}`)}
                    </Badge>
                </span>
            }
        >
            <p className="text-sm text-muted-foreground">
                {t('moderation.between', {
                    reporter: c.reporter,
                    caregiver: c.caregiver,
                })}
                , {dateTime(c.created_at)},{' '}
                <Link
                    href={show(c.booking.id)}
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                    {c.booking.code}
                </Link>
            </p>
            <p className="my-4 max-w-prose [overflow-wrap:anywhere] whitespace-pre-line">
                {c.body}
            </p>
            <form
                className="grid grid-cols-[minmax(0,1fr)] gap-4 border-t pt-4"
                onSubmit={(e) => {
                    e.preventDefault();
                    form.submit(update(c.id), { preserveScroll: true });
                }}
            >
                <Choices
                    name={`status-${c.id}`}
                    label={t('moderation.status')}
                    multiple={false}
                    options={STATUSES.map((s) => ({
                        value: s,
                        label: t(`problem.status.${s}`),
                    }))}
                    value={[form.data.status]}
                    onChange={([s = 'open']) => form.setData('status', s)}
                    error={form.errors.status}
                />
                <AreaField
                    name={`resolution-${c.id}`}
                    label={t('moderation.answer')}
                    hint={t('moderation.answerHint')}
                    rows={3}
                    maxLength={2000}
                    value={form.data.resolution}
                    onChange={(e) => form.setData('resolution', e.target.value)}
                    error={form.errors.resolution}
                />
                <Button
                    type="submit"
                    className="sm:justify-self-start"
                    disabled={form.processing}
                >
                    {form.processing && <Spinner />}
                    {t('moderation.save')}
                </Button>
            </form>
        </Panel>
    );
}

function ReviewPanel({ r }: { r: Review }) {
    const { t, date } = useI18n();
    return (
        <Panel>
            <div className="flex flex-wrap items-center gap-3">
                <strong>
                    {t('moderation.between', {
                        reporter: r.author_name,
                        caregiver: r.caregiver,
                    })}
                </strong>
                <Stars value={r.stars} />
                {r.hidden && (
                    <Badge tone="warn">{t('moderation.hidden')}</Badge>
                )}
                <time className="text-sm text-muted-foreground">
                    {date(r.created_at)}
                </time>
            </div>
            <p className="my-3 max-w-prose [overflow-wrap:anywhere]">
                {r.comment || t('moderation.noComment')}
            </p>
            <Button
                variant="outline"
                onClick={() =>
                    router.visit(updateFeedback(r.id), {
                        data: { hidden: !r.hidden },
                        preserveScroll: true,
                    })
                }
            >
                {t(r.hidden ? 'moderation.show' : 'moderation.hide')}
            </Button>
        </Panel>
    );
}

export default function Moderation(props: Props) {
    const { t } = useI18n();

    return (
        <Page title={t('menu.moderation')} description={t('moderation.text')}>
            <LinkTabs
                label={t('menu.moderation')}
                active={props.tab}
                tabs={[
                    {
                        key: 'complaints',
                        label: t('moderation.problems'),
                        count: props.open,
                        href: moderation(),
                    },
                    {
                        key: 'feedback',
                        label: t('menu.feedback'),
                        href: moderation({ query: { tab: 'feedback' } }),
                    },
                ]}
            />
            {props.items.data.length === 0 && (
                <Empty
                    icon={MessageSquareWarning}
                    title={t('dash.queueEmpty')}
                    text={t('moderation.none')}
                />
            )}
            {props.tab === 'complaints'
                ? props.items.data.map((c) => (
                      <ComplaintPanel key={c.id} c={c} />
                  ))
                : props.items.data.map((r) => <ReviewPanel key={r.id} r={r} />)}
            <Pager page={props.items} />
        </Page>
    );
}
