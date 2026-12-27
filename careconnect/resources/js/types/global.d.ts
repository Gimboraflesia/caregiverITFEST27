import type { Language } from '@/i18n';
import type { Reference, Role } from '@/lib/types';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            language: Language;
            auth: {
                user: {
                    id: number;
                    name: string;
                    email: string;
                    phone: string;
                    area_id: string | null;
                    role: Role;
                } | null;
            };
            /** Dikirim sekali lalu diingat. Pakai lewat useReference(). */
            reference: Reference;
            /** Jenis dan parameter saja, kalimatnya disusun di tampilan. */
            notifications: {
                id: string;
                data: {
                    kind: string;
                    params: Record<string, string | number | boolean | null>;
                    booking_id: number | null;
                    urgent: boolean;
                };
                read_at: string | null;
                created_at: string;
            }[];
            /** Pesan yang belum dibuka, satu baris per percakapan. */
            chats: {
                /** Id pesan terbaru. */
                id: number;
                booking_id: number;
                sender: string;
                count: number;
                created_at: string;
            }[];
            [key: string]: unknown;
        };
    }
}
