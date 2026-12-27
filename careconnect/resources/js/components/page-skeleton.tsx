import type { ReactNode } from 'react';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

/** Satu bagian yang belum datang. Bentuknya mengikuti isi aslinya. */
function Bone({ className }: { className?: string }) {
    return <span className={cn('block rounded-full bone', className)} />;
}

function Card({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('rounded-3xl bg-card p-5 shadow-card', className)}>
            {children}
        </div>
    );
}

const times = (count: number, render: (index: number) => ReactNode) =>
    Array.from({ length: count }, (_, i) => render(i));

const Heading = () => (
    <div className="grid gap-3">
        <Bone className="h-7 w-52 md:h-8" />
        <Bone className="h-4 w-72 max-w-full" />
    </div>
);

const Back = () => <Bone className="h-4 w-36" />;

/** Bunga skor yang masih kuncup: kelopaknya ada, warnanya belum. */
const Bud = ({ className }: { className?: string }) => (
    <svg viewBox="-50 -50 100 100" className={cn('text-bone', className)}>
        {times(5, (i) => (
            <ellipse
                key={i}
                cy="-26"
                rx="16"
                ry="21"
                fill="currentColor"
                stroke="white"
                strokeWidth="3"
                transform={`rotate(${i * 72})`}
            />
        ))}
        <circle r="16" fill="white" />
    </svg>
);

const Portrait = ({ className }: { className: string }) => (
    <span className={cn('relative block shrink-0', className)}>
        <Bone className="size-full rounded-t-full rounded-b-3xl" />
        <Bud className="absolute -right-4 -bottom-4 size-16" />
    </span>
);

const Tabs = () => (
    <div className="flex gap-2 overflow-hidden">
        {['w-24', 'w-32', 'w-24', 'w-28'].map((width, i) => (
            <Bone key={i} className={cn('h-11 shrink-0', width)} />
        ))}
    </div>
);

const Row = () => (
    <Card className="flex items-center gap-4 rounded-2xl p-4">
        <Bone className="size-12 shrink-0" />
        <span className="grid flex-1 gap-2.5">
            <Bone className="h-4 w-3/5 max-w-60" />
            <Bone className="h-3 w-4/5 max-w-80" />
        </span>
        <Bone className="h-6 w-20 max-sm:hidden" />
    </Card>
);

const CaregiverCard = () => (
    <Card className="grid gap-4">
        <div className="flex gap-5">
            <Portrait className="h-27 w-22 sm:h-32 sm:w-26" />
            <div className="grid flex-1 content-start gap-3 pt-1">
                <Bone className="h-5 w-4/5 max-w-48" />
                <Bone className="h-4 w-24" />
                <Bone className="h-3 w-full max-w-64" />
                <Bone className="h-3 w-2/3 max-w-44" />
            </div>
        </div>
        <Bone className="mt-2 h-5 w-32" />
        <Bone className="h-3 w-5/6" />
        <div className="flex gap-2">
            <Bone className="h-11 flex-1 rounded-xl sm:max-w-28" />
            <Bone className="h-11 flex-1 rounded-xl sm:max-w-32" />
            <Bone className="size-11 rounded-xl" />
        </div>
    </Card>
);

const Fields = ({ count = 4 }: { count?: number }) => (
    <Card className="grid gap-6">
        <Bone className="h-6 w-40" />
        <div className="grid gap-6 sm:grid-cols-2">
            {times(count, (i) => (
                <span key={i} className="grid gap-2.5">
                    <Bone className="h-3 w-28" />
                    <Bone className="h-11 rounded-xl" />
                </span>
            ))}
        </div>
        <Bone className="h-12 rounded-xl sm:w-40" />
    </Card>
);

const Lines = () => (
    <Card className="grid gap-4">
        <Bone className="h-5 w-36" />
        {['w-full', 'w-11/12', 'w-4/5', 'w-2/3'].map((width) => (
            <Bone key={width} className={cn('h-3', width)} />
        ))}
    </Card>
);

const LAYOUTS = {
    dashboard: () => (
        <>
            <Bone className="h-36 rounded-3xl" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {times(4, (i) => (
                    <Card key={i} className="grid gap-3 rounded-2xl p-4">
                        <Bone className="h-6 w-12" />
                        <Bone className="h-3 w-24" />
                    </Card>
                ))}
            </div>
            <Row />
            <Lines />
        </>
    ),
    caregivers: () => (
        <>
            <Heading />
            <Card className="grid grid-cols-[1fr_7rem] gap-3">
                <Bone className="h-11 rounded-xl max-sm:col-span-2" />
                <Bone className="h-11 rounded-xl" />
                <Bone className="h-11 rounded-xl sm:hidden" />
            </Card>
            <div className="grid gap-5 lg:grid-cols-2">
                {times(4, (i) => (
                    <CaregiverCard key={i} />
                ))}
            </div>
        </>
    ),
    profile: () => (
        <>
            <Back />
            <Card className="flex flex-wrap items-center gap-10 rounded-4xl md:p-8">
                <Portrait className="h-48 w-40 max-sm:mx-auto sm:h-64 sm:w-52" />
                <div className="grid flex-1 basis-64 gap-4 max-sm:justify-items-center">
                    <Bone className="h-9 w-64 max-w-full" />
                    <Bone className="h-4 w-80 max-w-full" />
                    <Bone className="h-4 w-44" />
                    <Bone className="h-12 w-36 rounded-xl" />
                </div>
            </Card>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <Lines />
                <Lines />
            </div>
        </>
    ),
    form: () => (
        <>
            <Heading />
            <Fields />
            <Fields count={2} />
        </>
    ),
    chat: () => (
        <>
            <Back />
            <Heading />
            <Card className="grid h-[55dvh] content-between">
                <div className="flex items-center gap-3">
                    <Bone className="size-12" />
                    <Bone className="h-4 w-36" />
                </div>
                <div className="grid gap-4">
                    <Bone className="h-11 w-3/5 rounded-3xl rounded-bl-md" />
                    <Bone className="h-11 w-1/2 justify-self-end rounded-3xl rounded-br-md" />
                    <Bone className="h-16 w-2/3 rounded-3xl rounded-bl-md" />
                </div>
                <Bone className="h-11" />
            </Card>
        </>
    ),
    detail: () => (
        <>
            <Heading />
            <Tabs />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
                <Lines />
                <Lines />
            </div>
            <Lines />
        </>
    ),
    list: () => (
        <>
            <Heading />
            <Tabs />
            <div className="grid gap-3">
                {times(5, (i) => (
                    <Row key={i} />
                ))}
            </div>
        </>
    ),
};

const ROUTES: [RegExp, keyof typeof LAYOUTS][] = [
    [/^\/dashboard/, 'dashboard'],
    [/^\/(caregivers|matches)$/, 'caregivers'],
    [/^\/caregivers\/\d+$/, 'profile'],
    [/\/chat$/, 'chat'],
    [
        /\/book$|^\/(assessment|settings|feedback|safety|contacts|caregiver\/profile)/,
        'form',
    ],
    [/^\/(care|compare|caregiver)(\/|$)|^\/bookings\/\d+/, 'detail'],
];

/** Halaman depan dan halaman masuk ringan, jadi cukup garis di atas layar. */
const LIGHT = /^\/($|login|register|user\/)/;

/** Kerangka halaman tujuan, ditampilkan di atas halaman lama sampai isinya datang. */
export function PageSkeleton({
    path,
    className,
}: {
    path: string;
    /** Ruang untuk menu samping, kalau halamannya punya. */
    className?: string;
}) {
    const { t } = useI18n();
    if (LIGHT.test(path)) return null;
    const Layout =
        LAYOUTS[ROUTES.find(([pattern]) => pattern.test(path))?.[1] ?? 'list'];

    return (
        <div
            role="status"
            className={cn(
                'fixed inset-0 z-30 animate-in overflow-hidden pt-20 duration-200 fade-in-0 bg-app lg:pt-26 print:hidden',
                className,
            )}
        >
            <span className="sr-only">{t('nav.loading')}</span>
            <div
                aria-hidden
                className="bone-sweep mx-auto grid max-w-6xl gap-5 p-4 sm:gap-6 sm:px-6"
            >
                <Layout />
            </div>
        </div>
    );
}
