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
    /** Pemeriksaan ke server sebelum pindah langkah, dijalankan setelah `check` lolos. */
    verify?: () => Promise<Errors>;
    content: ReactNode;
};

const problems = (errors: Errors = {}) =>
    Object.entries(errors).filter((entry): entry is [string, string] =>
        Boolean(entry[1]),
    );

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
    start = 0,
    plain = false,
    aside,
    setErrors,
    onSubmit,
}: {
    steps: Step[];
    submitLabel: string;
    processing: boolean;
    /** Langkah yang dibuka pertama. */
    start?: number;
    /** Tanpa kartu, untuk halaman yang sudah berada di dalam kartu. */
    plain?: boolean;
    /** Panel pendamping yang ikut berubah menurut langkah. */
    aside?: (index: number) => ReactNode;
    setErrors: (errors: Record<string, string>) => void;
    onSubmit: (onError: (errors: Record<string, string>) => void) => void;
}) {
    const { t } = useI18n();
    const [index, setIndex] = useState(start);
    const [back, setBack] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const busy = processing || verifying;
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
        setBack(to < index);
        setIndex(to);
    };

    const submit = async () => {
        let found = problems(step.check?.());
        if (!found.length && step.verify) {
            setVerifying(true);
            found = problems(await step.verify());
            setVerifying(false);
        }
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

    const body = (
        <form
            ref={form}
            noValidate
            className="grid grid-cols-[minmax(0,1fr)] gap-6"
            onSubmit={(e) => {
                e.preventDefault();
                if (!busy) void submit();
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
                            className="grid min-h-11 w-full content-start gap-2 rounded-md pt-2 text-left text-sm focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <span
                                className={
                                    i <= index
                                        ? 'h-2 animate-grow-x origin-left rounded-full bg-primary'
                                        : 'h-2 rounded-full bg-border'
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
                    'animate-in rounded-3xl duration-400 ease-out fade-in-0 md:p-8',
                    back ? 'slide-in-from-left-10' : 'slide-in-from-right-10',
                    plain && 'p-0 shadow-none md:p-0',
                )}
            >
                <h2
                    ref={heading}
                    tabIndex={-1}
                    className="mb-5 text-2xl font-extrabold tracking-tight outline-none sm:mb-6"
                >
                    {step.title}
                </h2>
                <div className="grid grid-cols-[minmax(0,1fr)] gap-6 sm:gap-8">
                    {step.content}
                </div>
            </Panel>
            <div className="flex justify-between gap-3">
                <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    disabled={index === 0}
                    onClick={() => go(index - 1)}
                    className="max-sm:disabled:hidden"
                >
                    {t('form.back')}
                </Button>
                <Button
                    type="submit"
                    size="lg"
                    disabled={busy}
                    className="max-sm:flex-1"
                >
                    {busy && <Spinner />}
                    {last ? submitLabel : t('form.next')}
                </Button>
            </div>
        </form>
    );

    return aside ? (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="lg:order-2 lg:mt-14">{aside(index)}</div>
            {body}
        </div>
    ) : (
        body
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
        <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-0.5 gap-x-4 border-b pb-3 last:border-0 last:pb-0 sm:grid-cols-[11rem_minmax(0,1fr)]">
            <span className="text-sm text-muted-foreground">{label}</span>
            <span className="[overflow-wrap:anywhere]">{children}</span>
        </div>
    );
}
