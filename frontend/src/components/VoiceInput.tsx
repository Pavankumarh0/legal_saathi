'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Loader2 } from 'lucide-react';

export interface VoiceLanguage {
  code: string;
  name: string;
  speechCode: string;
  flag: string;
}

export const VOICE_LANGUAGES: VoiceLanguage[] = [
  { code: 'en', name: 'English', speechCode: 'en-IN', flag: 'EN' },
  { code: 'hi', name: 'Hindi', speechCode: 'hi-IN', flag: 'HI' },
  { code: 'kn', name: 'Kannada', speechCode: 'kn-IN', flag: 'KN' },
  { code: 'te', name: 'Telugu', speechCode: 'te-IN', flag: 'TE' },
  { code: 'ta', name: 'Tamil', speechCode: 'ta-IN', flag: 'TA' },
  { code: 'mr', name: 'Marathi', speechCode: 'mr-IN', flag: 'MR' },
  { code: 'bn', name: 'Bengali', speechCode: 'bn-IN', flag: 'BN' },
  { code: 'gu', name: 'Gujarati', speechCode: 'gu-IN', flag: 'GU' },
];

interface VoiceInputProps {
  onTranscript: (text: string, language: string) => void;
  selectedLanguage: string;
  onLanguageChange: (langCode: string) => void;
  disabled?: boolean;
}

export default function VoiceInput({
  onTranscript,
  selectedLanguage,
  onLanguageChange,
  disabled = false,
}: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    // Check if Web Speech API is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            final += result[0].transcript;
          } else {
            interim += result[0].transcript;
          }
        }

        setInterimTranscript(interim);
        if (final) {
          setTranscript((prev) => prev + final);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Update language when selection changes
  useEffect(() => {
    if (recognitionRef.current) {
      const lang = VOICE_LANGUAGES.find((l) => l.code === selectedLanguage);
      recognitionRef.current.lang = lang?.speechCode || 'en-IN';
    }
  }, [selectedLanguage]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current || disabled) return;

    setTranscript('');
    setInterimTranscript('');

    const lang = VOICE_LANGUAGES.find((l) => l.code === selectedLanguage);
    recognitionRef.current.lang = lang?.speechCode || 'en-IN';

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (error) {
      console.error('Failed to start recognition:', error);
    }
  }, [selectedLanguage, disabled]);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;

    recognitionRef.current.stop();
    setIsListening(false);

    // Send the final transcript
    const finalText = transcript + interimTranscript;
    if (finalText.trim()) {
      onTranscript(finalText.trim(), selectedLanguage);
    }
    setTranscript('');
    setInterimTranscript('');
  }, [transcript, interimTranscript, selectedLanguage, onTranscript]);

  const currentLang = VOICE_LANGUAGES.find((l) => l.code === selectedLanguage);

  if (!isSupported) {
    return (
      <div className="text-sm text-gray-500 text-center py-2">
        Voice input not supported in this browser
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Language Selector */}
      <div className="flex flex-wrap gap-1 justify-center">
        {VOICE_LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => onLanguageChange(lang.code)}
            disabled={isListening}
            className={`px-2 py-1 text-xs rounded-md font-medium transition-colors ${
              selectedLanguage === lang.code
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            } ${isListening ? 'opacity-50 cursor-not-allowed' : ''}`}
            title={lang.name}
          >
            {lang.flag}
          </button>
        ))}
      </div>

      {/* Microphone Button */}
      <div className="flex flex-col items-center">
        <button
          onClick={isListening ? stopListening : startListening}
          disabled={disabled}
          className={`w-16 h-16 rounded-full flex items-center justify-center transition-all transform ${
            isListening
              ? 'bg-red-500 hover:bg-red-600 scale-110 animate-pulse'
              : 'bg-blue-600 hover:bg-blue-700'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isListening ? (
            <MicOff className="w-8 h-8 text-white" />
          ) : (
            <Mic className="w-8 h-8 text-white" />
          )}
        </button>
        <p className="text-sm text-gray-500 mt-2">
          {isListening ? `Listening in ${currentLang?.name}...` : `Tap to speak in ${currentLang?.name}`}
        </p>
      </div>

      {/* Live Transcript */}
      {(transcript || interimTranscript) && (
        <div className="bg-gray-50 rounded-lg p-3 text-sm">
          <p className="text-gray-800">{transcript}</p>
          {interimTranscript && (
            <p className="text-gray-400 italic">{interimTranscript}</p>
          )}
        </div>
      )}
    </div>
  );
}

// Voice Output Component
interface VoiceOutputProps {
  text: string;
  language: string;
  autoPlay?: boolean;
}

export function VoiceOutput({ text, language, autoPlay = false }: VoiceOutputProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported('speechSynthesis' in window);
  }, []);

  useEffect(() => {
    if (autoPlay && text && isSupported) {
      speak();
    }
  }, [text, autoPlay]);

  const speak = useCallback(() => {
    if (!isSupported || !text) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const lang = VOICE_LANGUAGES.find((l) => l.code === language);
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang?.speechCode || 'en-IN';
    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [text, language, isSupported]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  if (!isSupported) return null;

  return (
    <button
      onClick={isSpeaking ? stop : speak}
      className={`p-2 rounded-full transition-colors ${
        isSpeaking
          ? 'bg-red-100 text-red-600 hover:bg-red-200'
          : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
      }`}
      title={isSpeaking ? 'Stop speaking' : 'Listen'}
    >
      {isSpeaking ? (
        <VolumeX className="w-4 h-4" />
      ) : (
        <Volume2 className="w-4 h-4" />
      )}
    </button>
  );
}

