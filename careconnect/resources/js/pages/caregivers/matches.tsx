import { Link } from '@inertiajs/react';
import { ClipboardList, SearchX } from 'lucide-react';
import { useState } from 'react';
import { CaregiverCard, CompareBar } from '@/components/care/caregiver-card';
import { SelectField } from '@/components/care/form';
import { Empty, Page } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { rank } from '@/lib/matching';
import type { Assessment, Caregiver } from '@/lib/types';
import { edit } from '@/routes/assessment';

type Props = { caregivers: Caregiver[]; assessment: Assessment | null };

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

    const ranked = rank(caregivers, assessment);
    const rows = ranked.filter((row) => row.match.total >= Number(min));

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
                <div className="w-48">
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
                <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
                    {rows.map((row) => (
                        <CaregiverCard
                            key={row.caregiver.id}
                            best={row === ranked[0]}
                            {...row}
                        />
                    ))}
                </div>
            )}
            <CompareBar />
        </Page>
    );
}
