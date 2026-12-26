import { Check } from 'lucide-react';

export function CheckList({ items }: { items: string[] }) {
    return (
        <ul className="mt-6 grid gap-3">
            {items.map((item) => (
                <li key={item} className="flex gap-3 text-[1.05rem]">
                    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white shadow-brand">
                        <Check
                            className="size-3.5"
                            strokeWidth={3}
                            aria-hidden
                        />
                    </span>
                    {item}
                </li>
            ))}
        </ul>
    );
}
