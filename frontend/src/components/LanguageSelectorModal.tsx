'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useLanguage, SUPPORTED_LANGUAGES, Language } from '@/context/LanguageContext';
import { Globe } from 'lucide-react';

export default function LanguageSelectorModal() {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // User requested: ask native language everytime we load in the landing page
    if (pathname === '/') {
      setIsOpen(true);
    } else {
      // For other pages, only ask if no language is selected yet
      const hasSelectedLanguage = localStorage.getItem('preferredLanguage');
      if (!hasSelectedLanguage) {
        setIsOpen(true);
      }
    }
  }, [pathname]);

  const handleSelectLanguage = (lang: Language) => {
    setLanguage(lang);
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-[#111116] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 to-transparent pointer-events-none" />
        <div className="p-8 relative z-10">
          <div className="flex justify-center mb-6">
            <div className="bg-blue-500/20 p-4 rounded-full border border-blue-500/30">
              <Globe className="w-10 h-10 text-blue-400" />
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-center text-white mb-2">Welcome to Legal Saathi</h2>
          <p className="text-gray-400 text-center mb-8">Please select your preferred language to continue</p>
          
          <div className="space-y-3">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleSelectLanguage(lang)}
                className="w-full relative group overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <div className="bg-white/5 border border-white/10 p-4 rounded-xl flex items-center justify-between hover:border-blue-500/50 transition-all duration-300">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{lang.code === 'hi' ? '🇮🇳' : lang.code === 'kn' ? '🇮🇳' : '🇬🇧'}</span>
                    <div className="text-left">
                      <div className="text-lg font-medium text-white">{lang.nativeName}</div>
                      <div className="text-sm text-gray-400">{lang.name}</div>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
