
import React, { useState, useEffect } from 'react';
import { Menu, X, Mic, Info, Sparkles, Settings as SettingsIcon, FileText } from 'lucide-react';
import LiveDemo from './components/LiveDemo';
import Settings from './components/Settings';
import Logs from './components/Logs';
import { motion, AnimatePresence } from 'motion/react';
import { LanguageProvider, useLanguage } from './lib/i18n';

function AppContent() {
  const [activeTab, setActiveTab] = useState<'live' | 'info' | 'settings' | 'logs'>('live');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { t } = useLanguage();

  // Initialize theme on app load
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'system';
    const isDark = savedTheme === 'dark' || (savedTheme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  const handleNav = (tab: 'live' | 'info' | 'settings' | 'logs') => {
    setActiveTab(tab);
    closeMenu();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans text-gray-900 dark:text-gray-100 overflow-hidden transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20 transition-colors duration-300">
        <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-between">
            <button onClick={toggleMenu} className="p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <Menu className="w-6 h-6" />
            </button>
            
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">{t.app.name}</h1>
            </div>
            
            <div className="w-10" /> {/* Spacer for centering */}
        </div>
      </header>

      {/* Drawer / Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={closeMenu}
              className="fixed inset-0 bg-black z-30"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-64 bg-white dark:bg-gray-800 z-40 shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                <h2 className="text-xl font-bold text-gray-800 dark:text-white">{t.app.menu}</h2>
                <button onClick={closeMenu} className="p-1 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="p-4 space-y-2">
                <MenuButton 
                  active={activeTab === 'live'} 
                  onClick={() => handleNav('live')} 
                  icon={<Mic className="w-5 h-5" />} 
                  label={t.app.liveAudio} 
                />
                <MenuButton 
                  active={activeTab === 'logs'} 
                  onClick={() => handleNav('logs')} 
                  icon={<FileText className="w-5 h-5" />} 
                  label={t.app.logs} 
                />
                <MenuButton 
                  active={activeTab === 'settings'} 
                  onClick={() => handleNav('settings')} 
                  icon={<SettingsIcon className="w-5 h-5" />} 
                  label={t.app.settings} 
                />
                <MenuButton 
                  active={activeTab === 'info'} 
                  onClick={() => handleNav('info')} 
                  icon={<Info className="w-5 h-5" />} 
                  label={t.app.guide} 
                />
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-4 py-6 h-[calc(100vh-4rem)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {activeTab === 'live' && <LiveDemo />}
            {activeTab === 'logs' && <Logs />}
            {activeTab === 'settings' && <Settings />}
            {activeTab === 'info' && <InfoSection />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}

function MenuButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center space-x-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all ${
        active 
          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' 
          : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function InfoSection() {
  const { t } = useLanguage();
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 max-w-3xl mx-auto prose prose-blue dark:prose-invert">
      <h2>{t.guide.title}</h2>
      <p>{t.guide.description}</p>
      
      <div className="grid gap-6 mt-8">
        <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-6 bg-gray-50 dark:bg-gray-800/50">
          <div className="flex items-center space-x-3 mb-3">
            <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg text-blue-600 dark:text-blue-400">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold m-0 text-gray-900 dark:text-white">{t.guide.liveAudioTitle}</h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
            <strong>{t.guide.modelLabel}</strong> <code className="bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded">gemini-2.5-flash-native-audio-preview-09-2025</code>
          </p>
          <p className="text-gray-600 dark:text-gray-300 text-sm">
            {t.guide.liveAudioDesc}
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
