import { Link } from '@inertiajs/react';
import {
    ArrowLeftRight,
    BadgeCheck,
    ClipboardList,
    History,
    NotebookPen,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { CheckList } from '@/components/home/check-list';
import { ScoreDemo } from '@/components/home/score-demo';
import { SectionTitle } from '@/components/home/section-title';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import type { RouteDefinition } from '@/wayfinder';

const RECORDS = [
    { key: 'home.record.plan', icon: ClipboardList, tone: 'bg-secondary' },
    { key: 'home.record.report', icon: NotebookPen, tone: 'bg-sunny-soft' },
    { key: 'home.record.history', icon: History, tone: 'bg-lilac-soft' },
    {
        key: 'home.record.handover',
        icon: ArrowLeftRight,
        tone: 'bg-coral-soft',
    },
] as const;

function Feature({
    title,
    text,
    points,
    action,
    flip = false,
    children,
}: {
    title: string;
    text: string;
    points: string[];
    action?: ReactNode;
    flip?: boolean;
    children: ReactNode;
}) {
    return (
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div className={cn(flip && 'lg:order-2')}>
                <h3 className="text-2xl font-extrabold tracking-tight md:text-3xl">
                    {title}
                </h3>
                <p className="mt-3 text-lg text-pretty text-muted-foreground">
                    {text}
                </p>
                <CheckList items={points} />
                {action && <div className="mt-7">{action}</div>}
            </div>
            <div className="min-w-0">{children}</div>
        </div>
    );
}

export function Features({ start }: { start: RouteDefinition<'get'> }) {
    const { t } = useI18n();
    const passport = [
        'home.passport.style',
        'home.passport.communication',
        'home.passport.boundaries',
        'home.passport.certificate',
    ] as const;

    return (
        <section id="features" className="bg-shell">
            <div className="mx-auto grid max-w-7xl gap-16 px-4 py-12 sm:px-6 sm:py-16 lg:gap-24 lg:px-8 lg:py-24">
                <SectionTitle
                    centered
                    label={t('nav.features')}
                    title={t('home.features.title')}
                />
                <Feature
                    title={t('home.score.title')}
                    text={t('home.score.text')}
                    points={[
                        t('home.score.point1'),
                        t('home.score.point2'),
                        t('home.score.point3'),
                    ]}
                    action={
                        <Button asChild size="lg">
                            <Link href={start}>{t('home.cta.assess')}</Link>
                        </Button>
                    }
                >
                    <ScoreDemo />
                </Feature>
                <Feature
                    flip
                    title={t('home.passport.title')}
                    text={t('home.passport.text')}
                    points={[
                        t('home.passport.point1'),
                        t('home.passport.point2'),
                        t('home.passport.point3'),
                    ]}
                >
                    <Card className="sm:p-8">
                        <div className="flex flex-wrap items-center gap-4">
                            <img
                                src="/images/home/ratna.webp"
                                alt=""
                                loading="lazy"
                                className="size-16 rounded-full object-cover"
                            />
                            <div>
                                <p className="text-xl font-extrabold">
                                    Ratna Wulandari
                                </p>
                                <p className="text-muted-foreground">
                                    {t('home.passport.sample')}
                                </p>
                            </div>
                            <span className="flex items-center gap-1.5 rounded-full bg-leaf-soft px-3 py-1.5 text-sm font-bold sm:ml-auto">
                                <BadgeCheck
                                    className="size-4 text-leaf"
                                    aria-hidden
                                />
                                {t('home.passport.verified')}
                            </span>
                        </div>
                        <dl className="mt-6 grid divide-y border-t">
                            {passport.map((key) => (
                                <div
                                    key={key}
                                    className="grid gap-1 py-4 last:pb-0 sm:grid-cols-[8.5rem_1fr] sm:gap-4"
                                >
                                    <dt className="font-bold">{t(key)}</dt>
                                    <dd className="text-muted-foreground">
                                        {t(`${key}Text`)}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </Card>
                </Feature>
                <Feature
                    title={t('home.record.title')}
                    text={t('home.record.text')}
                    points={[
                        t('home.record.point1'),
                        t('home.record.point2'),
                        t('home.record.point3'),
                    ]}
                >
                    <ol className="relative grid gap-4 before:absolute before:inset-y-10 before:left-[2.9rem] before:border-l-[2.5px] before:border-dashed before:border-primary/40">
                        {RECORDS.map(({ key, icon: Icon, tone }) => (
                            <li key={key}>
                                <Card className="flex items-center gap-5 p-5">
                                    <span
                                        className={cn(
                                            'relative grid size-13 shrink-0 place-items-center rounded-full shadow-tile',
                                            tone,
                                        )}
                                    >
                                        <Icon className="size-6" aria-hidden />
                                    </span>
                                    <span>
                                        <b className="block text-lg font-extrabold">
                                            {t(key)}
                                        </b>
                                        <span className="text-muted-foreground">
                                            {t(`${key}Text`)}
                                        </span>
                                    </span>
                                </Card>
                            </li>
                        ))}
                    </ol>
                </Feature>
            </div>
        </section>
    );
}
