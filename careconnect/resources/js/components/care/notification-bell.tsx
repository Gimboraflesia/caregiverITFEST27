import { Link, router, usePage, usePoll } from '@inertiajs/react';
import { Bell, MessagesSquare } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Modal } from '@/components/care/modal';
import { Button } from '@/components/ui/button';
import { useI18n, type TextKey } from '@/i18n';
import { dashboard } from '@/routes';
import { care, chat, show } from '@/routes/bookings';
import { application, profile } from '@/routes/caregiver';
import { read } from '@/routes/notifications';

const POLL = 20_000;

type Chat = ReturnType<typeof usePage>['props']['chats'][number];

type Notice = ReturnType<
    typeof usePage
>['props']['notifications'][number]['data'];

/** Menyusun kalimat dari jenis dan parameternya, jadi ikut bahasa pembaca. */
function useNoticeText() {
    const { t, date } = useI18n();
    return ({ kind, params }: Notice): string => {
        const text = Object.fromEntries(
            Object.entries(params).map(([key, value]) => [
                key,
                String(value ?? ''),
            ]),
        );
        if (kind === 'booking_status')
            text.status = t(`status.${text.status}` as TextKey);
        if (text.date) text.date = date(text.date);
        if (kind === 'check_reviewed') {
            text.check = t(`check.${text.check}` as TextKey);
            return t(params.ok ? 'notice.check_ok' : 'notice.check_no', text);
        }
        if (kind === 'application_reviewed')
            return t(
                params.ok ? 'notice.application_ok' : 'notice.application_no',
                text,
            );
        return t(`notice.${kind}` as TextKey, text);
    };
}

/** Kabar yang isinya ada di tab Serah terima. */
const HANDOVER_KINDS = [
    'next_caregiver',
    'next_chosen',
    'next_cancelled',
    'handover_ready',
    'handover_written',
];

const target = ({ kind, booking_id }: Notice) =>
    booking_id
        ? HANDOVER_KINDS.includes(kind)
            ? care(booking_id, { query: { tab: 'handover' } })
            : show(booking_id)
        : kind === 'check_reviewed'
          ? profile({ query: { tab: 'checks' } })
          : kind === 'application_reviewed'
            ? application()
            : dashboard();

function useChatText() {
    const { t } = useI18n();
    return ({ sender, count }: Chat) =>
        t(count === 1 ? 'notice.chat' : 'notice.chats', { sender, count });
}

/**
 * Memeriksa kabar baru secara berkala, dan memunculkan pemberitahuan untuk pesan yang datang selama
 * halaman terbuka. Dipasang sekali saja, terpisah dari loncengnya yang ada di dua tempat.
 */
export function NoticeWatcher() {
    const { t } = useI18n();
    const newest = usePage().props.chats[0];
    const seen = useRef(newest?.id ?? 0);
    const chatText = useChatText();
    usePoll(POLL, { only: ['notifications', 'chats'] });

    useEffect(() => {
        if (!newest || newest.id <= seen.current) return;
        seen.current = newest.id;
        toast(chatText(newest), {
            action: {
                label: t('notice.openChat'),
                onClick: () => router.visit(chat(newest.booking_id)),
            },
        });
    });

    return null;
}

export function NotificationBell() {
    const { t, dateTime } = useI18n();
    const { notifications, chats, auth } = usePage().props;
    const [open, setOpen] = useState(false);
    const noticeText = useNoticeText();
    const unread =
        notifications.filter((n) => !n.read_at).length + chats.length;
    const chatText = useChatText();
    if (!auth.user) return null;

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label={
                    unread
                        ? t('notice.unread', { count: unread })
                        : t('notice.title')
                }
                className="relative grid size-11 place-items-center rounded-full hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
            >
                <Bell className="size-5" aria-hidden />
                {unread > 0 && (
                    <span className="absolute top-1 right-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-700 px-1 text-xs font-bold text-white tabular-nums">
                        {unread}
                    </span>
                )}
            </button>
            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title={t('notice.title')}
            >
                {notifications.length + chats.length === 0 ? (
                    <p className="text-muted-foreground">{t('notice.empty')}</p>
                ) : (
                    <ul className="grid gap-1">
                        {chats.map((c) => (
                            <li key={`chat-${c.booking_id}`}>
                                <Link
                                    href={chat(c.booking_id)}
                                    onClick={() => setOpen(false)}
                                    className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-muted focus-visible:bg-muted"
                                >
                                    <MessagesSquare
                                        className="mt-0.5 size-5 shrink-0 text-primary"
                                        aria-hidden
                                    />
                                    <span className="grid min-w-0 gap-0.5">
                                        <span className="font-semibold [overflow-wrap:anywhere]">
                                            {chatText(c)}
                                        </span>
                                        <time
                                            dateTime={c.created_at}
                                            className="text-sm text-muted-foreground"
                                        >
                                            {dateTime(c.created_at)}
                                        </time>
                                    </span>
                                </Link>
                            </li>
                        ))}
                        {notifications.map((n) => (
                            <li key={n.id}>
                                <Link
                                    href={target(n.data)}
                                    onClick={() => setOpen(false)}
                                    className="grid gap-0.5 rounded-xl px-3 py-2.5 hover:bg-muted focus-visible:bg-muted"
                                >
                                    <span
                                        className={
                                            n.read_at ? '' : 'font-semibold'
                                        }
                                    >
                                        {noticeText(n.data)}
                                    </span>
                                    <time
                                        dateTime={n.created_at}
                                        className="text-sm text-muted-foreground"
                                    >
                                        {dateTime(n.created_at)}
                                    </time>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
                {unread > 0 && (
                    <Button
                        variant="outline"
                        className="justify-self-start"
                        onClick={() =>
                            router.visit(read(), {
                                preserveScroll: true,
                                preserveState: true,
                            })
                        }
                    >
                        {t('notice.readAll')}
                    </Button>
                )}
            </Modal>
        </>
    );
}
