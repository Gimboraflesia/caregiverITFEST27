import { Check } from 'lucide-react';
import { useI18n } from '@/i18n';
import {
    PASSWORD_MIN,
    PASSWORD_RULES,
    passwordLevel,
    type PasswordLevel,
} from '@/lib/password';
import { cn } from '@/lib/utils';

const LEVELS: Record<
    PasswordLevel,
    { filled: number; bar: string; text: string }
> = {
    empty: { filled: 0, bar: '', text: 'text-muted-foreground' },
    bad: { filled: 1, bar: 'bg-[#e5484d]', text: 'text-red-700' },
    weak: { filled: 2, bar: 'bg-sunny', text: 'text-amber-800' },
    good: { filled: 3, bar: 'bg-leaf', text: 'text-emerald-800' },
};

/** Kapsul tiga ruas: merah belum bisa dipakai, kuning masih kurang, hijau bisa dipakai. */
export function PasswordMeter({ id, value }: { id: string; value: string }) {
    const { t } = useI18n();
    const level = passwordLevel(value);
    const { filled, bar, text } = LEVELS[level];

    return (
        <div id={id} className="grid gap-2.5">
            <div className="flex items-center gap-3">
                <span
                    aria-hidden
                    className="flex h-3.5 flex-1 gap-1 rounded-full bg-muted p-0.5 inset-ring inset-ring-border"
                >
                    {[0, 1, 2].map((i) => (
                        <span
                            key={i}
                            className="flex-1 overflow-hidden rounded-xs first:rounded-l-full last:rounded-r-full"
                        >
                            <span
                                className={cn(
                                    'block size-full origin-left transition-[scale,background-color] duration-400 ease-out',
                                    i < filled ? 'scale-x-100' : 'scale-x-0',
                                    bar,
                                )}
                                style={{
                                    transitionDelay: `${i < filled ? i * 70 : 0}ms`,
                                }}
                            />
                        </span>
                    ))}
                </span>
                <span
                    aria-live="polite"
                    className={cn(
                        'min-w-24 text-right text-sm font-bold transition-colors',
                        text,
                    )}
                >
                    {t(`password.level.${level}`)}
                </span>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                {PASSWORD_RULES.map(({ key, ok }) => {
                    const met = ok(value);
                    return (
                        <li
                            key={key}
                            className={cn(
                                'flex items-center gap-1.5 transition-colors',
                                met
                                    ? 'font-semibold text-emerald-800'
                                    : 'text-muted-foreground',
                            )}
                        >
                            <span
                                aria-hidden
                                className={cn(
                                    'grid size-4.5 place-items-center rounded-full border transition-colors',
                                    met && 'border-transparent bg-leaf',
                                )}
                            >
                                {met && (
                                    <Check
                                        className="size-3 animate-pop text-white"
                                        strokeWidth={3.5}
                                    />
                                )}
                            </span>
                            {t(`password.rule.${key}`, { count: PASSWORD_MIN })}
                            {met && (
                                <span className="sr-only">
                                    {t('password.met')}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
