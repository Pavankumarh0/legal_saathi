'use client';

import { Scale, Plus, MessageSquare, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import logoImg from '@/public/images/legalSaathiLogo.png';

interface ChatSession {
  id: string;
  title: string;
  timestamp: Date;
}

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewSession: () => void;
  onDeleteSession: (id: string) => void;
}

export default function ChatSidebar({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
}: ChatSidebarProps) {
  return (
    <aside className="w-72 bg-[#050505] text-white flex flex-col h-full border-r border-white/5 z-20">
      {/* Logo */}
      <div className="p-5 border-b border-white/5">
        <Link href="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 flex items-center justify-center">
            <Image src={logoImg} alt="Legal Saathi Logo" width={40} height={40} className="object-contain rounded-xl" />
          </div>
          <span className="text-xl font-medium tracking-wide">Legal Saathi</span>
        </Link>
      </div>

      {/* New Document Button */}
      <div className="p-4">
        <button
          onClick={onNewSession}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white/5 hover:bg-primary-500/20 border border-white/10 hover:border-primary-500/50 text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-primary-500/10 group"
        >
          <Plus className="w-5 h-5 text-gray-400 group-hover:text-primary-400 transition-colors" />
          <span className="tracking-wide">New Document</span>
        </button>
      </div>

      {/* Session List */}
      <div className="flex-1 overflow-y-auto px-3 custom-scrollbar mt-2">
        <div className="text-[11px] font-semibold text-gray-500 tracking-wider uppercase px-3 mb-3">
          Recent Documents
        </div>
        <div className="space-y-1.5">
          {sessions.length === 0 ? (
            <div className="text-gray-600 text-sm text-center py-8 font-light">
              No documents yet
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                className={`group flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all border ${
                  activeSessionId === session.id
                    ? 'bg-primary-500/10 border-primary-500/30 shadow-[0_0_10px_rgba(212,175,132,0.05)]'
                    : 'bg-transparent border-transparent hover:bg-white/5 hover:border-white/10'
                }`}
                onClick={() => onSelectSession(session.id)}
              >
                <MessageSquare className={`w-4 h-4 flex-shrink-0 transition-colors ${
                  activeSessionId === session.id ? 'text-primary-400' : 'text-gray-500 group-hover:text-gray-300'
                }`} />
                <span className={`flex-1 text-sm truncate transition-colors ${
                  activeSessionId === session.id ? 'text-primary-100 font-medium' : 'text-gray-400 group-hover:text-gray-200'
                }`}>
                  {session.title}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 text-gray-500 hover:text-red-400 rounded-lg transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-5 border-t border-white/5 text-xs text-gray-500 font-light flex flex-col gap-1">
        <div className="flex items-center gap-2 text-primary-400/60 mb-2">
          <Scale className="w-3.5 h-3.5" />
          <span className="tracking-widest uppercase text-[10px] font-semibold">Secure</span>
        </div>
        <p>All processing is private.</p>
        <p>Your documents are never stored.</p>
      </div>
    </aside>
  );
}
