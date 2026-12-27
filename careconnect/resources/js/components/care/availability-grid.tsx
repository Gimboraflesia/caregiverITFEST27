import { Check } from 'lucide-react';
import { SHIFT_SKY, ShiftIcon } from '@/components/care/shift';
import { useI18n } from '@/i18n';
import { shiftRange } from '@/lib/schedule';
import {
    SHIFTS,
    WEEKDAYS,
    type Availability,
    type Shift,
    type Weekday,
} from '@/lib/types';
import { cn } from '@/lib/utils';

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
                            <ShiftIcon
                                shift={shift}
                                className="mx-auto mb-1 size-5"
                            />
                            {t(`shift.${shift}`)}
                            <span className="block font-medium text-muted-foreground tabular-nums">
                                {shiftRange(shift).from.slice(0, 2)}–
                                {shiftRange(shift).to.slice(0, 2)}
                            </span>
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
                                <Check
                                    className="mx-auto size-4 animate-pop"
                                    strokeWidth={3}
                                    aria-hidden
                                />
                            );
                            return (
                                <td key={shift} className="p-0">
                                    {onChange ? (
                                        <button
                                            type="button"
                                            aria-pressed={on}
                                            aria-label={label}
                                            onClick={() => toggle(day, shift)}
                                            className={cn(
                                                'h-11 w-full rounded-xl transition-[scale,background-color] duration-300 ease-spring focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none active:scale-90',
                                                on
                                                    ? [
                                                          SHIFT_SKY[shift],
                                                          'shadow-tile',
                                                      ]
                                                    : 'border border-dashed border-input hover:bg-muted',
                                            )}
                                        >
                                            {mark}
                                        </button>
                                    ) : (
                                        <span
                                            className={cn(
                                                'grid h-9 rounded-xl',
                                                on
                                                    ? SHIFT_SKY[shift]
                                                    : 'bg-muted',
                                            )}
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
