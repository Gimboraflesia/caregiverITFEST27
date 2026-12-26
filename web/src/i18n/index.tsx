import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { en } from './en.ts';
import { id } from './id.ts';

export type Language = 'id' | 'en';
export type TextKey = keyof typeof en;
const DICTIONARY: Record<Language, Record<TextKey, string>> = { id, en };
const STORAGE_KEY = 'cc-language'; // sama dengan versi lama, jadi pilihan pengguna terbawa

interface I18n { language: Language; setLanguage: (l: Language) => void; t: (key: TextKey) => string }
const I18nContext = createContext<I18n | null>(null);

function initialLanguage(): Language {
  try { return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'id'; } catch { return 'id'; }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(initialLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem(STORAGE_KEY, language); } catch { /* penyimpanan diblokir: pilihan berlaku sampai tab ditutup */ }
  }, [language]);
  return <I18nContext value={{ language, setLanguage, t: (key) => DICTIONARY[language][key] }}>{children}</I18nContext>;
}

export function useI18n() {
  const value = use(I18nContext);
  if (!value) throw new Error('useI18n harus dipakai di dalam I18nProvider');
  return value;
}
