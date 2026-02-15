
import React, { useState, useEffect } from 'react';
import { AppView, ChatSession } from '../types';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
  chats: ChatSession[];
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onNewChat: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  setView, 
  chats, 
  activeChatId, 
  onSelectChat, 
  onDeleteChat,
  onNewChat 
}) => {
  const [isBoosted, setIsBoosted] = useState(false);

  useEffect(() => {
    const checkKey = async () => {
      if ((window as any).aistudio?.hasSelectedApiKey) {
        const has = await (window as any).aistudio.hasSelectedApiKey();
        setIsBoosted(has);
      }
    };
    checkKey();
    const interval = setInterval(checkKey, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleBoost = async () => {
    if ((window as any).aistudio?.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
      setIsBoosted(true);
    }
  };

  return (
    <div className="w-72 bg-slate-950 h-screen flex flex-col border-r border-slate-800 transition-all duration-300">
      <div className="p-6 flex items-center space-x-3 flex-shrink-0">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <span className="text-white font-bold text-xl">M</span>
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">MultiAI</h1>
      </div>

      <nav className="px-4 space-y-1 flex-shrink-0">
        <button
          onClick={() => setView('dashboard')}
          className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
            currentView === 'dashboard' 
              ? 'bg-slate-800 text-white shadow-inner' 
              : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
          }`}
        >
          <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z" /></svg>
          <span className="font-bold text-sm uppercase tracking-wider">Dashboard</span>
        </button>
        <button
          onClick={onNewChat}
          className="w-full flex items-center space-x-3 px-4 py-4 mt-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20 transition-all active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
          <span className="font-bold text-sm uppercase tracking-widest">Nuevo Chat</span>
        </button>
      </nav>

      <div className="flex-1 mt-6 px-4 overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-2 mb-3">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Historial Reciente</span>
          <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full font-bold">{chats.length}</span>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-1">
          {chats.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest leading-relaxed">No hay chats previos.</p>
            </div>
          ) : (
            chats.map((chat) => (
              <div 
                key={chat.id}
                className={`group relative rounded-xl border transition-all duration-200 ${
                  activeChatId === chat.id 
                    ? 'bg-slate-800 border-indigo-500/30 text-white' 
                    : 'bg-transparent border-transparent text-slate-400 hover:bg-slate-900 hover:border-slate-800 hover:text-slate-200'
                }`}
              >
                <button
                  onClick={() => onSelectChat(chat.id)}
                  className="w-full text-left px-4 py-3 flex flex-col pr-10"
                >
                  <span className="text-xs font-bold truncate mb-1">{chat.title}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-[8px] font-black uppercase text-indigo-400 tracking-tighter">{chat.mode}</span>
                    <span className="text-[8px] text-slate-600">•</span>
                    <span className="text-[8px] text-slate-600">{chat.createdAt.toLocaleDateString()}</span>
                  </div>
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  title="Borrar Chat"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="p-6 space-y-4 flex-shrink-0 border-t border-slate-900/50">
        <button 
          onClick={handleBoost}
          className={`w-full p-4 rounded-2xl border transition-all flex flex-col items-center justify-center space-y-2 group relative overflow-hidden ${
            isBoosted 
              ? 'bg-indigo-600/10 border-indigo-500/50 text-indigo-400' 
              : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-indigo-500/50'
          }`}
        >
          {isBoosted && <div className="absolute inset-0 bg-indigo-500/5 animate-pulse pointer-events-none"></div>}
          <svg className={`w-6 h-6 ${isBoosted ? 'text-indigo-400' : 'text-slate-600 group-hover:text-indigo-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <div className="text-center">
            <p className="text-[10px] font-black uppercase tracking-widest">{isBoosted ? 'Engine Boosted' : 'Boost Engine'}</p>
            <p className="text-[8px] opacity-60">{isBoosted ? 'Capacidad Máxima' : 'Remover Límites'}</p>
          </div>
        </button>

        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
            <div className="flex items-center justify-center space-x-2">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-[11px] text-emerald-400 font-bold uppercase tracking-tighter">MultiAI Engine v4.2</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
