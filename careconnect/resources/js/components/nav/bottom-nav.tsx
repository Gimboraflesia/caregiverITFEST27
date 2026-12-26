import { Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type BottomNavItem = {
    key: string;
    label: string;
    icon: LucideIcon;
    /** Objek rute untuk pindah halaman, teks "#bagian" untuk bagian di halaman yang sama. */
    href?: { url: string; method: 'get' } | `#${string}`;
    onSelect?: () => void;
};

/** Navbar bawah seperti aplikasi HP. Lingkaran penanda meloncat ke menu aktif. */
export function BottomNav({
    items,
    active,
    label,
}: {
    items: BottomNavItem[];
    active: string | undefined;
    label: string;
}) {
    const index = items.findIndex((item) => item.key === active);
    const share = `${100 / items.length}%`;

    return (
        <nav
            aria-label={label}
            className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-[1.75rem] border border-white/80 bg-background/92 px-1 shadow-float backdrop-blur-xl lg:hidden print:hidden"
        >
            <ul className="relative flex">
                <li
                    aria-hidden
                    role="presentation"
                    className={cn(
                        'pointer-events-none absolute inset-y-0 left-0 transition-[translate,opacity] duration-450 ease-spring',
                        index < 0 && 'opacity-0',
                    )}
                    style={{
                        width: share,
                        translate: `${Math.max(index, 0) * 100}%`,
                    }}
                >
                    <span className="mx-auto -mt-4 block size-13 rounded-full border-4 border-background bg-brand shadow-brand" />
                </li>
                {items.map(({ key, icon: Icon, ...item }) => {
                    const on = key === active;
                    const className =
                        'group flex h-17 w-full cursor-pointer flex-col items-center justify-end gap-1 rounded-2xl pb-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';
                    const content = (
                        <>
                            <Icon
                                aria-hidden
                                className={cn(
                                    'size-6 transition-[translate,color,scale] duration-450 ease-spring group-active:scale-85',
                                    on
                                        ? '-translate-y-4 text-primary-foreground'
                                        : 'text-muted-foreground',
                                )}
                            />
                            <span
                                className={cn(
                                    'max-w-full truncate text-[0.625rem] font-bold tracking-tight transition-colors min-[360px]:text-[0.6875rem] min-[400px]:text-xs min-[400px]:tracking-normal',
                                    on
                                        ? 'text-primary'
                                        : 'text-muted-foreground',
                                )}
                            >
                                {item.label}
                            </span>
                        </>
                    );

                    return (
                        <li key={key} className="relative min-w-0 flex-1">
                            {typeof item.href === 'string' ? (
                                <a
                                    href={item.href}
                                    aria-current={on ? 'true' : undefined}
                                    className={className}
                                >
                                    {content}
                                </a>
                            ) : item.href ? (
                                <Link
                                    href={item.href}
                                    aria-current={on ? 'page' : undefined}
                                    className={className}
                                >
                                    {content}
                                </Link>
                            ) : (
                                <button
                                    type="button"
                                    aria-haspopup="dialog"
                                    onClick={item.onSelect}
                                    className={className}
                                >
                                    {content}
                                </button>
                            )}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
