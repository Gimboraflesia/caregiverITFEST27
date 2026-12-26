import { Link, router, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/care/modal';
import { Button } from '@/components/ui/button';
import { useI18n, type TextKey } from '@/i18n';
import { dashboard } from '@/routes';
import { show } from '@/routes/bookings';
import { application, profile } from '@/routes/caregiver';
import { read } from '@/routes/notifications';

type Notice = ReturnType<
    typeof usePage
>['props']['notifications'][number]['data'];

/** Menyusun kalimat dari jenis dan parameternya, jadi ikut bahasa pembaca. */
function useNoticeText() {
    const { t } = useI18n();
    return ({ kind, params }: Notice): string => {
        const text = Object.fromEntries(
            Object.entries(params).map(([key, value]) => [
                key,
                String(value ?? ''),
            ]),
        );
        if (kind === 'booking_status')
            text.status = t(`status.${text.status}` as TextKey);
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

const target = ({ kind, booking_id }: Notice) =>
    booking_id
        ? show(booking_id)
        : kind === 'check_reviewed'
          ? profile({ query: { tab: 'checks' } })
          : kind === 'application_reviewed'
            ? application()
            : dashboard();

export function NotificationBell() {
    const { t, dateTime } = useI18n();
    const { notifications, auth } = usePage().props;
    const [open, setOpen] = useState(false);
    const noticeText = useNoticeText();
    const unread = notifications.filter((n) => !n.read_at).length;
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
                {notifications.length === 0 ? (
                    <p className="text-muted-foreground">{t('notice.empty')}</p>
                ) : (
                    <ul className="grid gap-1">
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
