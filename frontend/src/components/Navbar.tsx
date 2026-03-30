'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Scale, Menu, X, Globe } from 'lucide-react';
import { useState } from 'react';
import { useLanguage, SUPPORTED_LANGUAGES } from '@/context/LanguageContext';
import logoImg from '@/public/images/legalSaathiLogo.png';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const { language, setLanguage, t } = useLanguage();

  return (
    <>
      <nav className="fixed top-4 md:top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl bg-[#151413]/70 backdrop-blur-2xl border border-white/10 rounded-full z-50 transition-all duration-300 shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            <div className="flex items-center">
              <Link href="/" className="flex items-center space-x-3 group">
                <div className="w-10 h-10 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Image src={logoImg} alt="Legal Saathi Logo" width={40} height={40} className="object-contain rounded-full" />
                </div>
                <span className="text-xl font-medium tracking-tight text-white">{t('appName')}</span>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <Link href="#features" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
                {t('nav.features')}
              </Link>
              <Link href="#how-it-works" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
                {t('nav.howItWorks')}
              </Link>
              <Link href="/guide" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
                {t('nav.guide')}
              </Link>

              {/* Language Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowLangDropdown(!showLangDropdown)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-400 hover:text-white transition-colors rounded-full hover:bg-white/5 border border-transparent hover:border-white/10"
                >
                  <Globe className="w-4 h-4" />
                  <span>{language.nativeName}</span>
                </button>

                {showLangDropdown && (
                  <div className="absolute right-0 mt-3 w-48 bg-brand-card/95 backdrop-blur-xl rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-white/10 py-2 z-50">
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang);
                          setShowLangDropdown(false);
                        }}
                        className={`w-full px-4 py-2.5 text-left transition-colors flex items-center justify-between group ${
                          language.code === lang.code ? 'bg-primary-900/30 text-primary-400' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="font-medium text-sm">{lang.nativeName}</span>
                        {language.code !== lang.code && <span className="text-xs text-gray-600 group-hover:text-gray-400 transition-colors">({lang.name})</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/start"
                className="bg-primary-600 text-white px-7 py-2.5 rounded-full font-medium text-sm hover:bg-primary-500 transition-all shadow-[0_0_15px_rgba(197,149,91,0.2)] hover:shadow-[0_0_25px_rgba(197,149,91,0.4)]"
              >
                {t('nav.getStarted')}
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center gap-3">
              {/* Mobile Language Selector */}
              <div className="relative">
                <button
                  onClick={() => setShowLangDropdown(!showLangDropdown)}
                  className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                >
                  <Globe className="w-5 h-5" />
                </button>

                {showLangDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-brand-card/95 backdrop-blur-xl rounded-2xl shadow-xl border border-white/10 py-2 z-50">
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setLanguage(lang);
                          setShowLangDropdown(false);
                        }}
                        className={`w-full px-4 py-2 text-left transition-colors text-sm ${
                          language.code === lang.code ? 'bg-primary-900/30 text-primary-400' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="font-medium">{lang.nativeName}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-brand-card/95 backdrop-blur-2xl border border-white/10 absolute w-full left-0 top-[110%] rounded-3xl overflow-hidden shadow-2xl">
            <div className="px-4 py-6 space-y-4">
              <Link
                href="#features"
                className="block text-gray-400 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.features')}
              </Link>
              <Link
                href="#how-it-works"
                className="block text-gray-400 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.howItWorks')}
              </Link>
              <Link
                href="/guide"
                className="block text-gray-400 hover:text-white px-4 py-2 rounded-lg hover:bg-white/5 transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.guide')}
              </Link>
              <div className="pt-4 border-t border-white/5">
                <Link
                  href="/start"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full bg-primary-600 text-white px-6 py-3 rounded-xl font-medium text-center hover:bg-primary-500 transition-colors shadow-lg"
                >
                  {t('nav.getStarted')}
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>

    </>
  );
}
