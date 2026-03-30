'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Loader2, User, Bot, Mic, MicOff, Volume2, VolumeX, Phone, PhoneOff } from 'lucide-react';
import { ChatMessage, textToSpeech, speechToText } from '@/lib/api';
import { convertWebmToWav } from '@/lib/audio';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (message: string, language: string) => void;
  isLoading: boolean;
  detectedLanguage?: string;
}

const VOICE_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', speechCode: 'en-IN', flag: 'EN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिंदी', speechCode: 'hi-IN', flag: 'HI' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', speechCode: 'kn-IN', flag: 'KN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechCode: 'te-IN', flag: 'TE' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', speechCode: 'ta-IN', flag: 'TA' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', speechCode: 'mr-IN', flag: 'MR' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', speechCode: 'bn-IN', flag: 'BN' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', speechCode: 'gu-IN', flag: 'GU' },
];

const quickQuestions = [
  { en: 'Is this safe to sign?', hi: 'क्या यह साइन करना सुरक्षित है?', kn: 'ಇದು ಸಹಿ ಮಾಡಲು ಸುರಕ್ಷಿತವೇ?', te: 'దీనికి సంతకం చేయడం సురక్షితమా?' },
  { en: 'Explain the risks', hi: 'जोखिम समझाइए', kn: 'ಅಪಾಯಗಳನ್ನು ವಿವರಿಸಿ', te: 'ప్రమాదాలను వివరించండి' },
  { en: 'What should I do?', hi: 'मुझे क्या करना चाहिए?', kn: 'ನಾನು ಏನು ಮಾಡಬೇಕು?', te: 'నేను ఏమి చేయాలి?' },
];

export default function ChatInterface({
  messages,
  onSendMessage,
  isLoading,
  detectedLanguage,
}: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isListening, setIsListening] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState(false);
  const [speakingMessageIndex, setSpeakingMessageIndex] = useState<number | null>(null);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isSpeakingAI, setIsSpeakingAI] = useState(false);
  const [processingVoice, setProcessingVoice] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize speech recognition (browser fallback)
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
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
          setInput((prev) => prev + ' ' + final);
        }
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      stopAllAudio();
    };
  }, []);

  // Update detected language from props
  useEffect(() => {
    if (detectedLanguage) {
      setSelectedLanguage(detectedLanguage);
    }
  }, [detectedLanguage]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-speak new assistant messages with Sarvam AI
  useEffect(() => {
    if (messages.length > 0 && !isLoading) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant') {
        speakWithSarvam(lastMessage.content, messages.length - 1);
      }
    }
  }, [messages, isLoading]);

  const stopAllAudio = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    setIsSpeakingAI(false);
    setSpeakingMessageIndex(null);
  }, []);

  // Speak using Sarvam AI TTS
  const speakWithSarvam = useCallback(async (text: string, messageIndex: number) => {
    // Stop any ongoing speech
    stopAllAudio();

    if (speakingMessageIndex === messageIndex) {
      return;
    }

    setIsSpeakingAI(true);
    setSpeakingMessageIndex(messageIndex);

    // Clean text: remove emojis and markdown symbols before TTS to prevent AI spelling out asterisks/colons
    const cleanedText = text
      .replace(/[*#_~`\[\]():\-]/g, ' ') // match common markdown symbols
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F600}-\u{1F64F}]/gu, '') // remove emojis
      .replace(/\s{2,}/g, ' ')
      .trim();

    try {
      // Try Sarvam AI first
      const response = await textToSpeech(cleanedText, selectedLanguage);

      if (response.audio) {
        const audio = new Audio(`data:audio/wav;base64,${response.audio}`);
        currentAudioRef.current = audio;

        audio.onended = () => {
          setIsSpeakingAI(false);
          setSpeakingMessageIndex(null);
          currentAudioRef.current = null;

          // In voice mode, automatically start listening after AI finishes speaking
          if (isVoiceMode && !isLoading) {
            setTimeout(() => startRecording(), 500);
          }
        };

        audio.onerror = () => {
          console.error('Audio playback error with Sarvam');
          setIsSpeakingAI(false);
          setSpeakingMessageIndex(null);
        };

        await audio.play();
      } else {
        console.error('No audio response from Sarvam');
        setIsSpeakingAI(false);
        setSpeakingMessageIndex(null);
      }
    } catch (error) {
      console.error('Sarvam TTS error:', error);
      setIsSpeakingAI(false);
      setSpeakingMessageIndex(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLanguage, speakingMessageIndex, isVoiceMode, isLoading, stopAllAudio]);

  // Start recording with MediaRecorder for Sarvam STT
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      // Setup silence detection
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;
      const analyser = audioContext.createAnalyser();
      analyserRef.current = analyser;
      analyser.minDecibels = -60;
      analyser.smoothingTimeConstant = 0.8;
      
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      
      let isSpeaking = false;
      let lastSpeakTime = Date.now();
      
      const detectSilence = () => {
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(dataArray);
        
        const sum = dataArray.reduce((acc, val) => acc + val, 0);
        const average = sum / dataArray.length;
        
        // Threshold for speaking
        if (average > 15) {
          isSpeaking = true;
          lastSpeakTime = Date.now();
        } else {
          // If was speaking, and has been silent for 2.5 seconds
          if (isSpeaking && Date.now() - lastSpeakTime > 2500) {
            // Stop recording
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
              const recorder = mediaRecorderRef.current;
              try { recorder.requestData(); } catch(e) {}
              setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, 100);
            }
            return; // Stop animation loop
          }
        }
        
        // Stop if not spoken at all for 15 seconds
        if (!isSpeaking && Date.now() - lastSpeakTime > 15000) {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            const recorder = mediaRecorderRef.current;
            try { recorder.requestData(); } catch(e) {}
            setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, 100);
          }
          return; // Stop animation loop
        }
        
        animationFrameRef.current = requestAnimationFrame(detectSilence);
      };
      
      animationFrameRef.current = requestAnimationFrame(detectSilence);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach(track => track.stop());
        
        // Clean up audio context
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close().catch(console.error);
          audioContextRef.current = null;
        }

        if (audioChunksRef.current.length > 0) {
          setProcessingVoice(true);
          try {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            
            // Convert to WAV because Sarvam requires it
            const wavBlob = await convertWebmToWav(audioBlob);
            const base64Audio = await blobToBase64(wavBlob);

            // Use Sarvam STT
            const result = await speechToText(base64Audio, selectedLanguage);

            if (result.text && result.text.trim()) {
              const textToSend = result.text.trim();
              setInput(''); // clear input box just in case
              onSendMessage(textToSend, selectedLanguage);
            }
          } catch (error) {
            console.error('Sarvam STT error:', error);
            // Fallback handled by browser recognition if available
          } finally {
            setProcessingVoice(false);
          }
        }

        setIsRecording(false);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Failed to start recording:', error);
      // Fallback to browser speech recognition
      toggleBrowserListening();
    }
  }, [selectedLanguage, isVoiceMode, onSendMessage]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(console.error);
      audioContextRef.current = null;
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      const recorder = mediaRecorderRef.current;
      try { recorder.requestData(); } catch(e) {}
      setTimeout(() => { if (recorder.state === 'recording') recorder.stop(); }, 100);
    }
  }, []);

  // Convert blob to base64
  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Toggle browser speech recognition (fallback)
  const toggleBrowserListening = useCallback(() => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setInterimTranscript('');
    } else {
      const lang = VOICE_LANGUAGES.find((l) => l.code === selectedLanguage);
      recognitionRef.current.lang = lang?.speechCode || 'en-IN';

      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        console.error('Failed to start recognition:', error);
      }
    }
  }, [isListening, selectedLanguage]);

  // Toggle voice mode (hands-free conversation)
  const toggleVoiceMode = useCallback(() => {
    if (isVoiceMode) {
      // Exiting voice mode
      setIsVoiceMode(false);
      stopAllAudio();
      stopRecording();
      setIsRecording(false);
    } else {
      // Entering voice mode
      setIsVoiceMode(true);
      // Start listening if AI is not speaking
      if (!isSpeakingAI && !isLoading) {
        startRecording();
      }
    }
  }, [isVoiceMode, isSpeakingAI, isLoading, stopAllAudio, stopRecording, startRecording]);

  // Push-to-talk handlers
  const handlePointerDown = useCallback((e: React.PointerEvent | React.MouseEvent | React.TouchEvent) => {
    // Avoid default browser behaviors like drag-and-drop or context menus that interfere with hold-to-talk
    if (e.type === 'touchstart' || e.type === 'pointerdown') {
      // Don't prevent default on mouse down, but allow it on touch to prevent weird mobile behaviors where needed safely
      // However since React Synthetic Events are pooled in Next 14 this e.preventDefault might break focus. Wait no, we just remove it to allow standard React unmounting.
    }
    
    if (!isRecording && !isLoading && !processingVoice && !isSpeakingAI) {
      startRecording();
    }
  }, [isRecording, isLoading, processingVoice, isSpeakingAI, startRecording]);

  const handlePointerUp = useCallback((e: React.PointerEvent | React.MouseEvent | React.TouchEvent) => {
    // When pointer comes up, we stop if we are currently recording.
    // Notice we DON'T check 'isRecording' inside the condition because state updates in callback refs can sometimes be stale in fast taps. 
    // We'll just call stopRecording() directly which gracefully ignores if it's already stopped.
    stopRecording();
  }, [stopRecording]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const textToSend = (input + ' ' + interimTranscript).trim();
    if (textToSend && !isLoading) {
      // Stop listening if active
      if (isListening && recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
      if (isRecording) {
        stopRecording();
      }
      setInterimTranscript('');
      onSendMessage(textToSend, selectedLanguage);
      setInput('');
    }
  };

  const handleQuickQuestion = (questions: typeof quickQuestions[0]) => {
    if (!isLoading) {
      const question = questions[selectedLanguage as keyof typeof questions] || questions.en;
      onSendMessage(question, selectedLanguage);
    }
  };

  const currentLang = VOICE_LANGUAGES.find((l) => l.code === selectedLanguage);

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Header with Language Selector */}
      <div className="px-4 py-3 border-b border-white/5 bg-[#151413]/80 backdrop-blur-sm z-10">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="font-semibold text-white flex items-center gap-2">
              {isVoiceMode ? (
                <>
                  <Phone className="w-4 h-4 text-primary-400" />
                  Voice Conversation
                </>
              ) : (
                'Voice Chat'
              )}
            </h3>
            <p className="text-xs text-gray-400">
              {isVoiceMode
                ? `Speaking with AI in ${currentLang?.name}`
                : 'Speak or type in your language'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Voice Mode Toggle */}
            <button
              onClick={toggleVoiceMode}
              className={`px-3 py-1.5 text-xs rounded-full font-medium flex items-center gap-1.5 transition-all ${
                isVoiceMode
                  ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30'
                  : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
              }`}
            >
              {isVoiceMode ? (
                <>
                  <PhoneOff className="w-3.5 h-3.5" />
                  Exit Voice
                </>
              ) : (
                <>
                  <Phone className="w-3.5 h-3.5" />
                  Voice Mode
                </>
              )}
            </button>

            {speakingMessageIndex !== null && (
              <button
                onClick={stopAllAudio}
                className="px-2 py-1 text-xs bg-red-500/20 text-red-400 rounded-md hover:bg-red-500/30"
              >
                Stop
              </button>
            )}
          </div>
        </div>

        {/* Language Pills */}
        <div className="flex flex-wrap gap-1">
          {VOICE_LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => setSelectedLanguage(lang.code)}
              disabled={isListening || isRecording || isSpeakingAI}
              className={`px-2 py-1 text-xs rounded-md font-medium transition-colors ${
                selectedLanguage === lang.code
                  ? 'bg-primary-600 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10'
              } ${(isListening || isRecording || isSpeakingAI) ? 'opacity-50' : ''}`}
              title={lang.name}
            >
              {lang.flag}
            </button>
          ))}
        </div>
      </div>

      {/* Voice Mode Indicator */}
      {isVoiceMode && (
        <div className={`px-4 py-3 text-center text-sm font-medium border-b border-white/5 ${
          isSpeakingAI
            ? 'bg-blue-500/10 text-blue-400'
            : isRecording
              ? 'bg-red-500/10 text-red-400 animate-pulse'
              : processingVoice
                ? 'bg-yellow-500/10 text-yellow-400'
                : 'bg-green-500/10 text-green-400'
        }`}>
          {isSpeakingAI && (
            <span className="flex items-center justify-center gap-2">
              <Volume2 className="w-4 h-4 animate-pulse" />
              AI is speaking...
            </span>
          )}
          {isRecording && !isSpeakingAI && (
            <span className="flex items-center justify-center gap-2">
              <Mic className="w-4 h-4" />
              Recording... Release to send
            </span>
          )}
          {processingVoice && (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing your voice...
            </span>
          )}
          {!isSpeakingAI && !isRecording && !processingVoice && (
            <span className="flex items-center justify-center gap-2">
              <Mic className="w-4 h-4" />
              Hold microphone to speak
            </span>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {messages.length === 0 ? (
          <div className="text-center py-6">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              isVoiceMode ? 'bg-green-500/10' : 'bg-primary-500/10'
            }`}>
              {isVoiceMode ? (
                <Phone className="w-8 h-8 text-green-400" />
              ) : (
                <Bot className="w-8 h-8 text-primary-400" />
              )}
            </div>
            <h4 className="font-medium text-white mb-1">
              {currentLang?.code === 'hi' ? 'मुझसे कुछ भी पूछें' :
               currentLang?.code === 'kn' ? 'ನನ್ನನ್ನು ಏನಾದರೂ ಕೇಳಿ' :
               currentLang?.code === 'te' ? 'నన్ను ఏదైనా అడగండి' :
               'Ask me anything'}
            </h4>
            <p className="text-sm text-gray-400 mb-4">
              {isVoiceMode
                ? `Voice conversation in ${currentLang?.name}`
                : `Speaking in ${currentLang?.name}`}
            </p>

            {/* Quick Questions */}
            {!isVoiceMode && (
              <div className="flex flex-wrap justify-center gap-2">
                {quickQuestions.map((questions, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickQuestion(questions)}
                    className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs text-gray-300 hover:bg-primary-500/10 hover:border-primary-500/30 hover:text-primary-300 transition-colors"
                  >
                    {questions[selectedLanguage as keyof typeof questions] || questions.en}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    message.role === 'user' ? 'bg-primary-600' : 'bg-white/10'
                  }`}
                >
                  {message.role === 'user' ? (
                    <User className="w-4 h-4 text-white" />
                  ) : (
                    <Bot className="w-4 h-4 text-primary-400" />
                  )}
                </div>
                <div className="flex flex-col gap-1 max-w-[80%]">
                  <div
                    className={`px-4 py-3 rounded-2xl ${
                      message.role === 'user'
                        ? 'bg-primary-600 text-white rounded-br-md'
                        : 'bg-white/10 border border-white/5 text-gray-200 rounded-bl-md'
                    }`}
                  >
                    <p className="whitespace-pre-line text-sm">{message.content}</p>
                  </div>
                  {/* Voice button for assistant messages */}
                  {message.role === 'assistant' && (
                    <button
                      onClick={() => speakWithSarvam(message.content, index)}
                      className={`self-start p-1.5 rounded-full transition-colors ${
                        speakingMessageIndex === index
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-white/5 text-gray-400 hover:bg-primary-500/10 hover:text-primary-400'
                      }`}
                      title={speakingMessageIndex === index ? 'Stop' : 'Listen with Indian Voice'}
                    >
                      {speakingMessageIndex === index ? (
                        <VolumeX className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-primary-400" />
                </div>
                <div className="bg-white/10 border border-white/5 px-4 py-3 rounded-2xl rounded-bl-md">
                  <Loader2 className="w-5 h-5 animate-spin text-primary-400" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Interim transcript display */}
      {interimTranscript && (
        <div className="px-4 py-2 bg-primary-500/10 text-sm text-primary-300 italic">
          {interimTranscript}...
        </div>
      )}

      {/* Voice Mode Big Mic Button */}
      {isVoiceMode ? (
        <div className="p-4 border-t border-white/5 bg-[#151413]/80 backdrop-blur-sm rounded-b-3xl">
          <button
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onContextMenu={(e) => e.preventDefault()}
            disabled={isSpeakingAI || processingVoice || isLoading}
            className={`w-full py-6 rounded-2xl flex items-center justify-center gap-3 transition-all touch-none select-none ${
              isRecording
                ? 'bg-red-500 text-white animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.3)]'
                : 'bg-gradient-to-r from-primary-600 to-primary-700 text-white hover:from-primary-500 hover:to-primary-600 shadow-[0_0_20px_rgba(212,175,132,0.15)]'
            } ${(isSpeakingAI || processingVoice || isLoading) ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isRecording ? (
              <>
                <MicOff className="w-8 h-8" />
                <span className="text-lg font-medium">Release to Send</span>
              </>
            ) : (
              <>
                <Mic className="w-8 h-8" />
                <span className="text-lg font-medium">
                  {currentLang?.code === 'hi' ? 'बोलने के लिए दबाकर रखें' :
                   currentLang?.code === 'kn' ? 'ಮಾತನಾಡಲು ಹಿಡಿದುಕೊಳ್ಳಿ' :
                   'Hold to Speak'}
                </span>
              </>
            )}
          </button>
          <p className="text-xs text-center text-gray-500 mt-3 font-medium">
            {currentLang?.code === 'hi' ? 'अपनी भाषा में बोलें, AI जवाब देगा' :
             currentLang?.code === 'kn' ? 'ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ, AI ಪ್ರತಿಕ್ರಿಯಿಸುತ್ತದೆ' :
             'Speak in your language, AI will respond in voice'}
          </p>
        </div>
      ) : (
        /* Regular Input with Voice */
        <form onSubmit={handleSubmit} className="p-3 border-t border-white/5 bg-[#151413]/80 backdrop-blur-sm rounded-b-3xl">
          <div className="flex gap-2 items-center bg-black/40 border border-white/10 rounded-2xl p-1.5 focus-within:border-primary-500/50 transition-colors">
            {/* Voice Input Button */}
            <button
              type="button"
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onContextMenu={(e) => e.preventDefault()}
              disabled={isLoading || processingVoice}
              className={`p-3 rounded-xl transition-all touch-none select-none ${
                isRecording
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-white/5 text-gray-400 hover:bg-primary-500/20 hover:text-primary-400'
              } ${(isLoading || processingVoice) ? 'opacity-50 cursor-not-allowed' : ''}`}
              title={isRecording ? 'Release to send' : `Hold to speak in ${currentLang?.name}`}
            >
              {processingVoice ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : isRecording ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>

            {/* Text Input */}
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isRecording
                  ? `Recording in ${currentLang?.name}...`
                  : processingVoice
                    ? 'Processing voice...'
                    : currentLang?.code === 'hi' ? 'अपना प्रश्न टाइप करें...'
                    : currentLang?.code === 'kn' ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಟೈಪ್ ಮಾಡಿ...'
                    : currentLang?.code === 'te' ? 'మీ ప్రశ్న టైప్ చేయండి...'
                    : 'Type your question...'
              }
              disabled={isLoading || processingVoice}
              className="flex-1 px-3 py-2 bg-transparent text-white placeholder-gray-500 outline-none transition-all disabled:opacity-50 text-sm"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={(!input.trim() && !interimTranscript.trim()) || isLoading || processingVoice}
              className="p-3 bg-primary-600 text-white rounded-xl hover:bg-primary-500 disabled:bg-white/5 disabled:text-gray-600 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

          {/* Voice status */}
          {isRecording && (
            <p className="text-[10px] text-center text-red-400 mt-2 font-medium animate-pulse tracking-wide uppercase">
              Recording in {currentLang?.name}... Release mic to send
            </p>
          )}
        </form>
      )}
    </div>
  );
}
