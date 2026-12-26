import InputError from '@/components/input-error';
import { useI18n, type TextKey } from '@/i18n';
import { cn } from '@/lib/utils';

const SKIN = ['#b7c3ea', '#bfe1ef', '#ffeaa8', '#ffd75a', '#ffb74a'];
const clamp = (mood: number) => Math.min(5, Math.max(1, Math.round(mood)));

/** Bentuk wajah untuk dipakai di dalam SVG lain. Titik tengahnya 0,0 dan jari-jarinya 16. */
export function MoodShape({ value }: { value: number }) {
    const mood = clamp(value);
    const bend = (mood - 3) * 3.6;
    const corner = 6 - (mood - 3) * 0.9;
    return (
        <>
            <circle
                r="16"
                fill={SKIN[mood - 1]}
                className="transition-[fill] duration-300"
            />
            <g
                stroke="var(--foreground)"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
            >
                <path
                    d={
                        mood === 5
                            ? 'M-8 -3Q-5.5 -6.5 -3 -3'
                            : 'M-5.5 -4Q-5.5 -3 -5.5 -2'
                    }
                />
                <path
                    d={
                        mood === 5
                            ? 'M3 -3Q5.5 -6.5 8 -3'
                            : 'M5.5 -4Q5.5 -3 5.5 -2'
                    }
                />
                <path
                    d={`M-6.5 ${corner}Q0 ${corner + bend} 6.5 ${corner}`}
                    className="transition-[d] duration-300 ease-spring"
                />
            </g>
        </>
    );
}

export function MoodFace({
    value,
    className,
}: {
    value: number;
    className?: string;
}) {
    return (
        <svg
            viewBox="-17 -17 34 34"
            aria-hidden
            className={cn('size-9 shrink-0', className)}
        >
            <MoodShape value={value} />
        </svg>
    );
}

/** Wajah dan namanya, jadi suasana hati tidak hanya terbaca dari gambar. */
export function Mood({ value }: { value: number }) {
    const { t } = useI18n();
    return (
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
            <MoodFace value={value} />
            {t(`mood.${value}` as TextKey)}
        </span>
    );
}

export function MoodInput({
    name,
    label,
    value,
    onChange,
    error,
}: {
    name: string;
    label: string;
    value: number;
    onChange: (value: number) => void;
    error?: string;
}) {
    const { t } = useI18n();
    return (
        <fieldset
            className="min-w-0"
            aria-describedby={error ? `${name}-error` : undefined}
        >
            <legend className="mb-3 text-sm font-medium">{label}</legend>
            <div className="grid max-w-xl grid-cols-5 gap-1 sm:gap-3">
                {[1, 2, 3, 4, 5].map((n) => (
                    <label
                        key={n}
                        className="group grid cursor-pointer content-start justify-items-center gap-2 rounded-2xl px-0.5 py-3 text-center text-xs leading-tight font-semibold text-muted-foreground transition-colors select-none hover:bg-muted has-checked:bg-secondary has-checked:text-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring sm:text-sm"
                    >
                        <input
                            type="radio"
                            name={name}
                            value={n}
                            checked={value === n}
                            onChange={() => onChange(n)}
                            className="sr-only"
                        />
                        <MoodFace
                            value={n}
                            className="size-11 transition-[scale,filter] duration-300 ease-spring group-not-has-checked:grayscale-60 group-hover:scale-110 group-active:scale-90 group-has-checked:scale-120 sm:size-13"
                        />
                        {t(`mood.${n}` as TextKey)}
                    </label>
                ))}
            </div>
            <InputError id={`${name}-error`} message={error} role="alert" />
        </fieldset>
    );
}
