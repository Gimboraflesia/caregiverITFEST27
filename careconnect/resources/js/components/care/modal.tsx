import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useI18n } from '@/i18n';

export function Modal({
    open,
    onClose,
    title,
    description,
    children,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children: ReactNode;
}) {
    const { t } = useI18n();
    return (
        <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
                <Dialog.Content
                    {...(description ? {} : { 'aria-describedby': undefined })}
                    className="fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 overflow-y-auto rounded-3xl bg-card p-5 text-card-foreground shadow-float data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none md:p-6"
                >
                    <div className="grid gap-1.5 pr-10">
                        <Dialog.Title className="text-xl font-bold">
                            {title}
                        </Dialog.Title>
                        {description && (
                            <Dialog.Description className="text-muted-foreground">
                                {description}
                            </Dialog.Description>
                        )}
                    </div>
                    {children}
                    <Dialog.Close className="absolute top-3 right-3 grid size-11 place-items-center rounded-full hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none">
                        <X className="size-5" aria-hidden />
                        <span className="sr-only">{t('nav.close')}</span>
                    </Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
