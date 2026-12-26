import { router } from '@inertiajs/react';
import { useState, type ComponentProps } from 'react';
import { AreaField } from '@/components/care/form';
import { Modal } from '@/components/care/modal';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';

type Payload = Record<string, string | number | boolean>;
type Props = {
    /** Tombol pembuka; tombol di dalam dialog memakai kata yang sama. */
    label: string;
    title: string;
    text: string;
    action: Parameters<typeof router.visit>[0];
    data?: Payload;
    /** Bila diisi, dialog meminta catatan dan mengirimnya sebagai `note`. */
    note?: { label: string; required?: boolean };
} & Pick<ComponentProps<typeof Button>, 'variant' | 'size'>;

/** Tindakan yang perlu dipastikan dulu sebelum dikirim ke server. */
export function ActionDialog({
    label,
    title,
    text,
    action,
    data = {},
    note,
    variant = 'outline',
    size,
}: Props) {
    const { t } = useI18n();
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const send = () => {
        if (note?.required && !value.trim()) {
            setError(t('form.required'));
            return;
        }
        router.visit(action, {
            data: note ? { ...data, note: value.trim() } : data,
            preserveScroll: true,
            onStart: () => setBusy(true),
            onSuccess: () => setOpen(false),
            onError: (errors) => setError(Object.values(errors)[0] ?? ''),
            onFinish: () => setBusy(false),
        });
    };

    return (
        <>
            <Button
                type="button"
                variant={variant === 'destructive' ? 'ghost' : variant}
                className={
                    variant === 'destructive'
                        ? 'text-destructive hover:text-destructive'
                        : undefined
                }
                size={size}
                onClick={() => {
                    setError('');
                    setOpen(true);
                }}
            >
                {label}
            </Button>
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title={title}
                description={text}
            >
                {note ? (
                    <AreaField
                        name="action-note"
                        label={note.label}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        maxLength={500}
                        error={error}
                    />
                ) : (
                    error && (
                        <p role="alert" className="text-sm text-red-700">
                            {error}
                        </p>
                    )
                )}
                <div className="flex flex-wrap justify-end gap-2">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setOpen(false)}
                    >
                        {t('form.cancel')}
                    </Button>
                    <Button
                        type="button"
                        variant={
                            variant === 'destructive'
                                ? 'destructive'
                                : 'default'
                        }
                        disabled={busy}
                        onClick={send}
                    >
                        {busy && <Spinner />}
                        {label}
                    </Button>
                </div>
            </Modal>
        </>
    );
}
