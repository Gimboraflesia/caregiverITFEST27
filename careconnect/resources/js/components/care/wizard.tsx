import { Check } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

export type Errors = Record<string, string | undefined>;
export type Step = {
    title: string;
    /** Nama isian di langkah ini, untuk membuka langkah yang salah setelah server menolak. */
    fields: string[];
    check?: () => Errors;
    content: ReactNode;
};

const focusFirstError = (root: HTMLElement | null) =>
    requestAnimationFrame(() =>
        root
            ?.querySelector<HTMLElement>(
                '[aria-invalid=true], fieldset[aria-describedby] input',
            )
            ?.focus(),
    );

export function Wizard({
    steps,
    submitLabel,
    processing,
    plain = false,
    setErrors,
    onSubmit,
}: {
    steps: Step[];
    submitLabel: string;
    processing: boolean;
    /** Tanpa kartu, untuk halaman yang sudah berada di dalam kartu. */
    plain?: boolean;
    setErrors: (errors: Record<string, string>) => void;
    onSubmit: (onError: (errors: Record<string, string>) => void) => void;
}) {
    const { t } = useI18n();
    const [index, setIndex] = useState(0);
    const heading = useRef<HTMLHeadingElement>(null);
    const form = useRef<HTMLFormElement>(null);
    const moved = useRef(false);
    const step = steps[index]!;
    const last = index === steps.length - 1;

    useEffect(() => {
        if (moved.current) heading.current?.focus();
    }, [index]);

    const go = (to: number) => {
        moved.current = true;
        setIndex(to);
    };

    const submit = () => {
        const found = Object.entries(step.check?.() ?? {}).filter(
            (entry): entry is [string, string] => Boolean(entry[1]),
        );
        setErrors(Object.fromEntries(found));
        if (found.length) {
            focusFirstError(form.current);
            return;
        }
        if (!last) {
            go(index + 1);
            return;
        }
        onSubmit((errors) => {
            const names = Object.keys(errors).map((key) => key.split('.')[0]!);
            const wrong = steps.findIndex((s) =>
                s.fields.some((field) => names.includes(field)),
            );
            if (wrong >= 0) go(wrong);
        });
    };

    return (
        <form
            ref={form}
            noValidate
            className="grid grid-cols-[minmax(0,1fr)] gap-6"
            onSubmit={(e) => {
                e.preventDefault();
                submit();
            }}
        >
            <ol
                className="flex gap-2"
                aria-label={t('form.step', {
                    step: index + 1,
                    total: steps.length,
                })}
            >
                {steps.map((s, i) => (
                    <li
                        key={s.title}
                        className="min-w-0 flex-1"
                        aria-current={i === index ? 'step' : undefined}
                    >
                        <button
                            type="button"
                            disabled={i >= index}
                            onClick={() => go(i)}
                            className="grid min-h-11 w-full content-center gap-2 rounded-md text-left text-sm focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <span
                                className={
                                    i <= index
                                        ? 'h-1.5 rounded-full bg-primary transition-colors duration-300'
                                        : 'h-1.5 rounded-full bg-border transition-colors duration-300'
                                }
                            />
                            <span
                                className={
                                    i === index
                                        ? 'flex items-center gap-1 font-semibold'
                                        : 'flex items-center gap-1 text-muted-foreground max-sm:sr-only'
                                }
                            >
                                {i < index && (
                                    <Check
                                        className="size-4 text-primary"
                                        aria-hidden
                                    />
                                )}
                                {s.title}
                            </span>
                        </button>
                    </li>
                ))}
            </ol>
            <Panel
                key={index}
                className={cn(
                    'animate-in duration-200 fade-in-0 slide-in-from-right-2 motion-reduce:animate-none',
                    plain && 'p-0 shadow-none md:p-0',
                )}
            >
                <h2
                    ref={heading}
                    tabIndex={-1}
                    className="mb-5 text-xl font-bold outline-none"
                >
                    {step.title}
                </h2>
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
                    {step.content}
                </div>
            </Panel>
            <div className="flex flex-wrap justify-between gap-3">
                <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={index === 0}
                    onClick={() => go(index - 1)}
                >
                    {t('form.back')}
                </Button>
                <Button type="submit" size="lg" disabled={processing}>
                    {processing && <Spinner />}
                    {last ? submitLabel : t('form.next')}
                </Button>
            </div>
        </form>
    );
}

/** Baris ringkasan di langkah terakhir. */
export function ReviewRow({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-0.5 border-b pb-3 last:border-0 last:pb-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
            <span className="text-sm text-muted-foreground">{label}</span>
            <span className="[overflow-wrap:anywhere]">{children}</span>
        </div>
    );
}
