import type { SVGProps } from 'react';
import { cn } from '@/lib/utils';

type Props = SVGProps<SVGSVGElement>;

/** Lengkung bertumpuk, gema dari potongan foto di halaman depan. Hiasan, jadi tersembunyi dari pembaca layar. */
export function Arcs({ className, ...props }: Props) {
    return (
        <svg
            viewBox="0 0 400 400"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
            className={cn('pointer-events-none', className)}
            {...props}
        >
            {[390, 320, 250, 180, 110].map((radius) => (
                <path
                    key={radius}
                    d={`M${400 - radius} 400A${radius} ${radius} 0 0 1 400 ${400 - radius}`}
                    vectorEffect="non-scaling-stroke"
                    strokeWidth="1.5"
                />
            ))}
        </svg>
    );
}

/** Garis bawah untuk judul utama. */
export function Swoosh({ className, ...props }: Props) {
    return (
        <svg
            viewBox="0 0 300 14"
            preserveAspectRatio="none"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
            aria-hidden="true"
            className={cn('pointer-events-none text-sunny', className)}
            {...props}
        >
            <path
                pathLength={1}
                className="animate-draw"
                d="M4 9C70 3 180 2 296 6"
            />
        </svg>
    );
}
