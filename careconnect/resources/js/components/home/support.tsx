import {
    MailCheck,
    MessageSquareHeart,
    Search,
    ShieldCheck,
} from 'lucide-react';
import { SectionTitle } from '@/components/home/section-title';
import { useI18n } from '@/i18n';

const ITEMS = [
    { key: 'home.support.contacts', icon: MailCheck },
    { key: 'home.support.search', icon: Search },
    { key: 'home.support.feedback', icon: MessageSquareHeart },
    { key: 'home.support.safety', icon: ShieldCheck },
] as const;

export function Support() {
    const { t } = useI18n();

    return (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <SectionTitle
                centered
                label={t('home.support.label')}
                title={t('home.support.title')}
            />
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-primary/40">
                {ITEMS.map(({ key, icon: Icon }) => (
                    <li key={key} className="text-center lg:px-7">
                        <Icon
                            className="mx-auto size-11 text-primary"
                            strokeWidth={1.6}
                            aria-hidden
                        />
                        <h3 className="mt-4 text-lg font-extrabold">
                            {t(key)}
                        </h3>
                        <p className="mx-auto mt-2 max-w-xs text-pretty text-muted-foreground">
                            {t(`${key}Text`)}
                        </p>
                    </li>
                ))}
            </ul>
        </section>
    );
}
