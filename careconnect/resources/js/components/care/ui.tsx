import { Head, Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import { CircleCheck, Info, Star, TriangleAlert } from 'lucide-react';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { CloudDoodle, HeartDoodle } from '@/components/doodles';
import { useI18n } from '@/i18n';
import type { Paginated } from '@/lib/types';
import { cn } from '@/lib/utils';

export type Tone = 'neutral' | 'brand' | 'good' | 'warn' | 'bad';

const TONES: Record<Tone, string> = {
    neutral: 'bg-muted text-foreground',
    brand: 'bg-primary/10 text-primary',
    good: 'bg-emerald-50 text-emerald-800',
    warn: 'bg-amber-50 text-amber-900',
    bad: 'bg-red-50 text-red-800',
};

/** Bingkai isi setiap halaman dalam: judul tab, judul halaman, dan tombol utamanya. */
export function Page({
    title,
    description,
    actions,
    banner = false,
    bare = false,
    children,
}: {
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    /** Kepala halaman berupa panel teal, untuk dasbor. */
    banner?: boolean;
    /** Tanpa kepala halaman, kalau isinya sudah menampilkan `h1` sendiri. */
    bare?: boolean;
    children: ReactNode;
}) {
    return (
        <div className="mx-auto grid w-full max-w-6xl page-enter grid-cols-[minmax(0,1fr)] gap-6 p-4 pb-48 sm:px-6 lg:pb-28 print:p-0">
            <Head title={title} />
            {!bare && (
                <header
                    className={cn(
                        'flex flex-wrap items-end justify-between gap-4',
                        banner &&
                            'relative isolate items-center overflow-hidden rounded-3xl bg-brand p-6 text-primary-foreground shadow-lift md:p-9',
                    )}
                >
                    {banner && (
                        <>
                            <CloudDoodle className="absolute -top-2 right-1/3 -z-10 w-28 text-white/25" />
                            <CloudDoodle className="absolute right-4 -bottom-5 -z-10 w-40 text-white/20" />
                            <HeartDoodle className="absolute top-5 right-6 -z-10 w-9 rotate-12 text-coral max-sm:opacity-60 sm:top-auto sm:right-[42%] sm:bottom-5" />
                        </>
                    )}
                    <div className="grid max-w-2xl gap-1.5">
                        <h1 className="text-2xl font-extrabold tracking-tight text-balance md:text-3xl">
                            {title}
                        </h1>
                        {description && (
                            <p
                                className={
                                    banner
                                        ? 'text-white/90'
                                        : 'text-muted-foreground'
                                }
                            >
                                {description}
                            </p>
                        )}
                    </div>
                    {actions && (
                        <div
                            className={cn(
                                'flex flex-wrap gap-2 print:hidden',
                                banner &&
                                    '*:border-0 *:bg-white *:bg-none *:text-foreground *:shadow-tile *:hover:bg-secondary',
                            )}
                        >
                            {actions}
                        </div>
                    )}
                </header>
            )}
            {children}
        </div>
    );
}

export function Panel({
    title,
    aside,
    children,
    className,
    ...props
}: Omit<ComponentProps<'section'>, 'title'> & {
    title?: ReactNode;
    aside?: ReactNode;
}) {
    return (
        <section
            className={cn(
                'min-w-0 rounded-2xl bg-card p-5 text-card-foreground shadow-card md:p-6',
                className,
            )}
            {...props}
        >
            {title && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-lg font-bold">{title}</h2>
                    {aside}
                </div>
            )}
            {children}
        </section>
    );
}

export function Badge({
    tone = 'neutral',
    icon: Icon,
    children,
}: {
    tone?: Tone;
    icon?: LucideIcon;
    children: ReactNode;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
                TONES[tone],
            )}
        >
            {Icon && <Icon className="size-3.5 shrink-0" aria-hidden />}
            {children}
        </span>
    );
}

export function Notice({
    tone = 'brand',
    action,
    children,
}: {
    tone?: Tone;
    action?: ReactNode;
    children: ReactNode;
}) {
    const Icon =
        tone === 'good'
            ? CircleCheck
            : tone === 'warn' || tone === 'bad'
              ? TriangleAlert
              : Info;
    return (
        <div
            className={cn(
                'flex flex-wrap items-center gap-3 rounded-xl px-4 py-3 text-sm',
                TONES[tone],
            )}
        >
            <Icon className="size-5 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1 basis-52 [overflow-wrap:anywhere]">
                {children}
            </div>
            {action}
        </div>
    );
}

export function Empty({
    icon: Icon,
    title,
    text,
    action,
}: {
    icon: LucideIcon;
    title: string;
    text: string;
    action?: ReactNode;
}) {
    return (
        <div className="grid justify-items-center gap-3 rounded-2xl border-2 border-dashed border-primary/25 bg-card/60 px-6 py-12 text-center">
            <span className="grid size-16 place-items-center rounded-3xl bg-brand text-primary-foreground shadow-brand">
                <Icon className="size-7" aria-hidden />
            </span>
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="max-w-md text-muted-foreground">{text}</p>
            {action}
        </div>
    );
}

export function Stat({
    value,
    label,
    icon: Icon,
}: {
    value: ReactNode;
    label: string;
    icon: LucideIcon;
}) {
    return (
        <div className="flex items-center gap-3 rounded-2xl bg-card p-4 shadow-card">
            <span className="hidden size-12 shrink-0 place-items-center rounded-2xl bg-brand text-primary-foreground shadow-brand sm:grid">
                <Icon className="size-5" aria-hidden />
            </span>
            <p className="grid min-w-0">
                <span className="text-2xl font-extrabold tabular-nums">
                    {value}
                </span>
                <span className="text-sm text-muted-foreground">{label}</span>
            </p>
        </div>
    );
}

export type Tab = {
    key: string;
    label: string;
    href: ComponentProps<typeof Link>['href'];
    count?: number;
};

/** Tab berupa tautan, jadi tiap tab punya alamat sendiri dan tombol kembali tetap jalan. */
export function LinkTabs({
    tabs,
    active,
    label,
}: {
    tabs: Tab[];
    active: string;
    label: string;
}) {
    return (
        <nav aria-label={label} className="print:hidden">
            <ul className="flex flex-wrap gap-2">
                {tabs.map((tab) => (
                    <li key={tab.key}>
                        <Link
                            href={tab.href}
                            preserveScroll
                            preserveState
                            aria-current={
                                tab.key === active ? 'page' : undefined
                            }
                            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-4 text-sm font-semibold shadow-card transition-colors hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none aria-[current=page]:bg-brand aria-[current=page]:text-primary-foreground aria-[current=page]:shadow-brand"
                        >
                            {tab.label}
                            {tab.count !== undefined && (
                                <span className="tabular-nums opacity-80">
                                    {tab.count}
                                </span>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

/** Pasangan nama dan isi. Baris yang isinya kosong tidak ditampilkan. */
export function Facts({ rows }: { rows: [string, ReactNode][] }) {
    return (
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
            {rows
                .filter(([, value]) => value !== '' && value != null)
                .map(([label, value]) => (
                    <div
                        key={label}
                        className="grid gap-0.5 sm:col-span-2 sm:grid-cols-subgrid"
                    >
                        <dt className="text-sm text-muted-foreground">
                            {label}
                        </dt>
                        <dd className="[overflow-wrap:anywhere]">{value}</dd>
                    </div>
                ))}
        </dl>
    );
}

export function Photo({
    name,
    src,
    className,
}: {
    name: string;
    src?: string;
    className?: string;
}) {
    const [failed, setFailed] = useState(false);
    const box = cn('size-12 shrink-0 rounded-full', className);

    return src && !failed ? (
        <img
            src={src}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
            className={cn('bg-muted object-cover', box)}
        />
    ) : (
        <span
            aria-hidden
            className={cn(
                'grid place-items-center bg-primary/10 font-bold text-primary',
                box,
            )}
        >
            {name
                .split(' ')
                .slice(0, 2)
                .map((part) => part[0])
                .join('')}
        </span>
    );
}

export function Stars({ value, reviews }: { value: number; reviews?: number }) {
    const { t, number } = useI18n();
    if (reviews === 0)
        return (
            <span className="text-sm text-muted-foreground">
                {t('rating.new')}
            </span>
        );
    return (
        <span className="inline-flex items-center gap-1 text-sm font-semibold tabular-nums">
            <Star
                className="size-4 fill-amber-400 text-amber-500"
                aria-hidden
            />
            <span className="sr-only">{t('rating.label')}</span>
            {number(value)}
            {reviews !== undefined && (
                <span className="font-normal text-muted-foreground">
                    ({t('rating.reviews', { count: reviews })})
                </span>
            )}
        </span>
    );
}

export function Pager({ page }: { page: Paginated<unknown> }) {
    const { t } = useI18n();
    if (page.last_page === 1) return null;
    const link =
        'inline-flex min-h-11 items-center rounded-full bg-card px-4 text-sm font-semibold shadow-card hover:text-primary';
    return (
        <nav
            aria-label={t('pager.label')}
            className="flex items-center justify-center gap-4"
        >
            {page.prev_page_url && (
                <Link href={page.prev_page_url} className={link}>
                    {t('pager.previous')}
                </Link>
            )}
            <span className="text-sm text-muted-foreground tabular-nums">
                {t('pager.position', {
                    page: page.current_page,
                    total: page.last_page,
                })}
            </span>
            {page.next_page_url && (
                <Link href={page.next_page_url} className={link}>
                    {t('pager.next')}
                </Link>
            )}
        </nav>
    );
}
