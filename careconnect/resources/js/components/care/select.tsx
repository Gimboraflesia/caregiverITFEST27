import { Check, ChevronDown } from 'lucide-react';
import {
    useEffect,
    useId,
    useRef,
    useState,
    type ComponentProps,
    type CSSProperties,
    type KeyboardEvent,
} from 'react';
import { cn } from '@/lib/utils';

export type Option = { value: string; label: string };

/** Ruang minimal di bawah tombol. Kalau kurang, daftar dibuka ke atas. */
const ROOM = 288;
const GAP = 8;

/** Tempat daftar di layar lebar. Di HP daftar menjadi lembar bawah, jadi nilai ini tidak dipakai. */
function place(button: HTMLElement): CSSProperties {
    const { top, bottom, left, width } = button.getBoundingClientRect();
    const below = window.innerHeight - bottom - GAP * 2;
    const above = top - GAP * 2;
    const up = below < ROOM && above > below;
    return {
        '--left': `${left}px`,
        '--width': `${width}px`,
        '--top': up ? 'auto' : `${bottom + GAP}px`,
        '--bottom': up ? `${window.innerHeight - top + GAP}px` : 'auto',
        '--room': `${Math.min(up ? above : below, 352)}px`,
    } as CSSProperties;
}

/**
 * Pengganti `<select>` yang tampilannya ikut desain. Fokus tetap di tombolnya, jadi panah, Home, End,
 * Enter, Esc, dan mengetik huruf awal berfungsi seperti dropdown biasa.
 */
export function Select({
    options,
    value,
    onChange,
    label,
    placeholder,
    name,
    id,
    className,
    ...props
}: Omit<ComponentProps<'button'>, 'value' | 'onChange' | 'children'> & {
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    label: string;
    placeholder?: string;
}) {
    const list = useId();
    const button = useRef<HTMLButtonElement>(null);
    const popup = useRef<HTMLDivElement>(null);
    const typed = useRef({ text: '', at: 0 });
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(0);
    const [position, setPosition] = useState<CSSProperties>();
    const selected = options.findIndex((option) => option.value === value);

    useEffect(() => {
        if (!open) return;
        document
            .getElementById(`${list}-${active}`)
            ?.scrollIntoView({ block: 'nearest' });
    }, [open, active, list]);

    useEffect(() => {
        if (!open) return;
        // Ikuti tombolnya saat halaman bergeser, dan tutup kalau tombolnya sudah keluar layar.
        const follow = (event: Event) => {
            if (popup.current?.contains(event.target as Node)) return;
            const { top, bottom } = button.current!.getBoundingClientRect();
            if (bottom < 0 || top > window.innerHeight)
                popup.current?.hidePopover();
            else setPosition(place(button.current!));
        };
        window.addEventListener('scroll', follow, true);
        window.addEventListener('resize', follow);
        return () => {
            window.removeEventListener('scroll', follow, true);
            window.removeEventListener('resize', follow);
        };
    }, [open]);

    const pick = (index: number) => {
        const option = options[index];
        popup.current?.hidePopover();
        if (option && option.value !== value) onChange(option.value);
    };

    const search = (key: string) => {
        const now = Date.now();
        const text = (
            now - typed.current.at < 600 ? typed.current.text + key : key
        ).toLowerCase();
        typed.current = { text, at: now };
        const from = text.length === 1 ? active + 1 : active;
        const order = options.map((_, i) => (from + i) % options.length);
        const found = order.find((i) =>
            options[i]!.label.toLowerCase().startsWith(text),
        );
        if (found !== undefined) setActive(found);
    };

    const onKeyDown = (event: KeyboardEvent) => {
        const { key } = event;
        if (event.ctrlKey || event.metaKey || (event.altKey && open)) return;
        const letter = key.length === 1 && key !== ' ';
        if (!open) {
            if (
                ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key) ||
                letter
            ) {
                event.preventDefault();
                popup.current?.showPopover();
                if (letter) search(key);
            }
            return;
        }
        const last = options.length - 1;
        const move: Record<string, number> = {
            ArrowDown: Math.min(active + 1, last),
            ArrowUp: Math.max(active - 1, 0),
            PageDown: Math.min(active + 8, last),
            PageUp: Math.max(active - 8, 0),
            Home: 0,
            End: last,
        };
        if (key in move) setActive(move[key]!);
        else if (key === 'Enter' || key === ' ') pick(active);
        else if (key === 'Escape') popup.current?.hidePopover();
        else if (key === 'Tab') {
            pick(active);
            return;
        } else if (letter) search(key);
        else return;
        event.preventDefault();
    };

    return (
        <>
            <button
                type="button"
                role="combobox"
                ref={button}
                id={id}
                popoverTarget={list}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={list}
                aria-activedescendant={open ? `${list}-${active}` : undefined}
                onKeyDown={onKeyDown}
                className={cn(
                    'flex h-11 w-full min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-input bg-background pr-1.5 pl-3 text-left text-base transition-[border-color,box-shadow] outline-none hover:border-primary/60 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 aria-expanded:border-ring aria-expanded:ring-[3px] aria-expanded:ring-ring/25 aria-invalid:border-destructive md:text-sm',
                    className,
                )}
                {...props}
            >
                <span
                    className={cn(
                        'min-w-0 flex-1 truncate',
                        value === '' && 'text-muted-foreground',
                    )}
                >
                    {options[selected]?.label ?? placeholder}
                </span>
                <span
                    className={cn(
                        'grid size-7 shrink-0 place-items-center rounded-lg transition-[background-color,color] duration-200',
                        open
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-primary',
                    )}
                >
                    <ChevronDown
                        aria-hidden
                        className={cn(
                            'size-4 transition-transform duration-300 ease-spring',
                            open && 'rotate-180',
                        )}
                    />
                </span>
            </button>
            {name && <input type="hidden" name={name} value={value} />}
            <div
                ref={popup}
                id={list}
                popover="auto"
                style={position}
                onBeforeToggle={(event) => {
                    // Bukan onToggle: itu terlambat kalau tombol ditekan cepat berurutan.
                    setOpen(event.newState === 'open');
                    if (event.newState !== 'open') return;
                    setPosition(place(button.current!));
                    setActive(Math.max(selected, 0));
                }}
                // Fokus tidak pindah dari tombol saat daftar disentuh.
                onMouseDown={(event) => event.preventDefault()}
                className="select-popup"
            >
                <p
                    aria-hidden
                    className="px-3 pt-2 pb-3 text-lg font-extrabold sm:hidden"
                >
                    {label}
                </p>
                <div
                    role="listbox"
                    aria-label={label}
                    className="grid min-h-0 content-start gap-0.5 overflow-y-auto overscroll-contain"
                >
                    {options.map((option, i) => (
                        <div
                            key={option.value}
                            id={`${list}-${i}`}
                            role="option"
                            aria-selected={i === selected}
                            onPointerMove={() => i !== active && setActive(i)}
                            onClick={() => pick(i)}
                            className={cn(
                                'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-base select-none sm:min-h-10 sm:text-sm',
                                i === active && 'bg-secondary',
                                i === selected && 'font-bold text-primary',
                            )}
                        >
                            <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                                {option.label}
                            </span>
                            {i === selected && (
                                <span className="grid size-6 shrink-0 animate-pop place-items-center rounded-full bg-brand text-primary-foreground">
                                    <Check
                                        className="size-3.5"
                                        strokeWidth={3}
                                        aria-hidden
                                    />
                                </span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
