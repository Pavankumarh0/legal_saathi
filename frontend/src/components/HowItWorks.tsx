'use client';

import { Upload, Cpu, CheckCircle, Globe, Mic } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import GetStartedModal from './GetStartedModal';

export default function HowItWorks() {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const steps = [
    {
      number: '01',
      icon: Globe,
      titleKey: 'howItWorks.step1.title',
      descKey: 'howItWorks.step1.description',
    },
    {
      number: '02',
      icon: Upload,
      titleKey: 'howItWorks.step2.title',
      descKey: 'howItWorks.step2.description',
    },
    {
      number: '03',
      icon: Cpu,
      titleKey: 'howItWorks.step3.title',
      descKey: 'howItWorks.step3.description',
    },
    {
      number: '04',
      icon: Mic,
      titleKey: 'howItWorks.step4.title',
      descKey: 'howItWorks.step4.description',
    },
  ];

  return (
    <>
      <section id="how-it-works" className="py-32 bg-brand-light relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary-500/5 rounded-full blur-[120px] pointer-events-none translate-x-1/3 -translate-y-1/3" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-medium text-gray-900 mb-6 tracking-tight">
              {t('howItWorks.title')}
            </h2>
            <p className="text-xl text-gray-500 font-light">
              Four simple steps to understand any legal document
            </p>
          </div>

          <div className="relative">
            {/* Connection Line */}
            <div className="hidden lg:block absolute top-[88px] left-[12%] right-[12%] h-px bg-gradient-to-r from-transparent via-primary-200 to-transparent"></div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 relative">
              {steps.map((step, index) => (
                <div key={index} className="relative group">
                  <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:shadow-2xl hover:shadow-primary-900/5 hover:border-primary-100 transition-all duration-500 h-full transform group-hover:-translate-y-2">
                    {/* Step Number */}
                    <div className="absolute -top-5 left-8 bg-[#4d3a2a] text-white text-sm font-medium tracking-wider px-5 py-1.5 rounded-full shadow-[0_8px_16px_rgba(77,58,42,0.2)] border border-[#5c4532]">
                      STEP {step.number}
                    </div>

                    {/* Icon */}
                    <div className="w-16 h-16 bg-gradient-to-br from-primary-50 to-primary-100 rounded-2xl flex items-center justify-center mb-8 mt-4 ring-4 ring-white shadow-inner group-hover:scale-110 transition-transform duration-500">
                      <step.icon className="w-8 h-8 text-primary-600" />
                    </div>

                    <h3 className="text-xl font-semibold text-gray-900 mb-3">{t(step.titleKey)}</h3>
                    <p className="text-gray-500 font-light leading-relaxed">{t(step.descKey)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-24 text-center">
            <button
              onClick={() => setIsModalOpen(true)}
              className="group relative inline-flex items-center justify-center px-10 py-5 bg-[#3a2818] border border-[#5c4026] text-white rounded-full font-medium hover:bg-[#4a3420] transition-all transform shadow-[0_0_20px_rgba(197,149,91,0.15)] hover:shadow-[0_0_30px_rgba(197,149,91,0.25)]"
            >
              <span className="w-2 h-2 bg-primary-400 rounded-full mr-3 group-hover:animate-pulse shadow-[0_0_8px_rgba(212,175,132,0.8)]"></span>
              {t('nav.getStarted')} - Free
            </button>
          </div>
        </div>
      </section>

      {/* Get Started Modal */}
      <GetStartedModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
