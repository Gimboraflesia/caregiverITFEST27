import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

type Props = SVGProps<SVGSVGElement>;

/** Goresan tangan untuk hiasan. Selalu tersembunyi dari pembaca layar. */
function Doodle({ className, children, ...props }: Props) {
    return (
        <svg
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={cn('pointer-events-none', className)}
            {...props}
        >
            {children}
        </svg>
    );
}

export function CloudDoodle({ className, ...props }: Props) {
    return (
        <Doodle
            viewBox="0 0 96 56"
            strokeWidth="2.5"
            className={cn('text-sky', className)}
            {...props}
        >
            <path
                pathLength={1}
                className="animate-draw"
                d="M20 50C8 50 3 43 4 36c1-8 9-12 16-10C21 13 30 5 42 5c11 0 19 6 22 16 12-4 24 2 26 14 1 9-6 15-15 15Z"
            />
            <path
                pathLength={1}
                className="animate-draw"
                d="M28 32c1-7 6-11 13-11M66 32c3-3 8-3 11 0"
            />
        </Doodle>
    );
}

export function HeartDoodle({ className, ...props }: Props) {
    return (
        <Doodle
            viewBox="0 0 40 38"
            strokeWidth="2.8"
            className={cn('text-coral', className)}
            {...props}
        >
            <path
                pathLength={1}
                className="animate-draw"
                d="M17 34C9 27 2 20 4 11 6 3 16 3 19 12 22 3 34 2 36 11c2 10-9 17-20 24"
            />
        </Doodle>
    );
}

export function StarDoodle({ className, ...props }: Props) {
    return (
        <Doodle
            viewBox="0 0 36 36"
            strokeWidth="3"
            className={cn('fill-sunny text-sunny', className)}
            {...props}
        >
            <path d="m18 4 4 9.5 10 1-7.5 7 2 10L18 26l-8.5 5.5 2-10L4 14.5l10-1Z" />
        </Doodle>
    );
}

export function SparkDoodle({ className, ...props }: Props) {
    return (
        <Doodle
            viewBox="0 0 32 48"
            strokeWidth="3"
            className={cn('text-primary', className)}
            {...props}
        >
            <path
                pathLength={1}
                className="animate-draw"
                d="M14 4l12 14M4 23l18 4M8 44l14-6"
            />
        </Doodle>
    );
}

/** Garis bawah kuas untuk judul. */
export function Swoosh({ className, ...props }: Props) {
    return (
        <Doodle
            viewBox="0 0 300 14"
            preserveAspectRatio="none"
            strokeWidth="5"
            className={cn('text-sunny', className)}
            {...props}
        >
            <path
                pathLength={1}
                className="animate-draw"
                d="M4 9C70 3 180 2 296 6"
            />
        </Doodle>
    );
}
