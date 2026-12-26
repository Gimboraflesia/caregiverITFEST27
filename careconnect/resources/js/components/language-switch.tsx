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
            size="sm"
            lang={language === 'id' ? 'en' : 'id'}
            onClick={switchLanguage}
        >
            {t('language.switch')}
        </Button>
    );
}
