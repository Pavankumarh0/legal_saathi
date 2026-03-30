'use client';

import { Scale, Mail, Phone, MapPin } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/context/LanguageContext';
import logoImg from '@/public/images/legalSaathiLogo.png';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer id="about" className="bg-[#0a0a09] border-t border-white/5 text-gray-400 relative overflow-hidden">
      {/* Subtle glow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary-900/10 rounded-full blur-[120px] pointer-events-none translate-y-1/2" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <div className="grid md:grid-cols-4 gap-12 lg:gap-16">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center space-x-3 mb-6 group">
              <div className="w-12 h-12 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Image src={logoImg} alt="Legal Saathi Logo" width={48} height={48} className="object-contain rounded-full" />
              </div>
              <span className="text-2xl font-medium tracking-tight text-white">{t('appName')}</span>
            </Link>
            <p className="text-gray-400 mb-8 max-w-md font-light leading-relaxed">
              Empowering rural India with AI-powered legal document understanding.
              Breaking language barriers and making legal knowledge accessible to everyone.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 hover:text-white transition-all transform hover:-translate-y-1">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                </svg>
              </a>
              <a href="#" className="w-12 h-12 bg-white/5 border border-white/10 rounded-full flex items-center justify-center hover:bg-white/10 hover:text-white transition-all transform hover:-translate-y-1">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-medium mb-6 tracking-wide">Quick Links</h4>
            <ul className="space-y-4">
              <li>
                <Link href="#features" className="hover:text-primary-400 transition-colors font-light flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500/50 mr-2 opacity-0 -ml-3 transition-all duration-300"></span>
                  {t('nav.features')}
                </Link>
              </li>
              <li>
                <Link href="#how-it-works" className="hover:text-primary-400 transition-colors font-light flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500/50 mr-2 opacity-0 -ml-3 transition-all duration-300"></span>
                  {t('nav.howItWorks')}
                </Link>
              </li>
              <li>
                <Link href="/chat" className="hover:text-primary-400 transition-colors font-light flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-500/50 mr-2 opacity-0 -ml-3 transition-all duration-300"></span>
                  {t('nav.getStarted')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-medium mb-6 tracking-wide">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-center space-x-3 group">
                <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-primary-900/30 group-hover:border-primary-500/30 transition-colors">
                  <Mail className="w-4 h-4 text-primary-400" />
                </div>
                <span className="font-light">support@legalsaathi.in</span>
              </li>
              <li className="flex items-center space-x-3 group">
                <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-primary-900/30 group-hover:border-primary-500/30 transition-colors">
                  <Phone className="w-4 h-4 text-primary-400" />
                </div>
                <span className="font-light">+91 1800-XXX-XXXX</span>
              </li>
              <li className="flex items-center space-x-3 group">
                <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-primary-900/30 group-hover:border-primary-500/30 transition-colors">
                   <MapPin className="w-4 h-4 text-primary-400" />
                </div>
                <span className="font-light">Karnataka, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-16 pt-8 text-center text-gray-500 text-sm font-light flex flex-col md:flex-row justify-between items-center">
          <p>&copy; 2024 {t('appName')}. {t('footer.rights')}.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-primary-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
