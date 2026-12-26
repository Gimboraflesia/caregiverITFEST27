import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AppLogo from '@/components/app-logo';
import { CloudDoodle, HeartDoodle } from '@/components/doodles';
import { LanguageSwitch } from '@/components/language-switch';
import { useI18n, type TextKey } from '@/i18n';
import { home } from '@/routes';

type Props = { children: ReactNode; title: TextKey; description: TextKey };

export default function AuthLayout({ children, title, description }: Props) {
    const { t } = useI18n();

    return (
        <div className="relative isolate min-h-svh overflow-x-clip bg-mist">
            <CloudDoodle className="absolute top-28 left-[8%] -z-10 hidden w-36 lg:block" />
            <CloudDoodle className="absolute right-[7%] bottom-24 -z-10 hidden w-44 lg:block" />
            <HeartDoodle className="absolute top-1/2 right-[14%] -z-10 hidden w-12 rotate-12 lg:block" />
            <main className="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 py-6 sm:py-10">
                <div className="flex items-center justify-between">
                    <Link href={home()} className="flex items-center">
                        <AppLogo />
                    </Link>
                    <LanguageSwitch />
                </div>
                <div className="grid gap-8 rounded-3xl bg-card p-6 shadow-card sm:p-10">
                    <div className="grid gap-2">
                        <h1 className="text-3xl font-extrabold tracking-tight">
                            {t(title)}
                        </h1>
                        <p className="text-muted-foreground">
                            {t(description)}
                        </p>
                    </div>
                    {children}
                </div>
            </main>
        </div>
    );
}
