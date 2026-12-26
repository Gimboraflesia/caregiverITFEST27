import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLogo from '@/components/app-logo';
import { LanguageSwitch } from '@/components/language-switch';
import { useI18n, type TextKey } from '@/i18n';
import { home } from '@/routes';

type Props = { children: ReactNode; title: TextKey; description: TextKey };

export default function AuthLayout({ children, title, description }: Props) {
    const { t } = useI18n();

    return (
        <main className="mx-auto flex min-h-svh w-full max-w-lg flex-col gap-8 p-6">
            <div className="flex items-center justify-between">
                <Link href={home()} className="flex items-center">
                    <AppLogo />
                </Link>
                <LanguageSwitch />
            </div>
            <div className="grid gap-2">
                <h1 className="text-2xl font-bold">{t(title)}</h1>
                <p className="text-muted-foreground">{t(description)}</p>
            </div>
            {children}
        </main>
    );
}
