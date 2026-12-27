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
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <SectionTitle
                centered
                label={t('home.support.label')}
                title={t('home.support.title')}
            />
            <ul className="mt-8 grid gap-6 sm:mt-10 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-primary/40">
                {ITEMS.map(({ key, icon: Icon }) => (
                    <li
                        key={key}
                        className="flex gap-4 sm:block sm:text-center lg:px-7"
                    >
                        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-brand sm:mx-auto sm:size-16 sm:rounded-3xl">
                            <Icon className="size-7" aria-hidden />
                        </span>
                        <div>
                            <h3 className="text-lg font-extrabold sm:mt-4">
                                {t(key)}
                            </h3>
                            <p className="mt-1 text-pretty text-muted-foreground sm:mx-auto sm:mt-2 sm:max-w-xs">
                                {t(`${key}Text`)}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}
