import { router, useForm } from '@inertiajs/react';
import { Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { AreaField, Choices, SelectField } from '@/components/care/form';
import { ScoreBloom } from '@/components/care/score';
import { StarInput } from '@/components/care/star-input';
import { Empty, Facts, Notice, Page, Panel, Stars } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';
import { scoreMatch, toRequest } from '@/lib/matching';
import type { Assessment, Booking, Caregiver } from '@/lib/types';
import { feedback } from '@/routes';
import { store } from '@/routes/bookings/feedback';

const PARTS = [
    'punctuality',
    'communication',
    'care',
    'compatibility',
] as const;
const ACCURACY = ['close', 'roughly', 'off'] as const;

type Reviewed = Booking & {
    feedback:
        | (Record<(typeof PARTS)[number], number> & {
              accuracy: (typeof ACCURACY)[number];
              comment: string;
              hidden: boolean;
              created_at: string;
          })
        | null;
};

function FeedbackForm({ booking }: { booking: Reviewed }) {
    const { t } = useI18n();
    const form = useForm({
        punctuality: 0,
        communication: 0,
        care: 0,
        compatibility: 0,
        accuracy: '',
        comment: '',
    });
    const { data, setData, errors } = form;

    return (
        <form
            className="grid gap-6"
            onSubmit={(e) => {
                e.preventDefault();
                form.submit(store(booking.id), { preserveScroll: true });
            }}
        >
            <div className="grid gap-5 sm:grid-cols-2">
                {PARTS.map((part) => (
                    <StarInput
                        key={part}
                        name={part}
                        label={t(`feedback.${part}`)}
                        value={data[part]}
                        onChange={(value) => setData(part, value)}
                        error={errors[part]}
                    />
                ))}
            </div>
            <Choices
                name="accuracy"
                label={t('feedback.accuracy')}
                multiple={false}
                options={ACCURACY.map((a) => ({
                    value: a,
                    label: t(`feedback.accuracy.${a}`),
                }))}
                value={data.accuracy ? [data.accuracy as 'close'] : []}
                onChange={([value = 'close']) => setData('accuracy', value)}
                error={errors.accuracy}
            />
            <AreaField
                name="comment"
                label={`${t('feedback.comment')} (${t('form.optional').toLowerCase()})`}
                hint={t('feedback.commentHint')}
                maxLength={1000}
                value={data.comment}
                onChange={(e) => setData('comment', e.target.value)}
                error={errors.comment}
            />
            <Button
                type="submit"
                size="lg"
                className="sm:justify-self-start"
                disabled={
                    form.processing ||
                    !data.accuracy ||
                    PARTS.some((part) => !data[part])
                }
            >
                {form.processing && <Spinner />}
                {t('feedback.send')}
            </Button>
        </form>
    );
}

export default function Feedback({
    bookings,
    selected,
    caregiver,
    assessment,
}: {
    bookings: Reviewed[];
    selected: number | null;
    caregiver: Caregiver | null;
    assessment: Assessment | null;
}) {
    const { t, date } = useI18n();
    const booking = bookings.find((b) => b.id === selected);

    if (!booking || !caregiver)
        return (
            <Page title={t('menu.feedback')}>
                <Empty
                    icon={Star}
                    title={t('feedback.none')}
                    text={t('feedback.noneText')}
                />
            </Page>
        );

    const sent = booking.feedback;
    return (
        <Page title={t('menu.feedback')} description={t('feedback.text')}>
            {bookings.length > 1 && (
                <div className="max-w-md">
                    <SelectField
                        name="booking"
                        label={t('feedback.booking')}
                        value={booking.id}
                        onChange={(e) =>
                            router.visit(
                                feedback({
                                    query: { booking: e.target.value },
                                }),
                            )
                        }
                        options={bookings.map((b) => ({
                            value: String(b.id),
                            label: `${b.caregiver.display_name}, ${b.recipient_name}`,
                        }))}
                    />
                </div>
            )}
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <Panel
                    title={t('feedback.for', {
                        name: booking.caregiver.display_name,
                    })}
                >
                    {sent ? (
                        <div className="grid gap-5">
                            <Notice tone="good">
                                {t('feedback.sent', {
                                    date: date(sent.created_at),
                                })}
                            </Notice>
                            <Facts
                                rows={[
                                    ...PARTS.map(
                                        (part): [string, ReactNode] => [
                                            t(`feedback.${part}`),
                                            <Stars
                                                key={part}
                                                value={sent[part]}
                                            />,
                                        ],
                                    ),
                                    [
                                        t('feedback.accuracy'),
                                        t(`feedback.accuracy.${sent.accuracy}`),
                                    ],
                                    [t('feedback.comment'), sent.comment],
                                ]}
                            />
                            {sent.hidden && (
                                <Notice tone="warn">
                                    {t('feedback.hidden')}
                                </Notice>
                            )}
                        </div>
                    ) : (
                        <FeedbackForm key={booking.id} booking={booking} />
                    )}
                </Panel>
                {assessment && (
                    <Panel title={t('compare.score')}>
                        <div className="flex items-center gap-4">
                            <ScoreBloom
                                match={scoreMatch(
                                    caregiver,
                                    toRequest(assessment),
                                )}
                            />
                            <p className="text-sm text-muted-foreground">
                                {t('feedback.scoreText')}
                            </p>
                        </div>
                    </Panel>
                )}
            </div>
        </Page>
    );
}
