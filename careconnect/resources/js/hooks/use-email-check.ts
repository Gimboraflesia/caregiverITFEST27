import { useHttp } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { email as checkEmail } from '@/routes/register';

/** Menanyakan ke server apakah email sudah terdaftar. Hasilnya diingat per alamat. */
export function useEmailCheck(email: string, ready: boolean) {
    const http = useHttp<{ email: string }>({ email: '' });
    const [results, setResults] = useState<Record<string, string>>({});

    /** Pesan salah untuk email ini, atau undefined kalau bisa dipakai. */
    const verify = async (): Promise<string | undefined> => {
        if (email in results) return results[email] || undefined;
        let message = '';
        http.transform(() => ({ email }));
        try {
            await http.submit(checkEmail(), {
                onError: (errors) => {
                    message = String(errors.email ?? '');
                },
            });
        } catch {
            // Server tidak bisa ditanya sekarang. Form tetap diperiksa lagi saat dikirim.
            if (!message) return undefined;
        }
        setResults((known) => ({ ...known, [email]: message }));

        return message || undefined;
    };

    useEffect(() => {
        if (!ready || email in results) return;
        const timer = setTimeout(() => void verify(), 500);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [email, ready]);

    return { message: results[email] || undefined, verify };
}
