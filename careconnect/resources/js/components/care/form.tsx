import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export type Option = { value: string; label: string };

const CONTROL =
    'w-full min-w-0 rounded-xl border border-input bg-background px-3 text-base transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive md:text-sm';

type Common = { name: string; label: string; hint?: string; error?: string };

/** Label, petunjuk, dan pesan salah yang tersambung ke isiannya. */
function Shell({
    name,
    label,
    hint,
    error,
    children,
}: Common & { children: ReactNode }) {
    return (
        <div className="grid content-start gap-2">
            <Label htmlFor={name}>{label}</Label>
            {children}
            {hint && (
                <p
                    id={`${name}-hint`}
                    className="text-sm text-muted-foreground"
                >
                    {hint}
                </p>
            )}
            <InputError id={`${name}-error`} message={error} role="alert" />
        </div>
    );
}

const describe = ({ name, hint, error }: Common) => ({
    id: name,
    name,
    'aria-invalid': Boolean(error),
    'aria-describedby':
        [hint && `${name}-hint`, error && `${name}-error`]
            .filter(Boolean)
            .join(' ') || undefined,
});

export function TextField({
    label,
    hint,
    error,
    name,
    className,
    ...props
}: Common & ComponentProps<'input'>) {
    const common = { name, label, hint, error };
    return (
        <Shell {...common}>
            <Input
                {...describe(common)}
                className={cn('h-11 rounded-xl bg-background', className)}
                {...props}
            />
        </Shell>
    );
}

export function AreaField({
    label,
    hint,
    error,
    name,
    className,
    ...props
}: Common & ComponentProps<'textarea'>) {
    const common = { name, label, hint, error };
    return (
        <Shell {...common}>
            <textarea
                rows={4}
                {...describe(common)}
                className={cn(CONTROL, 'py-2.5', className)}
                {...props}
            />
        </Shell>
    );
}

export function SelectField({
    label,
    hint,
    error,
    name,
    options,
    empty,
    ...props
}: Common &
    ComponentProps<'select'> & {
        options: Option[];
        /** Teks pilihan kosong, misalnya "Semua". */
        empty?: string;
    }) {
    const common = { name, label, hint, error };
    return (
        <Shell {...common}>
            <select
                {...describe(common)}
                className={cn(CONTROL, 'h-11')}
                {...props}
            >
                {empty !== undefined && <option value="">{empty}</option>}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
        </Shell>
    );
}

/** Geseran angka. Nilainya selalu tertulis besar di atasnya. */
export function RangeField({
    label,
    hint,
    error,
    name,
    value,
    display,
    min,
    max,
    ...props
}: Common &
    ComponentProps<'input'> & {
        value: number;
        min: number;
        max: number;
        display: string;
    }) {
    const common = { name, label, hint, error };
    return (
        <Shell {...common}>
            <output
                htmlFor={name}
                className="text-3xl font-extrabold tracking-tight tabular-nums"
            >
                {display}
            </output>
            <input
                type="range"
                {...describe(common)}
                min={min}
                max={max}
                value={value}
                aria-valuetext={display}
                className="range"
                style={
                    {
                        '--fill': `${((value - min) / (max - min)) * 100}%`,
                    } as CSSProperties
                }
                {...props}
            />
        </Shell>
    );
}

const LAYOUT = {
    chips: [
        'flex flex-wrap gap-2',
        'inline-flex min-h-11 items-center rounded-full px-4',
    ],
    tiles: [
        'grid grid-cols-2 gap-3 sm:grid-cols-3',
        'grid min-h-28 content-between gap-3 rounded-2xl p-4 text-left',
    ],
    row: [
        'grid grid-cols-4 gap-2 sm:gap-3',
        'grid min-h-24 content-center justify-items-center gap-2 rounded-2xl p-1 text-center',
    ],
    week: [
        'grid grid-cols-7 gap-1.5 sm:max-w-lg sm:gap-2',
        'grid aspect-square min-h-11 w-full place-items-center rounded-2xl',
    ],
} as const;

/** Pilihan berbentuk tombol. `multiple` menentukan kotak centang atau pilihan tunggal. */
export function Choices<T extends string>({
    name,
    label,
    hint,
    error,
    options,
    value,
    onChange,
    multiple = true,
    layout = 'chips',
}: Common & {
    options: {
        value: T;
        label: string;
        icon?: ReactNode;
        /** Warna saat dipilih, menggantikan warna merek. */
        checkedClass?: string;
    }[];
    value: T[];
    onChange: (value: T[]) => void;
    multiple?: boolean;
    layout?: keyof typeof LAYOUT;
}) {
    const [group, item] = LAYOUT[layout];
    return (
        <fieldset
            className="min-w-0"
            aria-describedby={error ? `${name}-error` : undefined}
        >
            <legend className="mb-2 text-sm font-medium">{label}</legend>
            {hint && (
                <p className="mb-2 text-sm text-muted-foreground">{hint}</p>
            )}
            <div className={group}>
                {options.map((option) => (
                    <label
                        key={option.value}
                        className={cn(
                            'cursor-pointer border bg-background text-sm font-semibold transition-[color,background-color,scale,box-shadow] duration-300 ease-spring select-none hover:border-primary/50 active:scale-95 has-focus-visible:ring-[3px] has-focus-visible:ring-ring',
                            item,
                            value.includes(option.value) &&
                                cn(
                                    'border-transparent bg-brand text-primary-foreground shadow-brand hover:border-transparent',
                                    option.checkedClass,
                                ),
                        )}
                    >
                        <input
                            type={multiple ? 'checkbox' : 'radio'}
                            name={name}
                            value={option.value}
                            checked={value.includes(option.value)}
                            onChange={(e) =>
                                onChange(
                                    !multiple
                                        ? [option.value]
                                        : e.target.checked
                                          ? [...value, option.value]
                                          : value.filter(
                                                (v) => v !== option.value,
                                            ),
                                )
                            }
                            className="sr-only"
                        />
                        {option.icon}
                        {option.label}
                    </label>
                ))}
            </div>
            <InputError
                id={`${name}-error`}
                message={error}
                role="alert"
                className="mt-2"
            />
        </fieldset>
    );
}
