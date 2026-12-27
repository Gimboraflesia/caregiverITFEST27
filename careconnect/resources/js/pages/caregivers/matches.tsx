import { Link } from '@inertiajs/react';
import { ClipboardList, SearchX } from 'lucide-react';
import { useState } from 'react';
import {
    CaregiverCard,
    CaregiverPortrait,
    CompareBar,
    CompareButton,
} from '@/components/care/caregiver-card';
import { ScoreDetail } from '@/components/care/score';
import { SelectField } from '@/components/care/form';
import { Empty, Page } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { rank } from '@/lib/matching';
import type { Assessment, Caregiver } from '@/lib/types';
import { edit } from '@/routes/assessment';
import { create } from '@/routes/bookings';
import { show } from '@/routes/caregivers';

type Props = { caregivers: Caregiver[]; assessment: Assessment | null };

/** Hasil teratas tampil penuh: siapa orangnya dan dari mana skornya. */
function TopMatch({
    caregiver: c,
    match,
    title,
}: ReturnType<typeof rank<Caregiver>>[number] & { title: string }) {
    const { t, money } = useI18n();
    return (
        <section className="group/card grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-4xl bg-card shadow-lift lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="grid content-center justify-items-center gap-3 bg-brand p-5 text-center text-primary-foreground sm:gap-4 md:p-8">
                <h2 className="font-semibold">{title}</h2>
                <CaregiverPortrait
                    caregiver={c}
                    className="h-60 w-48 max-sm:h-44 max-sm:w-36"
                />
                <div className="grid gap-1">
                    <Link
                        href={show(c.id)}
                        viewTransition
                        className="text-3xl font-extrabold tracking-tight hover:underline"
                    >
                        {c.display_name}
                    </Link>
                    <p className="text-pretty text-white/90">{c.headline}</p>
                </div>
                <p>
                    <span className="text-2xl font-extrabold tabular-nums">
                        {money(c.rate)}
                    </span>{' '}
                    {t('unit.perHour')}
                </p>
                <div className="flex justify-center gap-2 text-foreground max-sm:w-full max-sm:*:h-12 max-sm:*:flex-1">
                    <Button asChild variant="outline" size="lg">
                        <Link href={create(c.id)}>{t('book.short')}</Link>
                    </Button>
                    <CompareButton id={c.id} />
                </div>
            </div>
            <div className="grid content-center p-5 md:p-8">
                <ScoreDetail match={match} wide />
            </div>
        </section>
    );
}

export default function Matches({ caregivers, assessment }: Props) {
    const { t } = useI18n();
    const [min, setMin] = useState('0');

    if (!assessment)
        return (
            <Page title={t('menu.matches')}>
                <Empty
                    icon={ClipboardList}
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
            </Page>
        );

    const rows = rank(caregivers, assessment).filter(
        (row) => row.match.total >= Number(min),
    );

    return (
        <Page
            title={t('menu.matches')}
            description={t('matches.text', { name: assessment.recipient_name })}
            actions={
                <Button asChild variant="outline">
                    <Link href={edit()}>{t('matches.edit')}</Link>
                </Button>
            }
        >
            <div className="flex flex-wrap items-end justify-between gap-4">
                <p className="max-w-xl text-sm text-muted-foreground">
                    {t('score.note')}
                </p>
                <div className="w-full sm:w-48">
                    <SelectField
                        name="min"
                        label={t('matches.min')}
                        value={min}
                        onChange={(e) => setMin(e.target.value)}
                        options={['0', '50', '65', '80'].map((score) => ({
                            value: score,
                            label:
                                score === '0'
                                    ? t('form.any')
                                    : t('matches.minOption', { score }),
                        }))}
                    />
                </div>
            </div>
            {rows.length === 0 ? (
                <Empty
                    icon={SearchX}
                    title={t('matches.none')}
                    text={t('matches.noneText')}
                />
            ) : (
                <>
                    <TopMatch
                        {...rows[0]!}
                        title={t('matches.top', {
                            name: assessment.recipient_name,
                        })}
                    />
                    {rows.length > 1 && (
                        <h2 className="mt-2 text-xl font-extrabold tracking-tight">
                            {t('matches.rest')}
                        </h2>
                    )}
                    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
                        {rows.slice(1).map((row) => (
                            <CaregiverCard key={row.caregiver.id} {...row} />
                        ))}
                    </div>
                </>
            )}
            <CompareBar />
        </Page>
    );
}
