import { Star } from 'lucide-react';
import InputError from '@/components/input-error';
import { useI18n } from '@/i18n';

export function StarInput({
    name,
    label,
    value,
    onChange,
    error,
}: {
    name: string;
    label: string;
    value: number;
    onChange: (value: number) => void;
    error?: string;
}) {
    const { t } = useI18n();
    return (
        <fieldset>
            <legend className="text-sm font-medium">{label}</legend>
            <div className="-ml-2 flex">
                {[1, 2, 3, 4, 5].map((n) => (
                    <label
                        key={n}
                        className="grid size-11 cursor-pointer place-items-center rounded-full has-focus-visible:ring-[3px] has-focus-visible:ring-ring"
                    >
                        <input
                            type="radio"
                            name={name}
                            value={n}
                            checked={value === n}
                            onChange={() => onChange(n)}
                            className="sr-only"
                        />
                        <Star
                            aria-hidden
                            className={
                                n <= value
                                    ? 'size-7 fill-amber-400 text-amber-500 transition-colors'
                                    : 'size-7 text-muted-foreground transition-colors'
                            }
                        />
                        <span className="sr-only">
                            {t('feedback.stars', { count: n })}
                        </span>
                    </label>
                ))}
            </div>
            <InputError message={error} role="alert" />
        </fieldset>
    );
}
