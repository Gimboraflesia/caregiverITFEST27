import { Link, router, usePage } from '@inertiajs/react';
import * as Dialog from '@radix-ui/react-dialog';
import { LogOut, Settings, X } from 'lucide-react';
import { Photo } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import type { NavItem } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { logout } from '@/routes';
import { edit } from '@/routes/profile';

const TONES = [
    'bg-secondary text-primary',
    'bg-sunny-soft',
    'bg-coral-soft',
    'bg-lilac-soft',
    'bg-tangerine-soft',
    'bg-leaf-soft',
];

/** Menu yang tidak muat di navbar: lembar dari bawah di HP, panel di bawah kapsul di desktop. */
export function MoreMenu({
    open,
    onOpenChange,
    items,
    activeUrl,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: NavItem[];
    activeUrl: string | undefined;
}) {
    const { t } = useI18n();
    const { user } = usePage().props.auth;
    const close = () => onOpenChange(false);
    const tiles = [
        ...items,
        { href: edit(), label: 'nav.settings', icon: Settings } as const,
    ];

    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 lg:bg-foreground/15" />
                <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 mx-auto grid max-h-[85dvh] max-w-lg gap-5 overflow-y-auto rounded-t-[2rem] bg-card p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-float duration-300 outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom lg:top-26 lg:right-[max(1.5rem,calc(50vw-36rem))] lg:bottom-auto lg:left-auto lg:w-md lg:rounded-3xl lg:data-[state=closed]:fade-out-0 lg:data-[state=closed]:slide-out-to-top-4 lg:data-[state=open]:fade-in-0 lg:data-[state=open]:slide-in-from-top-4">
                    <span
                        aria-hidden
                        className="mx-auto -mt-1 h-1.5 w-11 rounded-full bg-border lg:hidden"
                    />
                    <Dialog.Title className="sr-only">
                        {t('nav.more')}
                    </Dialog.Title>
                    <Dialog.Description className="sr-only">
                        {t('nav.moreText')}
                    </Dialog.Description>
                    {user && (
                        <div className="flex items-center gap-3 pr-12">
                            <Photo name={user.name} />
                            <p className="grid min-w-0">
                                <b className="truncate text-lg font-extrabold">
                                    {user.name}
                                </b>
                                <span className="truncate text-sm text-muted-foreground">
                                    {user.email}
                                </span>
                            </p>
                        </div>
                    )}
                    <ul className="grid grid-cols-3 gap-2">
                        {tiles.map(({ href, label, icon: Icon }, index) => (
                            <li key={href.url}>
                                <Link
                                    href={href}
                                    onClick={close}
                                    aria-current={
                                        href.url === activeUrl
                                            ? 'page'
                                            : undefined
                                    }
                                    className="group flex h-full flex-col items-center gap-2 rounded-2xl px-1 py-3 text-center text-sm leading-tight font-bold transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-[current=page]:bg-secondary aria-[current=page]:text-primary"
                                >
                                    <span
                                        className={cn(
                                            'grid size-13 place-items-center rounded-2xl shadow-tile transition-transform duration-300 ease-spring group-hover:-translate-y-1',
                                            TONES[index % TONES.length],
                                        )}
                                    >
                                        <Icon className="size-6" aria-hidden />
                                    </span>
                                    {t(label)}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <Button
                        variant="outline"
                        onClick={() => {
                            router.flushAll();
                            router.visit(logout());
                        }}
                    >
                        <LogOut aria-hidden />
                        {t('nav.logout')}
                    </Button>
                    <Dialog.Close className="absolute top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none">
                        <X className="size-5" aria-hidden />
                        <span className="sr-only">{t('nav.close')}</span>
                    </Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
