import { Link } from '@inertiajs/react';
import { HandHeart, HeartHandshake, LayoutDashboard } from 'lucide-react';
import { SectionTitle } from '@/components/home/section-title';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';
import { login } from '@/routes';

/** Akun dari DemoSeeder. */
const ROLES = [
    {
        key: 'home.demo.seeker',
        email: 'keluarga@careconnect.test',
        icon: HeartHandshake,
        tone: 'bg-secondary',
    },
    {
        key: 'home.demo.caregiver',
        email: 'pendamping@careconnect.test',
        icon: HandHeart,
        tone: 'bg-coral-soft',
    },
    {
        key: 'home.demo.admin',
        email: 'admin@careconnect.test',
        icon: LayoutDashboard,
        tone: 'bg-sunny-soft',
    },
] as const;

export function Demo() {
    const { t } = useI18n();

    return (
        <section
            id="demo"
            className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
        >
            <SectionTitle
                centered
                label={t('nav.demo')}
                title={t('home.demo.title')}
                text={t('home.demo.text')}
            />
            <ul className="mt-10 grid gap-5 lg:grid-cols-3">
                {ROLES.map(({ key, email, icon: Icon, tone }) => (
                    <li key={key}>
                        <Card className="flex h-full card-lift flex-col items-start sm:p-7">
                            <div className="flex items-center gap-4 lg:grid">
                                <span
                                    className={cn(
                                        'grid size-14 shrink-0 place-items-center rounded-2xl shadow-tile',
                                        tone,
                                    )}
                                >
                                    <Icon className="size-7" aria-hidden />
                                </span>
                                <h3 className="text-xl font-extrabold lg:mt-1">
                                    {t(key)}
                                </h3>
                            </div>
                            <p className="mt-2 text-pretty text-muted-foreground">
                                {t(`${key}Text`)}
                            </p>
                            <p className="mt-3 mb-5 font-bold break-all">
                                {email}
                            </p>
                            <Link
                                href={login({ query: { email } })}
                                className={cn(
                                    buttonVariants({ variant: 'outline' }),
                                    'mt-auto w-full',
                                )}
                            >
                                {t(`${key}Open`)}
                            </Link>
                        </Card>
                    </li>
                ))}
            </ul>
        </section>
    );
}
