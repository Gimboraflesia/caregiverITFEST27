import { useEffect, useRef, useState } from 'react';

/** Bernilai true sekali elemen terlihat, dan tidak kembali ke false. */
export function useInView<T extends Element>() {
    const ref = useRef<T>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) {
                    setInView(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '0px 0px -12% 0px' },
        );
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return { ref, inView };
}
