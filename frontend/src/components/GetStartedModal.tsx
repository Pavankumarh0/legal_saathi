'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { X, Upload, FileText, Mic, MicOff, Volume2, VolumeX, Pause, Play, ChevronRight, Loader2, Check, ArrowLeft, Square, Languages } from 'lucide-react';
import { useLanguage, SUPPORTED_LANGUAGES, Language } from '@/context/LanguageContext';
import { uploadDocument, extractTextFromImage, analyzeDocument, chatWithDocument, textToSpeech, speechToText, translateAnalysis } from '@/lib/api';

type Step = 'language' | 'upload' | 'analyzing' | 'explanation';

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUPPORTED_FORMATS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'text/plain': '.txt',
};

export default function GetStartedModal({ isOpen, onClose }: GetStartedModalProps) {
  const { language, setLanguage, t } = useLanguage();
  const [step, setStep] = useState<Step>('language');
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(language);
  const [currentDisplayLanguage, setCurrentDisplayLanguage] = useState<Language>(language);

  // Upload state
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState('');
  const [uploadMode, setUploadMode] = useState<'file' | 'text'>('file');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Document state
  const [documentText, setDocumentText] = useState('');
  const [originalAnalysis, setOriginalAnalysis] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [translatedAnalysis, setTranslatedAnalysis] = useState<Record<string, string>>({});
  const [isTranslating, setIsTranslating] = useState(false);

  // Voice state
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceQuestion, setVoiceQuestion] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setStep('language');
      setFile(null);
      setPastedText('');
      setError(null);
      setDocumentText('');
      setAnalysis(null);
      setOriginalAnalysis(null);
      setTranslatedAnalysis({});
      setIsSpeaking(false);
      setIsListening(false);
      setVoiceQuestion('');
      setAiResponse(null);
      stopAudio();
      stopRecording();
    }
  }, [isOpen]);

  // Language selection handlers
  const handleLanguageSelect = (lang: Language) => {
    setSelectedLanguage(lang);
  };

  const handleLanguageContinue = () => {
    setLanguage(selectedLanguage);
    setCurrentDisplayLanguage(selectedLanguage);
    setStep('upload');
  };

  // Handle language change in explanation step - translate and auto-speak
  const handleExplanationLanguageChange = async (lang: Language) => {
    if (lang.code === currentDisplayLanguage.code) return;

    stopAudio();
    setCurrentDisplayLanguage(lang);
    setLanguage(lang);

    // Check if we have a cached translation
    if (translatedAnalysis[lang.code]) {
      setAnalysis(translatedAnalysis[lang.code]);
      // Auto-speak the translated text
      setTimeout(() => {
        speakTextWithSarvam(translatedAnalysis[lang.code], lang);
      }, 300);
      return;
    }

    // If switching to original language
    if (lang.code === selectedLanguage.code && originalAnalysis) {
      setAnalysis(originalAnalysis);
      setTimeout(() => {
        speakTextWithSarvam(originalAnalysis, lang);
      }, 300);
      return;
    }

    // Need to translate
    if (!originalAnalysis) return;

    setIsTranslating(true);
    setError(null);

    try {
      const translated = await translateAnalysis(originalAnalysis, lang.code);
      setTranslatedAnalysis(prev => ({ ...prev, [lang.code]: translated }));
      setAnalysis(translated);

      // Auto-speak after translation completes
      setTimeout(() => {
        speakTextWithSarvam(translated, lang);
      }, 300);
    } catch (err) {
      console.error('Translation error:', err);
      setError('Failed to translate. Please try again.');
    } finally {
      setIsTranslating(false);
    }
  };

  // File upload handlers
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  }, []);

  const validateAndSetFile = (file: File) => {
    const maxSize = 20 * 1024 * 1024; // 20MB
    if (file.size > maxSize) {
      setError('File size exceeds 20MB limit');
      return;
    }
    if (!Object.keys(SUPPORTED_FORMATS).includes(file.type)) {
      setError('Unsupported file format');
      return;
    }
    setError(null);
    setFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      validateAndSetFile(selectedFile);
    }
  };

  const processDocument = async () => {
    setIsProcessing(true);
    setError(null);
    setStep('analyzing');

    try {
      let text = '';

      if (uploadMode === 'text' && pastedText.trim()) {
        text = pastedText.trim();
      } else if (file) {
        const isImage = file.type.startsWith('image/');

        if (isImage) {
          const result = await extractTextFromImage(file);
          text = result.text;
        } else {
          const result = await uploadDocument(file);
          text = result.text;
        }
      }

      if (!text) {
        throw new Error('Could not extract text from document');
      }

      setDocumentText(text);

      // Analyze the document in the selected language
      const analysisResult = await analyzeDocument(text, selectedLanguage.code);
      setOriginalAnalysis(analysisResult.analysis);
      setAnalysis(analysisResult.analysis);
      setTranslatedAnalysis({ [selectedLanguage.code]: analysisResult.analysis });
      setCurrentDisplayLanguage(selectedLanguage);
      setStep('explanation');

      // Auto-start speaking the analysis using Sarvam
      setTimeout(() => {
        speakTextWithSarvam(analysisResult.analysis, selectedLanguage);
      }, 500);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process document');
      setStep('upload');
    } finally {
      setIsProcessing(false);
    }
  };

  // Sarvam TTS - Text to Speech
  const speakTextWithSarvam = async (text: string, lang?: Language) => {
    if (!text) return;

    const targetLang = lang || currentDisplayLanguage;

    stopAudio();
    setIsLoadingAudio(true);
    setError(null);

    try {
      const response = await textToSpeech(text, targetLang.code);

      // Create audio from base64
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
        // Fallback to browser speech synthesis
        speakTextFallback(text, targetLang);
      };

      await audio.play();
    } catch (err) {
      console.error('Sarvam TTS error:', err);
      setIsLoadingAudio(false);
      // Fallback to browser speech synthesis
      speakTextFallback(text, targetLang);
    }
  };

  // Fallback browser TTS
  const speakTextFallback = (text: string, lang?: Language) => {
    if (!window.speechSynthesis) return;

    const targetLang = lang || currentDisplayLanguage;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLang.speechCode;
    utterance.rate = 0.9;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsLoadingAudio(false);
  };

  // Sarvam STT - Speech to Text using MediaRecorder
  const startRecording = async () => {
    setError(null);
    setVoiceQuestion('');
    stopAudio();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processRecordedAudio(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setIsListening(true);
    } catch (err) {
      console.error('Microphone access error:', err);
      setError('Could not access microphone. Please allow microphone permission.');
      // Fallback to browser speech recognition
      startBrowserRecognition();
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setIsListening(false);
  };

  const processRecordedAudio = async (audioBlob: Blob) => {
    setIsListening(false);
    setIsThinking(true);

    try {
      // Convert blob to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);

      reader.onloadend = async () => {
        const base64Audio = (reader.result as string).split(',')[1];

        try {
          const result = await speechToText(base64Audio, currentDisplayLanguage.code);
          setVoiceQuestion(result.text);

          // Now get AI response
          if (result.text && documentText) {
            const response = await chatWithDocument(documentText, result.text, currentDisplayLanguage.code);
            setAiResponse(response.response);

            // Speak the response
            setTimeout(() => {
              speakTextWithSarvam(response.response);
            }, 300);
          }
        } catch (err) {
          console.error('STT error:', err);
          setError('Could not understand speech. Please try again.');
        } finally {
          setIsThinking(false);
        }
      };
    } catch (err) {
      setIsThinking(false);
      setError('Failed to process audio');
    }
  };

  // Fallback browser speech recognition
  const startBrowserRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Voice recognition not supported in this browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.lang = currentDisplayLanguage.speechCode;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceQuestion('');
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = Array.from(event.results)
        .map(result => result[0].transcript)
        .join('');
      setVoiceQuestion(transcript);
    };

    recognition.onend = async () => {
      setIsListening(false);
      const question = voiceQuestion;
      if (question && documentText) {
        setIsThinking(true);
        try {
          const response = await chatWithDocument(documentText, question, currentDisplayLanguage.code);
          setAiResponse(response.response);
          setTimeout(() => speakTextWithSarvam(response.response), 300);
        } catch (err) {
          setError('Failed to get response');
        } finally {
          setIsThinking(false);
        }
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setError('Could not understand. Please try again.');
    };

    recognition.start();
  };

  const handleMicClick = () => {
    if (isRecording || isListening) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleUploadAnother = () => {
    stopAudio();
    stopRecording();
    setFile(null);
    setPastedText('');
    setDocumentText('');
    setAnalysis(null);
    setOriginalAnalysis(null);
    setTranslatedAnalysis({});
    setAiResponse(null);
    setVoiceQuestion('');
    setStep('upload');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white">
          <div className="flex items-center gap-3">
            {step !== 'language' && step !== 'analyzing' && (
              <button
                onClick={() => {
                  if (step === 'upload') setStep('language');
                  else if (step === 'explanation') handleUploadAnother();
                }}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="text-lg font-semibold">
              {step === 'language' && t('languageSelect.title')}
              {step === 'upload' && t('upload.title')}
              {step === 'analyzing' && t('explainer.analyzing')}
              {step === 'explanation' && t('explainer.title')}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Language Selection Step */}
          {step === 'language' && (
            <div className="space-y-6">
              <p className="text-gray-600 text-center">{t('languageSelect.subtitle')}</p>

              <div className="grid gap-3">
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageSelect(lang)}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                      selectedLanguage.code === lang.code
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${
                        selectedLanguage.code === lang.code
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {lang.nativeName.charAt(0)}
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-900">{lang.nativeName}</p>
                        <p className="text-sm text-gray-500">{lang.name}</p>
                      </div>
                    </div>
                    {selectedLanguage.code === lang.code && (
                      <Check className="w-6 h-6 text-blue-500" />
                    )}
                  </button>
                ))}
              </div>

              <button
                onClick={handleLanguageContinue}
                className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
              >
                {t('languageSelect.continue')}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Upload Step */}
          {step === 'upload' && (
            <div className="space-y-6">
              <p className="text-gray-600 text-center">{t('upload.subtitle')}</p>

              {/* Upload Mode Tabs */}
              <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                <button
                  onClick={() => setUploadMode('file')}
                  className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                    uploadMode === 'file'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Upload className="w-4 h-4 inline mr-2" />
                  {t('upload.uploadFile')}
                </button>
                <button
                  onClick={() => setUploadMode('text')}
                  className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                    uploadMode === 'text'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <FileText className="w-4 h-4 inline mr-2" />
                  {t('upload.pasteText')}
                </button>
              </div>

              {uploadMode === 'file' ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-blue-500 bg-blue-50'
                      : file
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={Object.values(SUPPORTED_FORMATS).join(',')}
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {file ? (
                    <div className="space-y-2">
                      <FileText className="w-12 h-12 mx-auto text-green-500" />
                      <p className="font-medium text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Upload className="w-12 h-12 mx-auto text-gray-400" />
                      <p className="text-gray-600">{t('upload.dragDrop')}</p>
                      <p className="text-gray-400">{t('upload.or')}</p>
                      <span className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg font-medium">
                        {t('upload.browse')}
                      </span>
                      <p className="text-xs text-gray-500 mt-4">{t('upload.supported')}</p>
                    </div>
                  )}
                </div>
              ) : (
                <textarea
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={t('upload.pasteHere')}
                  className="w-full h-48 p-4 border-2 border-gray-200 rounded-xl resize-none focus:border-blue-500 focus:outline-none"
                />
              )}

              {error && (
                <p className="text-red-500 text-sm text-center">{error}</p>
              )}

              <button
                onClick={processDocument}
                disabled={uploadMode === 'file' ? !file : !pastedText.trim()}
                className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('upload.analyze')}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Analyzing Step */}
          {step === 'analyzing' && (
            <div className="flex flex-col items-center justify-center py-12 space-y-6">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>
                <FileText className="w-8 h-8 text-blue-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div className="text-center">
                <p className="text-lg font-semibold text-gray-900">{t('explainer.analyzing')}</p>
                <p className="text-gray-500 mt-2">{t('explainer.pleaseWait')}</p>
              </div>
            </div>
          )}

          {/* Explanation Step */}
          {step === 'explanation' && analysis && (
            <div className="space-y-6">
              {/* Language Switcher - Switch and auto-speak */}
              <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-2 text-gray-600">
                  <Languages className="w-5 h-5" />
                  <span className="text-sm font-medium">Language:</span>
                </div>
                <div className="flex gap-2">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => handleExplanationLanguageChange(lang)}
                      disabled={isTranslating || isLoadingAudio}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        currentDisplayLanguage.code === lang.code
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                      } ${(isTranslating || isLoadingAudio) ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {lang.nativeName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Translating Indicator */}
              {isTranslating && (
                <div className="flex items-center justify-center py-4 bg-blue-50 rounded-xl">
                  <Loader2 className="w-5 h-5 animate-spin text-blue-600 mr-3" />
                  <span className="text-blue-700 font-medium">
                    Translating to {currentDisplayLanguage.nativeName}...
                  </span>
                </div>
              )}

              {/* Voice Controls */}
              <div className="flex items-center justify-center gap-3 pb-4 border-b">
                <button
                  onClick={() => isSpeaking ? stopAudio() : speakTextWithSarvam(analysis)}
                  disabled={isLoadingAudio || isTranslating}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    isLoadingAudio || isTranslating
                      ? 'bg-gray-100 text-gray-400'
                      : isSpeaking
                      ? 'bg-red-100 text-red-700 hover:bg-red-200'
                      : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  }`}
                >
                  {isLoadingAudio ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Loading voice...
                    </>
                  ) : isSpeaking ? (
                    <>
                      <Square className="w-5 h-5" />
                      {t('explainer.stop')}
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-5 h-5" />
                      {t('explainer.listen')} ({currentDisplayLanguage.nativeName})
                    </>
                  )}
                </button>
              </div>

              {/* Speaking Indicator */}
              {isSpeaking && (
                <div className="flex items-center justify-center py-3 bg-green-50 rounded-xl">
                  <Volume2 className="w-5 h-5 text-green-600 mr-2 animate-pulse" />
                  <span className="text-green-700 font-medium">
                    Speaking in {currentDisplayLanguage.nativeName}...
                  </span>
                </div>
              )}

              {/* Analysis Content */}
              <div className="prose prose-sm max-w-none bg-gray-50 rounded-xl p-4 max-h-64 overflow-y-auto">
                <div className="whitespace-pre-wrap text-gray-700">{analysis}</div>
              </div>

              {/* Voice Question Section */}
              <div className="border-t pt-4">
                <p className="text-sm text-gray-600 text-center mb-4">{t('voice.tapToSpeak')}</p>

                <div className="flex flex-col items-center gap-4">
                  <button
                    onClick={handleMicClick}
                    disabled={isThinking || isTranslating}
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                      isListening || isRecording
                        ? 'bg-red-500 animate-pulse'
                        : isThinking || isTranslating
                        ? 'bg-gray-300 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                  >
                    {isThinking ? (
                      <Loader2 className="w-8 h-8 text-white animate-spin" />
                    ) : isListening || isRecording ? (
                      <MicOff className="w-8 h-8 text-white" />
                    ) : (
                      <Mic className="w-8 h-8 text-white" />
                    )}
                  </button>

                  {(isListening || isRecording) && (
                    <p className="text-red-600 font-medium animate-pulse">{t('voice.listening')}</p>
                  )}

                  {voiceQuestion && !isListening && !isRecording && (
                    <div className="w-full p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm text-gray-500 mb-1">{t('explainer.askQuestion')}:</p>
                      <p className="text-gray-800">{voiceQuestion}</p>
                    </div>
                  )}

                  {isThinking && (
                    <p className="text-gray-600">{t('explainer.thinking')}</p>
                  )}

                  {error && (
                    <p className="text-red-500 text-sm">{error}</p>
                  )}

                  {aiResponse && (
                    <div className="w-full p-4 bg-green-50 rounded-xl border border-green-200">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm text-green-700 font-medium">AI Response:</p>
                        <button
                          onClick={() => speakTextWithSarvam(aiResponse)}
                          disabled={isLoadingAudio || isSpeaking}
                          className="p-2 hover:bg-green-100 rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Volume2 className="w-4 h-4 text-green-700" />
                        </button>
                      </div>
                      <p className="text-gray-700">{aiResponse}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Upload Another */}
              <button
                onClick={handleUploadAnother}
                className="w-full py-3 border-2 border-blue-600 text-blue-600 rounded-xl font-medium hover:bg-blue-50 transition-colors"
              >
                {t('explainer.uploadAnother')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
