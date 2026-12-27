import { Link, usePage } from '@inertiajs/react';
import { Check, NotebookPen, Sparkles } from 'lucide-react';
import { BookingRow } from '@/components/care/booking-row';
import { CaregiverCard, CompareBar } from '@/components/care/caregiver-card';
import { MoodChart } from '@/components/care/mood-chart';
import { ReportItem } from '@/components/care/report-item';
import { Empty, Notice, Page, Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { careIsOpen } from '@/lib/booking';
import { rank } from '@/lib/matching';
import type { Assessment, Booking, Caregiver, Report } from '@/lib/types';
import { care, feedback, matches } from '@/routes';
import { edit } from '@/routes/assessment';
import { care as careOf, index as bookings, show } from '@/routes/bookings';
import { index as caregiversIndex } from '@/routes/caregivers';

const STEPS = [
    'assessment',
    'booking',
    'confirmed',
    'paid',
    'plan',
    'report',
    'feedback',
] as const;

export default function FamilyDashboard({
    current,
    toPay,
    reports,
    steps,
    assessment,
    caregivers,
}: {
    current: Booking | null;
    toPay: Pick<Booking, 'id' | 'recipient_name'>[];
    reports: Report[];
    counts: { live: number; contacts: number };
    steps: Record<(typeof STEPS)[number], boolean>;
    assessment: Assessment | null;
    caregivers: Caregiver[];
}) {
    const { t } = useI18n();
    const name = usePage().props.auth.user!.name.split(' ')[0]!;
    const next = STEPS.find((step) => !steps[step]);
    const links = {
        assessment: edit(),
        booking: assessment ? matches() : caregiversIndex(),
        confirmed: bookings(),
        paid: toPay[0] ? show(toPay[0].id) : bookings(),
        plan: care({ query: { tab: 'plan' } }),
        report: care({ query: { tab: 'reports' } }),
        feedback: feedback(),
    };
    const latest = reports.at(-1);
    const top = assessment ? rank(caregivers, assessment).slice(0, 2) : [];

    return (
        <Page
            banner
            title={t('dashboard.hello', { name })}
            description={t('dash.family.text')}
            actions={
                <Button asChild>
                    <Link href={caregiversIndex()}>{t('menu.caregivers')}</Link>
                </Button>
            }
        >
            {toPay.map((b) => (
                <Notice
                    key={b.id}
                    tone="warn"
                    action={
                        <Button asChild>
                            <Link href={show(b.id)}>{t('dash.pay')}</Link>
                        </Button>
                    }
                >
                    {t('dash.toPay', { name: b.recipient_name })}
                </Notice>
            ))}
            {next && (
                <Panel title={t('dash.steps')}>
                    <div aria-hidden className="mb-5 grid grid-cols-7 gap-1.5">
                        {STEPS.map((step, i) => (
                            <span
                                key={step}
                                className="h-2 overflow-hidden rounded-full bg-secondary"
                            >
                                {steps[step] && (
                                    <span
                                        className="block size-full animate-grow-x bg-primary"
                                        style={{
                                            animationDelay: `${i * 90}ms`,
                                        }}
                                    />
                                )}
                            </span>
                        ))}
                    </div>
                    <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {STEPS.map((step, i) => (
                            <li key={step}>
                                <Link
                                    href={links[step]}
                                    className={
                                        step === next
                                            ? 'flex min-h-12 items-center gap-3 rounded-xl bg-primary/10 p-3 font-semibold focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none'
                                            : 'flex min-h-12 items-center gap-3 rounded-xl p-3 hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none'
                                    }
                                >
                                    <span
                                        className={
                                            steps[step]
                                                ? 'grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground'
                                                : 'grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm font-bold'
                                        }
                                    >
                                        {steps[step] ? (
                                            <>
                                                <Check
                                                    className="size-4"
                                                    aria-hidden
                                                />
                                                <span className="sr-only">
                                                    {t('dash.stepDone')}
                                                </span>
                                            </>
                                        ) : (
                                            i + 1
                                        )}
                                    </span>
                                    {t(`dash.step.${step}`)}
                                </Link>
                            </li>
                        ))}
                    </ol>
                </Panel>
            )}
            {current && (
                <section className="grid grid-cols-[minmax(0,1fr)] gap-3">
                    <h2 className="text-lg font-bold">{t('dash.current')}</h2>
                    <BookingRow booking={current} />
                </section>
            )}
            {current && careIsOpen(current) && (
                <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
                    <section className="grid grid-cols-[minmax(0,1fr)] gap-3">
                        <div className="flex min-h-9 items-center justify-between gap-2">
                            <h2 className="text-lg font-bold">
                                {t('dash.latestReport')}
                            </h2>
                            <Button asChild variant="ghost">
                                <Link
                                    href={careOf(current.id, {
                                        query: { tab: 'reports' },
                                    })}
                                >
                                    {t('dash.allReports')}
                                </Link>
                            </Button>
                        </div>
                        {latest ? (
                            <ReportItem
                                report={latest}
                                category={current.category_id}
                            />
                        ) : (
                            <Empty
                                icon={NotebookPen}
                                title={t('report.none')}
                                text={t('report.noneFamily')}
                            />
                        )}
                    </section>
                    {reports.length > 1 && (
                        <Panel title={t('mood.title')}>
                            <MoodChart reports={reports} />
                        </Panel>
                    )}
                </div>
            )}
            {assessment ? (
                <section className="grid grid-cols-[minmax(0,1fr)] gap-3">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-bold">
                            {t('dash.matches', {
                                name: assessment.recipient_name,
                            })}
                        </h2>
                        <Button asChild variant="ghost">
                            <Link href={matches()}>{t('dash.allMatches')}</Link>
                        </Button>
                    </div>
                    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
                        {top.map((row) => (
                            <CaregiverCard key={row.caregiver.id} {...row} />
                        ))}
                    </div>
                </section>
            ) : current ? (
                <Notice
                    action={
                        <Button asChild>
                            <Link href={edit()}>
                                {t('explore.assessAction')}
                            </Link>
                        </Button>
                    }
                >
                    {t('explore.assess')}
                </Notice>
            ) : (
                <Empty
                    icon={Sparkles}
                    title={t('matches.start')}
                    text={t('matches.startText')}
                    action={
                        <Button asChild size="lg">
                            <Link href={edit()}>
                                {t('explore.assessAction')}
                            </Link>
                        </Button>
                    }
                />
            )}
            <CompareBar />
        </Page>
    );
}
