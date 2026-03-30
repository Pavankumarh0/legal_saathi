'use client';

import { useState, useCallback, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ChatSidebar from '@/components/ChatSidebar';
import DocumentUpload from '@/components/DocumentUpload';
import AnalysisResult from '@/components/AnalysisResult';
import ChatInterface from '@/components/ChatInterface';
import {
  uploadFile,
  analyzeDocument,
  translateAnalysis,
  sendChatMessage,
  ChatMessage,
} from '@/lib/api';
import { FileText, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface ChatSession {
  id: string;
  title: string;
  timestamp: Date;
  documentText: string;
  analysis: string;
  translatedAnalysis: Record<string, string>;
  messages: ChatMessage[];
  filename?: string;
}

type ViewState = 'upload' | 'analyzing' | 'results';

function ChatPageContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get('q');
  
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [viewState, setViewState] = useState<ViewState>('upload');
  const [documentText, setDocumentText] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [translatedAnalysis, setTranslatedAnalysis] = useState<Record<string, string>>({});
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'hi' | 'kn'>('en');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [currentFilename, setCurrentFilename] = useState<string>('');
  const [chatLanguage, setChatLanguage] = useState<string>('en');

  // Handle auto query parameter
  useEffect(() => {
    if (q && !documentText && viewState === 'upload') {
      // Create an explicit mock handler to not conflict with dependencies if not strictly needed
      handleTextExtracted(q);
      
      // Clear the query param so refreshing doesn't re-trigger unnecessarily
      // though simple state checks above usually suffice.
    }
  }, [q]);

  const generateSessionId = () => Math.random().toString(36).substring(2, 9);

  const handleNewSession = useCallback(() => {
    setActiveSessionId(null);
    setViewState('upload');
    setDocumentText('');
    setAnalysis('');
    setTranslatedAnalysis({});
    setCurrentLanguage('en');
    setMessages([]);
    setCurrentFilename('');
    setChatLanguage('en');
  }, []);

  const handleSelectSession = useCallback((id: string) => {
    const session = sessions.find((s) => s.id === id);
    if (session) {
      setActiveSessionId(id);
      setDocumentText(session.documentText);
      setAnalysis(session.analysis);
      setTranslatedAnalysis(session.translatedAnalysis);
      setMessages(session.messages);
      setCurrentLanguage('en');
      setCurrentFilename(session.filename || '');
      setViewState('results');
    }
  }, [sessions]);

  const handleDeleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeSessionId === id) {
      handleNewSession();
    }
  }, [activeSessionId, handleNewSession]);

  const handleFileUploaded = async (file: File) => {
    setIsProcessing(true);
    setCurrentFilename(file.name);
    try {
      const result = await uploadFile(file);
      setDocumentText(result.text);
      await processDocument(result.text, file.name);
    } catch (error: unknown) {
      console.error('Upload Error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process file';
      alert(errorMessage);
      setIsProcessing(false);
    }
  };

  const handleTextExtracted = async (text: string) => {
    setDocumentText(text);
    setCurrentFilename('Pasted Text');
    await processDocument(text, 'Pasted Text');
  };

  const processDocument = async (text: string, filename: string) => {
    setViewState('analyzing');
    setIsAnalyzing(true);
    setIsProcessing(false);
    try {
      const result = await analyzeDocument(text);
      const analysisText = typeof result === 'string' ? result : (result as any).analysis || '';
      setAnalysis(analysisText);
      setTranslatedAnalysis({ en: analysisText });

      // Create session title from filename or text
      const title = filename !== 'Pasted Text'
        ? filename
        : text.substring(0, 50) + (text.length > 50 ? '...' : '');

      // Create new session
      const newSession: ChatSession = {
        id: generateSessionId(),
        title,
        timestamp: new Date(),
        documentText: text,
        analysis: analysisText,
        translatedAnalysis: { en: analysisText },
        messages: [],
        filename,
      };

      setSessions((prev) => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      setViewState('results');
    } catch (error) {
      console.error('Analysis Error:', error);
      alert('Failed to analyze document. Please try again.');
      setViewState('upload');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLanguageChange = async (lang: 'en' | 'hi' | 'kn') => {
    setCurrentLanguage(lang);

    if (lang === 'en') {
      return; // English is the original
    }

    if (translatedAnalysis[lang]) {
      return; // Already translated
    }

    setIsTranslating(true);
    try {
      const translated = await translateAnalysis(analysis, lang);
      setTranslatedAnalysis((prev) => ({ ...prev, [lang]: translated }));

      // Update session
      if (activeSessionId) {
        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId
              ? { ...s, translatedAnalysis: { ...s.translatedAnalysis, [lang]: translated } }
              : s
          )
        );
      }
    } catch (error) {
      console.error('Translation Error:', error);
      alert('Failed to translate. Please try again.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSendMessage = async (message: string, language: string) => {
    setChatLanguage(language);
    const userMessage: ChatMessage = { role: 'user', content: message };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsChatLoading(true);

    try {
      const response = await sendChatMessage(
        documentText,
        analysis,
        messages,
        message,
        language
      );

      const assistantMessage: ChatMessage = { role: 'assistant', content: response };
      const updatedMessages = [...newMessages, assistantMessage];
      setMessages(updatedMessages);

      // Update session
      if (activeSessionId) {
        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeSessionId ? { ...s, messages: updatedMessages } : s
          )
        );
      }
    } catch (error) {
      console.error('Chat Error:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsChatLoading(false);
    }
  };

  const currentAnalysis = translatedAnalysis[currentLanguage] || analysis;

  return (
    <div className="flex h-screen bg-[#0a0a09]">
      {/* Background glowing orb */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-600/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Sidebar */}
      <ChatSidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewSession={handleNewSession}
        onDeleteSession={handleDeleteSession}
      />

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Header */}
        <header className="bg-[#151413]/80 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/start"
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline font-medium tracking-wide">Back to Home</span>
            </Link>
            <div className="h-6 w-px bg-white/10" />
            <h1 className="font-medium text-white tracking-wide">
              {viewState === 'upload' && 'Upload Document'}
              {viewState === 'analyzing' && 'Analyzing...'}
              {viewState === 'results' && (currentFilename || 'Document Analysis')}
            </h1>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Upload View */}
          {viewState === 'upload' && (
            <div className="max-w-2xl mx-auto py-8">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-primary-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-primary-500/20 shadow-[0_0_15px_rgba(212,175,132,0.15)]">
                  <FileText className="w-8 h-8 text-primary-400" />
                </div>
                <h2 className="text-2xl font-medium text-white mb-2 tracking-tight">
                  Upload Your Legal Document
                </h2>
                <p className="text-gray-400 font-light">
                  Upload PDF, DOCX, TXT, images, or paste text for instant AI analysis
                </p>
              </div>
              <div className="bg-[#151413]/60 backdrop-blur-md rounded-3xl border border-white/10 p-6 shadow-2xl">
                <DocumentUpload
                  onTextExtracted={handleTextExtracted}
                  onFileUploaded={handleFileUploaded}
                  isProcessing={isProcessing}
                />
              </div>
            </div>
          )}

          {/* Analyzing View */}
          {viewState === 'analyzing' && (
            <div className="flex flex-col items-center justify-center h-full"> 
              <div className="relative">
                <Loader2 className="w-16 h-16 animate-spin text-primary-500 mb-6" />
                <div className="absolute inset-0 bg-primary-500/20 blur-xl rounded-full" />
              </div> 
              <h2 className="text-2xl font-medium text-white mb-3 tracking-tight">
                Analyzing Your Document
              </h2>
              <p className="text-gray-400 font-light max-w-sm text-center">
                Our AI is reading through the legal text to simplify it and find potential risks...
              </p>
              {currentFilename && (
                <div className="mt-8 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
                  <p className="text-sm text-primary-300 flex items-center gap-2">
                    <FileText className="w-4 h-4" /> {currentFilename}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Results View */}
          {viewState === 'results' && (
            <div className="grid lg:grid-cols-3 gap-6 h-full">
              {/* Analysis Section */}
              <div className="lg:col-span-2 overflow-y-auto space-y-6 pb-6">
                <div className="bg-[#151413]/60 backdrop-blur-md shadow-2xl rounded-3xl border border-white/10 overflow-hidden">
                  <AnalysisResult
                    analysis={currentAnalysis}
                    language={currentLanguage}
                    onLanguageChange={handleLanguageChange}
                    isTranslating={isTranslating}
                  />
                </div>

                {/* Document Text Collapsible */}
                <details className="bg-[#151413]/40 backdrop-blur-md rounded-2xl border border-white/10 group overflow-hidden transition-all">
                  <summary className="px-6 py-4 cursor-pointer font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors flex items-center justify-between">
                    <span>View Original Document Text</span>
                    <span className="text-gray-500 text-sm opacity-60 group-open:opacity-0 transition-opacity">Click to expand</span>
                  </summary>
                  <div className="px-6 pb-6 pt-2 border-t border-white/10">
                    <pre className="whitespace-pre-wrap text-sm text-gray-400 bg-black/40 border border-white/5 p-5 rounded-xl overflow-x-auto font-mono max-h-[400px] overflow-y-auto">
                      {documentText}
                    </pre>
                  </div>
                </details>
              </div>

              {/* Chat Section */}
              <div className="lg:col-span-1 h-[700px] flex flex-col bg-[#151413]/60 backdrop-blur-md shadow-2xl rounded-3xl border border-white/10 overflow-hidden">
                <ChatInterface
                  messages={messages}
                  onSendMessage={handleSendMessage}
                  isLoading={isChatLoading}
                  detectedLanguage={chatLanguage}
                />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#0a0a09]"><Loader2 className="h-8 w-8 animate-spin text-primary-500" /></div>}>
      <ChatPageContent />
    </Suspense>
  );
}
