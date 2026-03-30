'use client';

import { ScanText, Brain, Languages, Volume2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Features() {
  const { t } = useLanguage();

  const features = [
    {
      id: '01',
      icon: ScanText,
      titleKey: 'Smart OCR',
      descKey: 'Upload a photo of any document. Our AI reads and extracts text from handwritten or printed documents.',
    },
    {
      id: '02',
      icon: Brain,
      titleKey: 'AI Analysis',
      descKey: 'Get a complete breakdown: summary, risks, consequences, and honest advice in simple language.',
    },
    {
      id: '03',
      icon: Languages,
      titleKey: 'features.multilingual.title',
      descKey: 'features.multilingual.description',
    },
    {
      id: '04',
      icon: Volume2,
      titleKey: 'features.voice.title',
      descKey: 'features.voice.description',
    },
  ];

  return (
    <section id="features" className="py-24 bg-brand-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto mb-20">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-medium text-gray-900 mb-6 tracking-tight">
             <span className="text-primary-600 font-serif italic">{features.length} features</span> — one platform
          </h2>
          <p className="text-xl text-gray-500 font-light">
            Powerful AI features designed for simplicity. No legal background required.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-0 border-t border-l border-gray-200/60 rounded-3xl overflow-hidden shadow-sm">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative bg-[#FDFBF7] p-10 border-b border-r border-gray-200/60 transition-all duration-500 min-h-[320px] flex flex-col justify-between overflow-hidden cursor-default"
            >
              {/* Hover gradient background - Light Brown matching inspiration */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary-400 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out z-0" />
              <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0" /> {/* Slight dark overlay on hover */}

              <div className="relative z-10">
                <div className="text-xs font-mono text-gray-400 mb-12 tracking-widest group-hover:text-white/80 transition-colors">
                  {`{ ${feature.id} }`}
                </div>
                
                <div className="w-12 h-12 flex items-center justify-center mb-8 bg-white/50 rounded-xl group-hover:bg-white/20 transition-colors backdrop-blur-sm border border-transparent shadow-sm">
                  <feature.icon className="w-6 h-6 text-primary-600 group-hover:text-white transition-colors" />
                </div>
              </div>

              <div className="relative z-10 transition-transform duration-500 transform group-hover:translate-y-[-8px]">
                <h3 className="text-xl font-semibold text-gray-900 mb-3 group-hover:text-white transition-colors">
                  {t(feature.titleKey) !== feature.titleKey ? t(feature.titleKey) : feature.titleKey}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed group-hover:text-white/90 transition-colors line-clamp-3">
                  {t(feature.descKey) !== feature.descKey ? t(feature.descKey) : feature.descKey}
                </p>
              </div>
              
              {/* Optional animated arrow on hover to match inspiration */}
              <div className="absolute bottom-8 left-10 w-10 h-10 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 delay-100 z-10 shadow-lg">
                <svg className="w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
