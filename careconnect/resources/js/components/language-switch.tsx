import { Globe } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
    const { t, language, switchLanguage } = useI18n();

    // Laravel mengisi <html lang> saat halaman pertama dimuat; ini menjaganya setelah bahasa diganti.
    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    return (
        <Button
            variant="ghost"
            className="rounded-full max-sm:px-3"
            lang={language === 'id' ? 'en' : 'id'}
            onClick={switchLanguage}
        >
            <Globe aria-hidden />
            <span className={cn('sr-only', !compact && 'sm:not-sr-only')}>
                {t('language.switch')}
            </span>
            <span
                className={cn('uppercase', !compact && 'sm:hidden')}
                aria-hidden
            >
                {language === 'id' ? 'en' : 'id'}
            </span>
        </Button>
    );
}
