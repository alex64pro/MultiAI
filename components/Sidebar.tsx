
import React, { useState, useEffect } from 'react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  setView: (view: AppView) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView }) => {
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

  const navItems = [
    { id: 'dashboard' as AppView, label: 'Dashboard', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2h-2a2 2 0 01-2-2V6z" /></svg>
    )},
    { id: 'newchat' as AppView, label: 'New Chat', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
    )},
  ];

  return (
    <div className="w-64 bg-slate-950 h-screen flex flex-col border-r border-slate-800 transition-all duration-300">
      <div className="p-6 flex items-center space-x-3">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <span className="text-white font-bold text-xl">M</span>
        </div>
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">MultiAI</h1>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              currentView === item.id 
                ? 'bg-slate-800 text-white shadow-inner' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <span className={`${currentView === item.id ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-400'}`}>
              {item.icon}
            </span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 space-y-4">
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
            <p className="text-[8px] opacity-60">{isBoosted ? 'High Performance Active' : 'Remove Quota Limits'}</p>
          </div>
        </button>

        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-800">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1 text-center">System Online</p>
            <div className="flex items-center justify-center space-x-2">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-[11px] text-emerald-400 font-bold uppercase tracking-tighter">MultiAI Engine v4.1</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
