import { Eye, EyeOff } from 'lucide-react';
import type { ComponentProps } from 'react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { useI18n } from '@/i18n';

export default function PasswordInput(
    props: Omit<ComponentProps<'input'>, 'type'>,
) {
    const { t } = useI18n();
    const [shown, setShown] = useState(false);
    const Icon = shown ? EyeOff : Eye;

    return (
        <div className="relative">
            <Input
                type={shown ? 'text' : 'password'}
                className="pr-11"
                id={props.name}
                {...props}
            />
            <button
                type="button"
                onClick={() => setShown(!shown)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none"
                aria-label={t(
                    shown ? 'field.passwordHide' : 'field.passwordShow',
                )}
            >
                <Icon className="size-4" aria-hidden />
            </button>
        </div>
    );
}
