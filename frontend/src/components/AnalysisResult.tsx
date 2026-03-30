'use client';

import { Volume2, VolumeX, Loader2, Square, Languages } from 'lucide-react';
import { useState, useEffect, useRef, useCallback } from 'react';
import { textToSpeech } from '@/lib/api';

interface AnalysisResultProps {
  analysis: string;
  language: 'en' | 'hi' | 'kn';
  onLanguageChange: (lang: 'en' | 'hi' | 'kn') => void;
  isTranslating: boolean;
  autoSpeakOnChange?: boolean;
}

const languages = [
  { code: 'en' as const, label: 'English', nativeLabel: 'English' },
  { code: 'hi' as const, label: 'Hindi', nativeLabel: 'हिंदी' },
  { code: 'kn' as const, label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
];

export default function AnalysisResult({
  analysis,
  language,
  onLanguageChange,
  isTranslating,
  autoSpeakOnChange = true,
}: AnalysisResultProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [pendingAutoSpeak, setPendingAutoSpeak] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const prevTranslatingRef = useRef(isTranslating);
  const prevLanguageRef = useRef(language);

  // Stop audio when component unmounts
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  // Track when translation completes and auto-speak
  useEffect(() => {
    // Check if translation just finished (was translating, now not)
    if (prevTranslatingRef.current && !isTranslating && pendingAutoSpeak) {
      // Translation completed via network, auto-speak the translated text
      setPendingAutoSpeak(false);
      if (autoSpeakOnChange && analysis) {
        speakWithSarvam();
      }
    }

    prevTranslatingRef.current = isTranslating;
  }, [isTranslating, analysis, autoSpeakOnChange, pendingAutoSpeak]);

  // Handle cached translation auto-speak
  useEffect(() => {
    // If pendingAutoSpeak is true but we are NOT translating and the language has updated,
    // it probably means it was an instant cache hit
    if (pendingAutoSpeak && !isTranslating && language !== prevLanguageRef.current) {
      setPendingAutoSpeak(false);
      if (autoSpeakOnChange && analysis) {
        // Small delay to ensure the DOM sees the new text string before TTS fires
        setTimeout(() => {
           speakWithSarvamDirect(analysis, language);
        }, 300);
      }
    }
    prevLanguageRef.current = language;
  }, [language, pendingAutoSpeak, isTranslating, analysis, autoSpeakOnChange]);

  // Handle language change
  const handleLanguageSelect = useCallback((lang: 'en' | 'hi' | 'kn') => {
    if (lang === language) return;

    // Stop current audio
    stopAudio();

    // Set pending auto-speak for when translation completes
    if (autoSpeakOnChange) {
      setPendingAutoSpeak(true);
    }

    // Trigger language change (which will start translation in parent)
    onLanguageChange(lang);

    // If already translated (isTranslating won't turn true), or if it's English, speak immediately
    if (autoSpeakOnChange) {
      // Small delay to ensure state and DOM is updated
      setTimeout(() => {
        // Here we can't reliably know if a fetch happens unless we rely on isTranslating.
        // We will let the translation completion or this timeout handle it.
      }, 100);
    }
  }, [language, autoSpeakOnChange, onLanguageChange]);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setIsLoadingAudio(false);
  }, []);

  // Direct speak function with text and language params
  const speakWithSarvamDirect = async (text: string, lang: string) => {
    if (!text) return;

    setIsLoadingAudio(true);
    
    // Clean text: remove emojis and markdown symbols like asterisks to prevent reading out punctuation
    const cleanedText = text
      .replace(/[*#_~`\[\]():\-]/g, ' ')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F600}-\u{1F64F}]/gu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    try {
      const response = await textToSpeech(cleanedText, lang);

      const audio = new Audio(`data:audio/wav;base64,${response.audio}`);
      audioRef.current = audio;

      audio.onplay = () => {
        setIsSpeaking(true);
        setIsLoadingAudio(false);
      };

      audio.onended = () => {
        setIsSpeaking(false);
      };

      audio.onerror = () => {
        setIsSpeaking(false);
        setIsLoadingAudio(false);
        console.error('Audio playback error with Sarvam');
      };

      await audio.play();
    } catch (error) {
      console.error('Sarvam TTS error:', error);
      setIsLoadingAudio(false);
    }
  };

  // Use Sarvam AI for Indian voice TTS
  const speakWithSarvam = async () => {
    if (isSpeaking) {
      stopAudio();
      return;
    }

    await speakWithSarvamDirect(analysis, language);
  };

  const parseAnalysis = (text: string) => {
    const sections = [
      { emoji: '📋', title: 'SUMMARY', key: 'summary' },
      { emoji: '⚠️', title: 'TOP 3 RISKS', key: 'risks' },
      { emoji: '💥', title: 'REAL-LIFE CONSEQUENCES', key: 'consequences' },
      { emoji: '✅', title: 'IF YOU ACCEPT', key: 'accept' },
      { emoji: '❌', title: 'IF YOU REJECT', key: 'reject' },
      { emoji: '💡', title: 'SIMPLE ADVICE', key: 'advice' },
    ];

    const result: Record<string, string> = {};
    let currentSection = '';
    let currentContent: string[] = [];

    const lines = text.split('\n');
    for (const line of lines) {
      const matchedSection = sections.find(
        (s) => line.includes(s.emoji) || line.toUpperCase().includes(s.title)
      );

      if (matchedSection) {
        if (currentSection && currentContent.length > 0) {
          result[currentSection] = currentContent.join('\n').trim();
        }
        currentSection = matchedSection.key;
        currentContent = [];
      } else if (currentSection) {
        currentContent.push(line);
      }
    }

    if (currentSection && currentContent.length > 0) {
      result[currentSection] = currentContent.join('\n').trim();
    }

    if (Object.keys(result).length === 0 && text) {
      result['summary'] = text;
      sections.push({ emoji: '📝', title: 'ANALYSIS', key: 'summary' });
    }

    return { sections: sections.filter(s => result[s.key]), result };
  };

  const { sections, result } = parseAnalysis(analysis);

  const getSectionStyle = (key: string) => {
    const styles: Record<string, string> = {
      summary: 'bg-primary-900/10 border-primary-500/20',
      risks: 'bg-orange-900/10 border-orange-500/20',
      consequences: 'bg-red-900/10 border-red-500/20',
      accept: 'bg-emerald-900/10 border-emerald-500/20',
      reject: 'bg-gray-900/30 border-gray-500/20',
      advice: 'bg-primary-900/20 border-primary-400/30',
    };
    return styles[key] || 'bg-white/5 border-white/10';
  };

  const currentLang = languages.find(l => l.code === language);

  return (
    <div className="w-full">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        {/* Language Switcher */}
        <div className="flex bg-black/40 rounded-xl p-1.5 border border-white/5 backdrop-blur-md">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageSelect(lang.code)}
              disabled={isTranslating || isLoadingAudio}
              className={`px-5 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center gap-2 ${
                language === lang.code
                  ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
              } ${(isTranslating || isLoadingAudio) ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {lang.nativeLabel}
              {language === lang.code && isSpeaking && (
                <Volume2 className="w-3.5 h-3.5 animate-pulse" />
              )}
            </button>
          ))}
        </div>

        {/* Voice Button - Sarvam AI */}
        <button
          onClick={speakWithSarvam}
          disabled={isLoadingAudio || isTranslating}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all shadow-lg ${
            isSpeaking
              ? 'bg-red-900/30 text-red-400 border border-red-500/30 hover:bg-red-900/50'
              : isLoadingAudio
              ? 'bg-gray-800 text-gray-400 border border-gray-600'
              : 'bg-primary-900/20 text-primary-300 border border-primary-500/20 hover:bg-primary-900/40 hover:border-primary-500/40'
          }`}
        >
          {isLoadingAudio ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading Voice...
            </>
          ) : isSpeaking ? (
            <>
              <Square className="w-4 h-4" />
              STOP
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" />
              LISTEN IN {currentLang?.nativeLabel}
            </>
          )}
        </button>
      </div>

      {/* Translating State */}
      {isTranslating && (
        <div className="flex items-center justify-center py-12 bg-black/20 rounded-2xl border border-white/5 mb-6">
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <Languages className="w-6 h-6 text-primary-400 animate-pulse" />
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
            </div>
            <span className="text-gray-300 font-medium">
              Translating to {currentLang?.nativeLabel}...
            </span>
            <span className="text-gray-500 text-sm">
              Will auto-play voice after translation
            </span>
          </div>
        </div>
      )}

      {/* Loading Audio State */}
      {isLoadingAudio && !isTranslating && (
        <div className="flex items-center justify-center py-4 bg-primary-900/10 rounded-xl border border-primary-500/20 mb-6">
          <Loader2 className="w-5 h-5 animate-spin text-primary-400 mr-3" />
          <span className="text-primary-300 font-medium">
            Preparing voice in {currentLang?.nativeLabel}...
          </span>
        </div>
      )}

      {/* Currently Speaking Indicator */}
      {isSpeaking && !isTranslating && (
        <div className="flex items-center justify-center py-4 bg-emerald-900/10 rounded-xl border border-emerald-500/20 mb-6">
          <Volume2 className="w-5 h-5 text-emerald-400 mr-3 animate-pulse" />
          <span className="text-emerald-300 font-medium">
            Speaking in {currentLang?.nativeLabel}...
          </span>
          <button
            onClick={stopAudio}
            className="ml-4 px-3 py-1 bg-red-900/30 text-red-400 text-sm rounded-lg hover:bg-red-900/50 transition-colors"
          >
            Stop
          </button>
        </div>
      )}

      {/* Analysis Cards */}
      {!isTranslating && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((section) => (
            <div
              key={section.key}
              className={`analysis-card p-6 rounded-2xl border backdrop-blur-md shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${getSectionStyle(section.key)} ${
                section.key === 'summary' || section.key === 'advice' ? 'md:col-span-2' : ''
              }`}
            >
              <h3 className="text-sm font-bold tracking-wider text-white/90 mb-4 flex items-center gap-3 uppercase">
                <span className="text-2xl drop-shadow-md">{section.emoji}</span>
                {section.title}
              </h3>
              <div className="text-gray-300 text-sm whitespace-pre-line leading-relaxed font-light">
                {result[section.key] || 'No information available'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
