import { Globe } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';

export function LanguageSwitch() {
    const { t, language, switchLanguage } = useI18n();

    // Laravel mengisi <html lang> saat halaman pertama dimuat; ini menjaganya setelah bahasa diganti.
    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    return (
        <Button
            variant="ghost"
            lang={language === 'id' ? 'en' : 'id'}
            onClick={switchLanguage}
        >
            <Globe aria-hidden />
            <span className="sr-only sm:not-sr-only">
                {t('language.switch')}
            </span>
            <span className="uppercase sm:hidden" aria-hidden>
                {language === 'id' ? 'en' : 'id'}
            </span>
        </Button>
    );
}
