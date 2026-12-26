import { cn } from '@/lib/utils';

export function SectionTitle({
    label,
    title,
    text,
    centered = false,
}: {
    label: string;
    title: string;
    text?: string;
    centered?: boolean;
}) {
    return (
        <div className={cn(centered && 'mx-auto max-w-2xl text-center')}>
            <p className="font-extrabold text-primary">{label}</p>
            <h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight md:text-4xl">
                {title}
            </h2>
            {text && (
                <p className="mt-4 text-lg text-pretty text-muted-foreground">
                    {text}
                </p>
            )}
        </div>
    );
}
