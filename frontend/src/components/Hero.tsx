'use client';

import { Upload, FileText, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import Link from 'next/link';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <>
      <section className="relative overflow-hidden bg-brand-dark text-white min-h-screen flex flex-col justify-center">
        {/* Glow Effects - Light Brown theme */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary-600/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-primary-800/20 rounded-full blur-[150px] pointer-events-none mix-blend-screen" />

        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03]">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 w-full mt-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 relative z-10">
              <div className="inline-flex items-center px-4 py-2 bg-primary-900/10 rounded-full text-sm font-medium backdrop-blur-md border border-primary-500/20">
                <span className="text-primary-300 tracking-wider uppercase text-[10px] font-bold">AI Native Platform</span>
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-medium tracking-tight leading-[1.1]">
                {t('hero.title').split(' ').map((word, i) => (
                  <span key={i}>{word} </span>
                ))}
                <div className="inline-flex flex-wrap items-center gap-3 my-2">
                  <span className="italic font-serif text-brand-light">{t('hero.titleHighlight')}</span>
                  <div className="flex -space-x-3 ml-2">
                    <div className="w-12 h-12 rounded-xl bg-brand-card border border-white/10 flex items-center justify-center transform -rotate-12 shadow-xl z-20">
                      <FileText className="w-6 h-6 text-gray-400" />
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-[#2a231c] border border-primary-500/20 flex items-center justify-center transform rotate-6 shadow-xl z-10">
                      <div className="w-6 h-6 bg-primary-500 rounded-sm opacity-80" />
                    </div>
                  </div>
                </div>
              </h1>

              <p className="text-lg md:text-xl text-gray-400 max-w-lg font-light leading-relaxed">
                {t('hero.description')}
              </p>

              <div className="flex flex-wrap gap-4 items-center">
                <Link
                  href="/start"
                  className="group relative inline-flex items-center justify-center px-8 py-4 bg-primary-600 text-white rounded-full font-medium hover:bg-primary-500 transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(197,149,91,0.2)] hover:shadow-[0_0_30px_rgba(197,149,91,0.4)]"
                >
                  <span className="w-2 h-2 bg-white rounded-full mr-3 group-hover:animate-pulse shadow-[0_0_8px_rgba(255,255,255,0.8)]"></span>
                  {t('hero.uploadDocument')}
                </Link>
                <Link
                  href="#how-it-works"
                  className="px-8 py-4 bg-white/5 border border-white/10 text-white rounded-full font-medium hover:bg-white/10 transition-all backdrop-blur-md"
                >
                  {t('hero.howItWorks')}
                </Link>
              </div>
            </div>

            {/* Illustration */}
            <div className="hidden md:block relative z-10">
              <div className="relative w-full aspect-square max-w-md mx-auto">
                {/* Floating Glass Cards */}
                <div className="absolute top-10 right-0 w-72 bg-brand-card/80 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl p-6 transform rotate-3 hover:translate-y-[-8px] transition-all duration-500">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="h-4 bg-white/10 rounded-md w-1/3"></div>
                      <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center">
                        <span className="w-2 h-2 rounded-full bg-primary-400"></span>
                      </div>
                    </div>
                    <div className="space-y-3 pt-2">
                      <div className="h-2 bg-white/5 rounded w-full"></div>
                      <div className="h-2 bg-white/5 rounded w-5/6"></div>
                      <div className="h-2 bg-white/5 rounded w-4/5"></div>
                    </div>
                  </div>
                </div>

                <div className="absolute top-1/2 left-0 w-80 bg-gradient-to-br from-brand-card/90 to-brand-dark/90 backdrop-blur-xl border border-white/10 rounded-3xl shadow-[0_20px_40px_rgba(0,0,0,0.5)] p-7 transform -rotate-6 hover:translate-y-[-8px] transition-all duration-500 z-20">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 mb-2">
                       <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
                         <div className="w-4 h-4 text-primary-400">⚡</div>
                       </div>
                       <div className="h-3 bg-white/20 rounded-full w-24"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-white/10 rounded-full w-full"></div>
                      <div className="h-2 bg-white/10 rounded-full w-4/5"></div>
                      <div className="h-2 bg-white/10 rounded-full w-3/4"></div>
                    </div>
                  </div>
                </div>
                
                {/* Decorative floating elements */}
                <div className="absolute top-1/2 right-[-20px] text-white/20 animate-pulse">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
                  </svg>
                </div>
                <div className="absolute bottom-1/4 left-[-30px] text-white/10 animate-pulse" style={{ animationDelay: '1s' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-white/5 relative z-10">
            <div className="text-center group">
              <div className="flex items-center justify-center gap-2 mb-2 text-gray-400 group-hover:text-primary-400 transition-colors">
                 <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                 <span className="text-sm uppercase tracking-widest">{t('features.multilingual.title')}</span>
              </div>
              <div className="text-2xl font-light text-white">3+ Languages</div>
            </div>
            <div className="text-center group">
              <div className="flex items-center justify-center gap-2 mb-2 text-gray-400 group-hover:text-primary-400 transition-colors">
                 <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                 <span className="text-sm uppercase tracking-widest">Analysis</span>
              </div>
              <div className="text-2xl font-light text-white">Instant</div>
            </div>
            <div className="text-center group">
              <div className="flex items-center justify-center gap-2 mb-2 text-gray-400 group-hover:text-primary-400 transition-colors">
                 <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                 <span className="text-sm uppercase tracking-widest">{t('features.secure.title')}</span>
              </div>
              <div className="text-2xl font-light text-white">100% SECURE</div>
            </div>
            <div className="text-center group">
              <div className="flex items-center justify-center gap-2 mb-2 text-gray-400 group-hover:text-primary-400 transition-colors">
                 <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                 <span className="text-sm uppercase tracking-widest">Access</span>
              </div>
              <div className="text-2xl font-light text-white">Free To Use</div>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
