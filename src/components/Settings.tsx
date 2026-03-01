
import React, { useEffect, useState } from 'react';
import { Moon, Sun, Monitor, Globe } from 'lucide-react';
import { useLanguage, Language } from '../lib/i18n';

type Theme = 'light' | 'dark' | 'system';

export default function Settings() {
  const { language, setLanguage, t } = useLanguage();
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('theme') as Theme) || 'system';
    }
    return 'system';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    applyTheme(theme);
  }, [theme]);

  const applyTheme = (t: Theme) => {
    const root = window.document.documentElement;
    const isDark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  };

  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">{t.settings.title}</h2>
      
      {/* Theme Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-medium text-gray-900 dark:text-white">{t.settings.appearance}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t.settings.appearanceDesc}</p>
        </div>
        
        <div className="p-2">
          <Option 
            active={theme === 'light'} 
            onClick={() => setTheme('light')}
            icon={<Sun className="w-5 h-5" />}
            label={t.settings.light}
          />
          <Option 
            active={theme === 'dark'} 
            onClick={() => setTheme('dark')}
            icon={<Moon className="w-5 h-5" />}
            label={t.settings.dark}
          />
          <Option 
            active={theme === 'system'} 
            onClick={() => setTheme('system')}
            icon={<Monitor className="w-5 h-5" />}
            label={t.settings.system}
          />
        </div>
      </div>

      {/* Language Settings */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-medium text-gray-900 dark:text-white">{t.settings.language}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{t.settings.languageDesc}</p>
        </div>
        
        <div className="p-2">
           <Option 
            active={language === 'system'} 
            onClick={() => setLanguage('system')}
            icon={<Monitor className="w-5 h-5" />}
            label={t.settings.system}
          />
          <Option 
            active={language === 'en'} 
            onClick={() => setLanguage('en')}
            icon={<Globe className="w-5 h-5" />}
            label="English"
          />
          <Option 
            active={language === 'es'} 
            onClick={() => setLanguage('es')}
            icon={<Globe className="w-5 h-5" />}
            label="Español"
          />
          <Option 
            active={language === 'fr'} 
            onClick={() => setLanguage('fr')}
            icon={<Globe className="w-5 h-5" />}
            label="Français"
          />
          <Option 
            active={language === 'de'} 
            onClick={() => setLanguage('de')}
            icon={<Globe className="w-5 h-5" />}
            label="Deutsch"
          />
          <Option 
            active={language === 'zh'} 
            onClick={() => setLanguage('zh')}
            icon={<Globe className="w-5 h-5" />}
            label="中文"
          />
          <Option 
            active={language === 'ja'} 
            onClick={() => setLanguage('ja')}
            icon={<Globe className="w-5 h-5" />}
            label="日本語"
          />
        </div>
      </div>
    </div>
  );
}

function Option({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
        active 
          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' 
          : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
      {active && (
        <div className="ml-auto w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400" />
      )}
    </button>
  );
}
