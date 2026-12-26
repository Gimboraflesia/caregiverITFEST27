import { Check } from 'lucide-react';
import { useI18n } from '@/i18n';
import {
    SHIFTS,
    WEEKDAYS,
    type Availability,
    type Shift,
    type Weekday,
} from '@/lib/types';

/** Tabel hari dan waktu. Tanpa `onChange` tabelnya hanya dibaca. */
export function AvailabilityGrid({
    value,
    onChange,
}: {
    value: Availability;
    onChange?: (value: Availability) => void;
}) {
    const { t } = useI18n();
    const toggle = (day: Weekday, shift: Shift) => {
        const { [day]: now = [], ...rest } = value;
        const next = now.includes(shift)
            ? now.filter((s) => s !== shift)
            : SHIFTS.filter((s) => s === shift || now.includes(s));
        onChange?.(next.length ? { ...rest, [day]: next } : rest);
    };

    return (
        <table className="w-full table-fixed border-separate border-spacing-1 text-center text-xs">
            <caption className="sr-only">{t('field.availability')}</caption>
            <thead>
                <tr>
                    <th className="w-14 sm:w-16" />
                    {SHIFTS.map((shift) => (
                        <th
                            key={shift}
                            scope="col"
                            className="pb-1 font-semibold"
                        >
                            {t(`shift.${shift}`)}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {WEEKDAYS.map((day) => (
                    <tr key={day}>
                        <th scope="row" className="text-left font-semibold">
                            {t(`day.${day}`)}
                        </th>
                        {SHIFTS.map((shift) => {
                            const on = value[day]?.includes(shift) ?? false;
                            const label = `${t(`day.${day}`)}, ${t(`shift.${shift}`)}: ${t(on ? 'availability.on' : 'availability.off')}`;
                            const mark = on && (
                                <Check className="mx-auto size-4" aria-hidden />
                            );
                            return (
                                <td key={shift} className="p-0">
                                    {onChange ? (
                                        <button
                                            type="button"
                                            aria-pressed={on}
                                            aria-label={label}
                                            onClick={() => toggle(day, shift)}
                                            className="h-11 w-full rounded-lg border bg-background transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                                        >
                                            {mark}
                                        </button>
                                    ) : (
                                        <span
                                            className={
                                                on
                                                    ? 'grid h-8 rounded-lg bg-primary/15 text-primary'
                                                    : 'grid h-8 rounded-lg bg-muted'
                                            }
                                        >
                                            <span className="self-center">
                                                {mark}
                                                <span className="sr-only">
                                                    {label}
                                                </span>
                                            </span>
                                        </span>
                                    )}
                                </td>
                            );
                        })}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
