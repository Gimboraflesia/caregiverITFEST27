import type { ReactNode } from 'react';
import { useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/** Kapsul kaca yang mengambang di atas halaman. */
export function Capsule({ children }: { children: ReactNode }) {
    return (
        <header className="pointer-events-none fixed inset-x-0 top-3 z-40 px-3 sm:px-6 lg:top-5 print:hidden">
            <div className="pointer-events-auto mx-auto flex h-15 max-w-6xl items-center gap-3 rounded-full border border-white/80 bg-background/85 pr-1.5 pl-3 shadow-float backdrop-blur-xl min-[360px]:pr-2 min-[360px]:pl-4 lg:h-17 lg:pr-3 lg:pl-5">
                {children}
            </div>
        </header>
    );
}

/** Deretan menu dengan penanda yang bergeser ke menu aktif (`data-active="true"`). */
export function CapsuleNav({
    label,
    active,
    children,
    className,
}: {
    label: string;
    active: string | undefined;
    children: ReactNode;
    className?: string;
}) {
    const nav = useRef<HTMLElement>(null);
    const [pill, setPill] = useState<{ left: number; width: number }>();

    useLayoutEffect(() => {
        const element = nav.current;
        if (!element) return;
        // Dihitung ulang saat menu aktif, bahasa, atau lebar layar berubah.
        const measure = () => {
            const item = element.querySelector<HTMLElement>(
                '[data-active="true"]',
            );
            setPill(
                item
                    ? { left: item.offsetLeft, width: item.offsetWidth }
                    : undefined,
            );
        };
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(element);

        return () => observer.disconnect();
    }, [active]);

    return (
        <nav
            ref={nav}
            aria-label={label}
            className={cn('relative items-center', className)}
        >
            <span
                aria-hidden
                className={cn(
                    'absolute inset-y-0 left-0 rounded-full bg-brand shadow-brand transition-[translate,width,opacity] duration-400 ease-spring',
                    !pill && 'opacity-0',
                )}
                style={
                    pill && { translate: `${pill.left}px`, width: pill.width }
                }
            />
            {children}
        </nav>
    );
}

export const capsuleItem =
    'relative inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-[0.95rem] font-bold whitespace-nowrap transition-colors duration-300 outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[active=true]:text-primary-foreground xl:px-4';
