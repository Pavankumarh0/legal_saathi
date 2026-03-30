'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, FileText, Bot, MessageSquare } from 'lucide-react';
import DocumentUpload from '@/components/DocumentUpload';
import AnalysisResult from '@/components/AnalysisResult';
import { uploadDocument, extractTextFromImage, analyzeDocument } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';

export default function StartPage() {
  const { t, language } = useLanguage();
  const [viewState, setViewState] = useState<'selection' | 'upload' | 'analyzing' | 'results'>('selection');
  const [isProcessing, setIsProcessing] = useState(false);
  const [documentText, setDocumentText] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [translatedAnalysis, setTranslatedAnalysis] = useState<Record<string, string>>({});
  const [currentLanguage, setCurrentLanguage] = useState<'en' | 'hi' | 'kn'>('en');
  const [isTranslating, setIsTranslating] = useState(false);

  // Re-sync with language context
  useState(() => {
    if (language.code === 'en' || language.code === 'hi' || language.code === 'kn') {
      setCurrentLanguage(language.code as 'en' | 'hi' | 'kn');
    }
  });

  const processText = async (text: string) => {
    setViewState('analyzing');
    setIsProcessing(false);
    try {
      const result = await analyzeDocument(text, 'en');
      const analysisText = typeof result === 'string' ? result : (result as any).analysis || '';
      if (!analysisText) throw new Error('Empty response');

      setAnalysis(analysisText);
      const initialTranslations: Record<string, string> = { en: analysisText };
      
      if (currentLanguage !== 'en') {
        setIsTranslating(true);
        try {
          const { translateAnalysis } = await import('@/lib/api');
          const translated = await translateAnalysis(analysisText, currentLanguage);
          initialTranslations[currentLanguage] = translated;
        } catch (err) {
          console.error('Failed to translate initially:', err);
        }
        setIsTranslating(false);
      }

      setTranslatedAnalysis(initialTranslations);
      setViewState('results');
    } catch (error) {
      console.error('Analysis Error:', error);
      alert('Failed to analyze document. Please try again.');
      setViewState('upload');
    }
  };

  const handleFileUploaded = async (file: File) => {
    setIsProcessing(true);
    try {
      const isImage = file.type.startsWith('image/');
      let text = '';
      if (isImage) {
        const result = await extractTextFromImage(file);
        text = result.text;
      } else {
        const result = await uploadDocument(file);
        text = result.text;
      }
      
      if (!text) throw new Error('Could not extract text');
      
      setDocumentText(text);
      await processText(text);
    } catch (error) {
      console.error('Upload Error:', error);
      alert('Failed to process file');
      setIsProcessing(false);
      setViewState('upload');
    }
  };

  const handleTextExtracted = async (text: string) => {
    setDocumentText(text);
    await processText(text);
  };

  const handleLanguageChange = async (lang: 'en' | 'hi' | 'kn') => {
    setCurrentLanguage(lang);
    if (lang === 'en' || translatedAnalysis[lang]) return;

    setIsTranslating(true);
    try {
      const { translateAnalysis } = await import('@/lib/api');
      const translated = await translateAnalysis(analysis, lang);
      setTranslatedAnalysis((prev) => ({ ...prev, [lang]: translated }));
    } catch (error) {
      console.error('Translation Error:', error);
      alert('Failed to translate.');
    } finally {
      setIsTranslating(false);
    }
  };

  const currentAnalysis = translatedAnalysis[currentLanguage] || analysis;

  return (
    <div className="relative w-full min-h-screen bg-[#0a0a09] flex flex-col items-center overflow-x-hidden pt-16 selection:bg-primary-500/30">
      {/* Background glowing orb - matching the Moon UI but in light brown */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed top-0 inset-x-0 h-64 bg-gradient-to-b from-[#151413] to-transparent pointer-events-none" />
      
      {/* Navbar/Back button */}
      <div className="absolute top-6 left-6 md:top-10 md:left-10 z-20">
        <Link href="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-all bg-white/5 hover:bg-white/10 backdrop-blur-md px-5 py-2.5 rounded-full border border-white/10 shadow-lg">
          <ArrowLeft className="w-4 h-4" />
          <span className="font-medium text-sm tracking-wide">BACK TO HOME</span>
        </Link>
      </div>

      <div className="flex-1 w-full max-w-5xl flex flex-col items-center justify-start relative z-10 px-4 mt-8 pb-24">
        {/* Header */}
        <div className="text-center mb-10 w-full animate-in fade-in slide-in-from-top-4 duration-700">
          <h1 className="text-4xl md:text-5xl font-medium text-white mb-4 tracking-tight drop-shadow-sm">
            Legal Saathi AI
          </h1>
          <p className="text-lg md:text-xl text-gray-400 font-light max-w-2xl mx-auto min-h-[56px]">
            {viewState === 'selection' 
              ? "Select an option below to securely analyze your legal document."
              : "Upload your legal document or paste the text below to instantly reveal risks, summaries, and simplified advice."}
          </p>
        </div>

        {/* Dynamic Card Container - Replaces Chat Input */}
        <div className="w-full bg-[#151413]/60 backdrop-blur-2xl rounded-3xl border border-white/10 shadow-2xl p-6 md:p-10 transition-all duration-500 min-h-[400px]">
          
          {viewState === 'selection' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full h-full flex flex-col items-center justify-center gap-8 py-4">
              
              {/* ChatGPT-style Global Input */}
              <div className="w-full max-w-3xl mb-4 relative z-20">
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (documentText.trim()) {
                      window.location.href = `/chat?q=${encodeURIComponent(documentText.trim())}`;
                    }
                  }}
                  className="relative flex items-center bg-[#1a1a1c] border border-white/10 hover:border-white/20 focus-within:border-primary-500/50 rounded-2xl shadow-xl transition-all duration-300"
                >
                  <input 
                    type="text" 
                    value={documentText}
                    onChange={(e) => setDocumentText(e.target.value)}
                    placeholder="Ask Legal Saathi anything, or upload a document..." 
                    className="w-full bg-transparent text-white placeholder-gray-500 px-6 py-5 outline-none rounded-2xl text-lg"
                  />
                  <button 
                    type="submit"
                    disabled={!documentText.trim()}
                    className="absolute right-4 p-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:hover:bg-primary-600 text-white rounded-xl transition-colors"
                  >
                    <MessageSquare className="w-5 h-5" />
                  </button>
                </form>
                <div className="mt-4 flex gap-3 text-sm text-gray-400 justify-center">
                  <span className="flex items-center gap-1.5"><FileText className="w-4 h-4"/> Draft a contract</span>
                  <span className="flex items-center gap-1.5"><Bot className="w-4 h-4"/> Find legal risks</span>
                </div>
              </div>

              <div className="flex items-center gap-4 w-full max-w-3xl mb-2">
                <div className="h-px bg-white/5 flex-1"></div>
                <span className="text-xs text-gray-500 font-medium tracking-widest uppercase">Or choose an option</span>
                <div className="h-px bg-white/5 flex-1"></div>
              </div>

              <div className="flex flex-col md:flex-row gap-6 w-full max-w-3xl">
                <button
                  onClick={() => setViewState('upload')}
                  className="flex-1 group relative p-6 bg-black/40 border border-white/5 hover:border-primary-500/50 rounded-2xl transition-all duration-300 hover:bg-primary-500/5 flex flex-col items-center text-center shadow-lg hover:shadow-primary-500/10"
                >
                  <div className="w-14 h-14 rounded-full bg-primary-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <FileText className="w-6 h-6 text-primary-400" />
                  </div>
                  <h3 className="text-lg font-medium text-white mb-2 tracking-wide">Translate & Explain</h3>
                  <p className="text-gray-400 text-xs leading-relaxed">Upload a document to get a simplified summary, find risks, and translate into regional languages.</p>
                </button>
                
                <Link
                  href="/chat"
                  className="flex-1 group relative p-6 bg-black/40 border border-white/5 hover:border-blue-500/50 rounded-2xl transition-all duration-300 hover:bg-blue-500/5 flex flex-col items-center text-center shadow-lg hover:shadow-blue-500/10"
                >
                  <div className="w-14 h-14 rounded-full bg-blue-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <MessageSquare className="w-6 h-6 text-blue-400" />
                  </div>
                  <h3 className="text-lg font-medium text-white mb-2 tracking-wide">Talk with Bot</h3>
                  <p className="text-gray-400 text-xs leading-relaxed">Upload a document and start an interactive voice/text bot conversation about the document.</p>
                </Link>
              </div>
            </div>
          )}

          {viewState === 'upload' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full h-full flex flex-col items-center justify-center">
              <div className="w-full flex justify-start mb-6">
                <button onClick={() => setViewState('selection')} className="text-gray-400 hover:text-white flex items-center gap-2 text-sm transition-colors">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Options
                </button>
              </div>
              <DocumentUpload
                onTextExtracted={handleTextExtracted}
                onFileUploaded={handleFileUploaded}
                isProcessing={isProcessing}
              />
            </div>
          )}

          {viewState === 'analyzing' && (
            <div className="flex flex-col items-center justify-center h-[400px] animate-in fade-in zoom-in-95 duration-500">
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-primary-500/20 blur-xl rounded-full animate-pulse"></div>
                <div className="w-24 h-24 border-4 border-primary-900/30 rounded-full animate-spin border-t-primary-500 relative z-10 bg-[#151413] flex items-center justify-center shadow-[0_0_30px_rgba(212,175,132,0.1)]">
                   <FileText className="w-8 h-8 text-primary-400" />
                </div>
              </div>
              <h2 className="text-2xl font-medium text-white mb-3 tracking-wide drop-shadow-sm">
                Analyzing Your Document...
              </h2>
              <p className="text-primary-400/80 font-light text-center max-w-md">
                Our AI is extracting key clauses, identifying hidden risks, and preparing a simplified summary.
              </p>
            </div>
          )}

          {viewState === 'results' && (
            <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-8 w-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6">
                <div>
                  <h2 className="text-2xl font-medium text-white tracking-wide">Analysis Complete</h2>
                  <p className="text-gray-400 text-sm mt-1">Review your simplified document breakdown</p>
                </div>
                <button 
                  onClick={() => {
                    setViewState('upload');
                    setDocumentText('');
                    setAnalysis('');
                  }}
                  className="px-5 py-2.5 bg-primary-600/10 hover:bg-primary-600/20 border border-primary-500/30 rounded-full text-sm font-medium tracking-wide text-primary-300 transition-all shadow-lg hover:shadow-primary-500/20"
                >
                  UPLOAD ANOTHER
                </button>
              </div>
              
              <div className="w-full">
                 <AnalysisResult
                  analysis={currentAnalysis}
                  language={currentLanguage}
                  onLanguageChange={handleLanguageChange}
                  isTranslating={isTranslating}
                 />
              </div>
              
              <details className="group bg-black/40 rounded-2xl border border-white/5 overflow-hidden transition-all duration-300 mt-8">
                <summary className="px-6 py-5 cursor-pointer font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors list-none flex justify-between items-center bg-white/[0.02]">
                  <span className="tracking-wide">VIEW ORIGINAL DOCUMENT TEXT</span>
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-open:rotate-180 transition-transform duration-300">
                    <span className="text-primary-400">▼</span>
                  </div>
                </summary>
                <div className="px-6 pb-6 pt-2">
                  <pre className="whitespace-pre-wrap text-sm text-gray-400 p-6 rounded-xl bg-black/60 border border-white/5 max-h-96 overflow-y-auto custom-scrollbar font-mono leading-relaxed">
                    {documentText}
                  </pre>
                </div>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
