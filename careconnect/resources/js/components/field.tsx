import type { ComponentProps, ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = ComponentProps<'input'> & {
    name: string;
    label: string;
    error?: string;
    /** Pengganti input biasa, misalnya select atau textarea dengan id yang sama dengan name. */
    children?: ReactNode;
};

export function Field({ label, error, children, ...input }: Props) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={input.name}>{label}</Label>
            {children ?? (
                <Input
                    id={input.name}
                    aria-invalid={Boolean(error)}
                    {...input}
                />
            )}
            <InputError message={error} role="alert" />
        </div>
    );
}

type Choice = { value: string; label: string };

export function ChoiceGroup({
    name,
    label,
    choices,
    error,
}: {
    name: string;
    label: string;
    choices: Choice[];
    error?: string;
}) {
    return (
        <fieldset className="grid gap-2">
            <legend className="mb-2 text-sm font-medium">{label}</legend>
            <div className="flex flex-wrap gap-2">
                {choices.map((choice) => (
                    <label
                        key={choice.value}
                        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm has-checked:border-primary has-checked:bg-accent"
                    >
                        <input
                            type="checkbox"
                            name={`${name}[]`}
                            value={choice.value}
                        />
                        {choice.label}
                    </label>
                ))}
            </div>
            <InputError message={error} role="alert" />
        </fieldset>
    );
}
