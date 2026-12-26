import { Link, useForm, usePage, usePoll } from '@inertiajs/react';
import { ArrowLeft, SendHorizontal } from 'lucide-react';
import { useEffect, useRef } from 'react';
import InputError from '@/components/input-error';
import { Page } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import type { Booking } from '@/lib/types';
import { cn } from '@/lib/utils';
import { show } from '@/routes/bookings';
import { store } from '@/routes/bookings/messages';

type Message = {
    id: number;
    body: string;
    sender: string;
    mine: boolean;
    created_at: string;
};

export default function Chat({
    booking: b,
    messages,
}: {
    booking: Booking;
    messages: Message[];
}) {
    const { t, dateTime } = useI18n();
    const isFamily = usePage().props.auth.user!.role === 'seeker';
    const other = isFamily ? b.caregiver.display_name : b.seeker_name;
    const form = useForm({ body: '' });
    const log = useRef<HTMLDivElement>(null);
    const last = messages.at(-1)?.id;

    // Berhenti sendiri saat tab disembunyikan.
    usePoll(6000, { only: ['messages'] });
    useEffect(() => {
        log.current?.scrollTo({ top: log.current.scrollHeight });
    }, [last]);

    const send = () => {
        if (!form.data.body.trim() || form.processing) return;
        form.submit(store(b.id), {
            preserveScroll: true,
            only: ['messages', 'errors'],
            onSuccess: () => form.reset(),
        });
    };

    return (
        <Page
            title={t('chat.with', { name: other })}
            description={t('chat.about', { name: b.recipient_name })}
            actions={
                <Button asChild variant="ghost">
                    <Link href={show(b.id)}>
                        <ArrowLeft aria-hidden />
                        {t('chat.back')}
                    </Link>
                </Button>
            }
        >
            <div className="flex h-[65dvh] min-h-96 flex-col overflow-hidden rounded-2xl bg-card shadow-card">
                <div
                    ref={log}
                    role="log"
                    aria-label={t('chat.with', { name: other })}
                    tabIndex={0}
                    className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 md:p-6"
                >
                    {messages.length === 0 && (
                        <p className="m-auto max-w-xs text-center text-muted-foreground">
                            {t('chat.empty')}
                        </p>
                    )}
                    {messages.map((m) => (
                        <div
                            key={m.id}
                            className={cn(
                                'grid max-w-[85%] gap-1 md:max-w-[65%]',
                                m.mine
                                    ? 'justify-items-end self-end'
                                    : 'justify-items-start self-start',
                            )}
                        >
                            <p
                                className={cn(
                                    'rounded-2xl px-4 py-2.5 [overflow-wrap:anywhere] whitespace-pre-line',
                                    m.mine
                                        ? 'rounded-br-md bg-primary text-primary-foreground'
                                        : 'rounded-bl-md bg-muted',
                                )}
                            >
                                <span className="sr-only">{m.sender}: </span>
                                {m.body}
                            </p>
                            <time className="text-xs text-muted-foreground">
                                {dateTime(m.created_at)}
                            </time>
                        </div>
                    ))}
                </div>
                <form
                    className="border-t p-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        send();
                    }}
                >
                    <div className="flex items-end gap-2">
                        <label htmlFor="body" className="sr-only">
                            {t('chat.input')}
                        </label>
                        <textarea
                            id="body"
                            rows={1}
                            maxLength={2000}
                            placeholder={t('chat.input')}
                            value={form.data.body}
                            onChange={(e) =>
                                form.setData('body', e.target.value)
                            }
                            onKeyDown={(e) => {
                                if (
                                    e.key === 'Enter' &&
                                    !e.shiftKey &&
                                    !e.nativeEvent.isComposing
                                ) {
                                    e.preventDefault();
                                    send();
                                }
                            }}
                            className="field-sizing-content max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                        />
                        <Button
                            type="submit"
                            className="h-11"
                            disabled={form.processing || !form.data.body.trim()}
                        >
                            <SendHorizontal aria-hidden />
                            <span className="max-sm:sr-only">
                                {t('chat.send')}
                            </span>
                        </Button>
                    </div>
                    <InputError
                        message={form.errors.body}
                        role="alert"
                        className="mt-2"
                    />
                </form>
            </div>
        </Page>
    );
}
