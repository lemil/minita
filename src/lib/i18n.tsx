
import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { en } from '../locales/en';
import { es } from '../locales/es';
import { fr } from '../locales/fr';
import { de } from '../locales/de';
import { zh } from '../locales/zh';
import { ja } from '../locales/ja';

export type Language = 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ja' | 'system';

const translations = {
  en,
  es,
  fr,
  de,
  zh,
  ja,
};

type Translations = typeof en;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('language') as Language) || 'system';
    }
    return 'system';
  });

  const [t, setT] = useState<Translations>(en);

  useEffect(() => {
    localStorage.setItem('language', language);
    
    let langCode = language;
    if (language === 'system') {
      const systemLang = navigator.language.split('-')[0];
      if (systemLang in translations) {
        langCode = systemLang as Language;
      } else {
        langCode = 'en';
      }
    }

    setT(translations[langCode as keyof typeof translations] || en);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
