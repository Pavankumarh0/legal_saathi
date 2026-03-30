'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, X, Loader2, File, FileImage } from 'lucide-react';

interface DocumentUploadProps {
  onFileUploaded: (file: File) => void;
  onTextExtracted: (text: string) => void;
  isProcessing: boolean;
}

const SUPPORTED_FORMATS = {
  // Images
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  // Documents
  'application/pdf': '.pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'text/plain': '.txt',
  'text/csv': '.csv',
  'text/html': '.html',
  'text/markdown': '.md',
};

const ACCEPT_STRING = Object.keys(SUPPORTED_FORMATS).join(',') + ',.doc';

export default function DocumentUpload({
  onFileUploaded,
  onTextExtracted,
  isProcessing,
}: DocumentUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    type: string;
    preview?: string;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.size > 20 * 1024 * 1024) {
      alert('File size must be less than 20MB');
      return;
    }

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedFile({
          name: file.name,
          type: file.type,
          preview: e.target?.result as string,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedFile({
        name: file.name,
        type: file.type,
      });
    }
    onFileUploaded(file);
  };

  const handlePasteSubmit = () => {
    if (pastedText.trim()) {
      onTextExtracted(pastedText.trim());
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return <FileImage className="w-10 h-10 text-primary-400" />;
    }
    if (type === 'application/pdf') {
      return <File className="w-10 h-10 text-red-400" />;
    }
    if (type.includes('word') || type.includes('document')) {
      return <FileText className="w-10 h-10 text-primary-500" />;
    }
    return <FileText className="w-10 h-10 text-gray-400" />;
  };

  const getFileExtension = (name: string) => {
    return name.split('.').pop()?.toUpperCase() || 'FILE';
  };

  return (
    <div className="w-full">
      {/* Tab Switcher */}
      <div className="flex bg-black/40 rounded-2xl p-1.5 mb-8 border border-white/5 backdrop-blur-md">
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
            activeTab === 'upload'
              ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
              : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <Upload className="w-4 h-4" />
          Upload File
        </button>
        <button
          onClick={() => setActiveTab('paste')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
            activeTab === 'paste'
              ? 'bg-primary-600/20 text-primary-300 border border-primary-500/30'
              : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
          }`}
        >
          <FileText className="w-4 h-4" />
          Paste Text
        </button>
      </div>

      {/* Upload Tab */}
      {activeTab === 'upload' && (
        <div className="animate-in fade-in duration-300">
          {selectedFile ? (
            <div className="relative border border-white/10 bg-white/5 backdrop-blur-xl rounded-2xl p-6 shadow-xl">
              {selectedFile.preview ? (
                <div className="relative rounded-xl overflow-hidden border border-white/10">
                  <img
                    src={selectedFile.preview}
                    alt="Selected document"
                    className="w-full max-h-80 object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                </div>
              ) : (
                <div className="flex items-center gap-5 p-5 bg-black/40 border border-white/5 rounded-xl">
                  {getFileIcon(selectedFile.type)}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white text-lg truncate mb-1">
                      {selectedFile.name}
                    </p>
                    <p className="text-sm text-primary-400/80 tracking-wide font-light">
                      {getFileExtension(selectedFile.name)} DOCUMENT
                    </p>
                  </div>
                </div>
              )}

              <button
                onClick={clearFile}
                disabled={isProcessing}
                className="absolute -top-3 -right-3 p-2 bg-[#2a1c12] border border-primary-500/30 rounded-full shadow-xl hover:bg-[#3a2618] transition-colors disabled:opacity-50 z-10"
              >
                <X className="w-4 h-4 text-primary-300" />
              </button>

              {isProcessing && (
                <div className="absolute inset-0 bg-brand-dark/80 backdrop-blur-sm flex items-center justify-center rounded-2xl z-20">
                  <div className="flex flex-col items-center gap-4 text-primary-400">
                    <Loader2 className="w-10 h-10 animate-spin" />
                    <div className="text-center">
                      <span className="font-medium text-white block text-lg mb-1">Processing document...</span>
                      <span className="text-sm text-gray-400 font-light">
                        Extracting text and analyzing
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-16 text-center cursor-pointer transition-all duration-300 ${
                isDragging
                  ? 'border-primary-500 bg-primary-900/20 scale-[1.02]'
                  : 'border-white/10 bg-white/5 hover:border-primary-500/50 hover:bg-white/10'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPT_STRING}
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="w-20 h-20 bg-primary-900/30 border border-primary-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Upload className="w-10 h-10 text-primary-400" />
              </div>
              <h3 className="text-xl font-medium text-white mb-3">
                Drop your document here
              </h3>
              <p className="text-gray-400 mb-6 font-light">
                or click to browse from your device
              </p>
              <div className="flex flex-wrap justify-center gap-2 text-xs font-medium tracking-wider">
                {['PDF', 'DOCX', 'TXT', 'JPG', 'PNG', 'CSV'].map(ext => (
                   <span key={ext} className="px-3 py-1.5 bg-black/40 border border-white/5 rounded-md text-gray-400">{ext}</span>
                ))}
              </div>
              <p className="text-xs text-primary-500/60 mt-6 font-medium tracking-widest uppercase">
                Max file size: 20MB
              </p>
            </div>
          )}
        </div>
      )}

      {/* Paste Tab */}
      {activeTab === 'paste' && (
        <div className="animate-in fade-in duration-300">
          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="Paste your legal document text here..."
            className="w-full h-72 p-6 bg-black/40 border border-white/10 rounded-2xl resize-none text-gray-300 placeholder:text-gray-600 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all custom-scrollbar"
          />
          <button
            onClick={handlePasteSubmit}
            disabled={!pastedText.trim() || isProcessing}
            className="w-full mt-6 py-4 bg-[#3a2818] border border-[#5c4026] text-white rounded-xl font-medium hover:bg-[#4a3420] disabled:bg-white/5 disabled:border-transparent disabled:text-gray-500 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 shadow-lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-primary-400" />
                <span className="tracking-wide">PROCESSING...</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(212,175,132,0.8)]"></span>
                <span className="tracking-wide text-sm">ANALYZE TEXT</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
