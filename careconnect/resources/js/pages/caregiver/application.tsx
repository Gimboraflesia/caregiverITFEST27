import { Link, router } from '@inertiajs/react';
import { CheckBadge } from '@/components/care/status';
import { Notice, Page, Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { CHECK_KINDS, type Caregiver } from '@/lib/types';
import { dashboard } from '@/routes';
import { profile } from '@/routes/caregiver';
import { resubmit } from '@/routes/caregiver/application';

export default function Application({
    caregiver: c,
    application: a,
}: {
    caregiver: Caregiver;
    application: {
        application_status: 'pending' | 'approved' | 'rejected';
        application_note: string;
        submitted_at: string | null;
    };
}) {
    const { t, dateTime } = useI18n();
    const status = a.application_status;
    const tone =
        status === 'approved' ? 'good' : status === 'rejected' ? 'bad' : 'warn';

    return (
        <Page title={t('menu.application')} description={t('apply.text')}>
            <Notice
                tone={tone}
                action={
                    status === 'approved' ? (
                        <Button asChild>
                            <Link href={dashboard()}>{t('nav.dashboard')}</Link>
                        </Button>
                    ) : (
                        <Button asChild variant="outline">
                            <Link href={profile()}>{t('apply.edit')}</Link>
                        </Button>
                    )
                }
            >
                <strong>{t(`application.${status}`)}</strong>{' '}
                {status === 'rejected' && a.application_note}
                {status === 'pending' &&
                    a.submitted_at &&
                    t('apply.sent', { date: dateTime(a.submitted_at) })}
            </Notice>
            {status === 'rejected' && (
                <Panel title={t('apply.fix')}>
                    <p className="mb-4 max-w-prose">{t('apply.fixText')}</p>
                    <Button
                        onClick={() =>
                            router.visit(resubmit(), { preserveScroll: true })
                        }
                    >
                        {t('apply.resubmit')}
                    </Button>
                </Panel>
            )}
            <Panel title={t('passport.checks')}>
                <ul className="grid gap-4">
                    {CHECK_KINDS.map((kind) => (
                        <li
                            key={kind}
                            className="flex flex-wrap items-center justify-between gap-2"
                        >
                            <div>
                                <p className="font-semibold">
                                    {t(`check.${kind}`)}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {t(`checkText.${kind}`)}
                                </p>
                            </div>
                            <CheckBadge status={c.checks[kind] ?? 'none'} />
                        </li>
                    ))}
                </ul>
            </Panel>
        </Page>
    );
}
