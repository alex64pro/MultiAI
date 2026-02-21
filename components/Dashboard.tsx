
import React from 'react';
import { AppView, AIMode } from '../types';

interface DashboardProps {
  setView: (view: AppView) => void;
  setMode: (mode: AIMode) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setView, setMode }) => {
  const cards = [
    {
      title: 'TalkDraft',
      desc: 'Asistente de texto inteligente, creativo y emocional.',
      mode: 'talkdraft' as AIMode,
      color: 'indigo',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
    },
    {
      title: 'DimensionalCraft',
      desc: 'Genera modelos 3D interactivos y escenas espaciales.',
      mode: 'dimensionalcraft' as AIMode,
      color: 'pink',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
    },
    {
      title: 'InvestigationProcess',
      desc: 'Investigación web rigurosa con razonamiento avanzado.',
      mode: 'investigationprocess' as AIMode,
      color: 'cyan',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
    },
    {
      title: 'VocalMind',
      desc: 'Conversación de voz fluida y humana en tiempo real.',
      mode: 'vocalmind' as AIMode,
      color: 'rose',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
    },
    {
      title: 'VisionArt',
      desc: 'Genera obras maestras visuales a partir de descripciones.',
      mode: 'visionart' as AIMode,
      color: 'purple',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
    },
    {
      title: 'CutScene',
      desc: 'Director de cine IA para generar videos cinematográficos.',
      mode: 'cutscene' as AIMode,
      color: 'amber',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
    },
    {
      title: 'HearSounds',
      desc: 'Diseño sonoro, síntesis vocal y creación musical.',
      mode: 'hearsounds' as AIMode,
      color: 'blue',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>
    },
    {
      title: 'CodeMaster',
      desc: 'Arquitecto experto para desarrollo de software.',
      mode: 'codemaster' as AIMode,
      color: 'emerald',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
    },
    {
      title: 'PromptMaster',
      desc: 'Ingeniería avanzada para optimizar instrucciones IA.',
      mode: 'promptmaster' as AIMode,
      color: 'orange',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
    },
    {
      title: 'WebCraft',
      desc: 'Diseña y despliega sitios web modernos e interactivos.',
      mode: 'webcraft' as AIMode,
      color: 'blue',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
    },
    {
      title: 'SlidesMaster',
      desc: 'Crea presentaciones profesionales y dinámicas al instante.',
      mode: 'slidesmaster' as AIMode,
      color: 'rose',
      icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>
    }
  ];

  return (
    <div className="flex flex-col h-full bg-slate-900 p-8 md:p-12 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto space-y-12 w-full pt-10 pb-20">
        <div className="text-center space-y-4">
          <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tighter">
            MultiAI <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-500 to-indigo-300">Hub</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto font-medium">Potencia multimodal ilimitada. Elige un motor y revoluciona tu flujo de trabajo.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cards.map(card => (
            <button
              key={card.title}
              onClick={() => { setMode(card.mode); setView('newchat'); }}
              className="group text-left bg-slate-800/20 hover:bg-slate-800/50 border border-slate-700/30 p-8 rounded-[2.5rem] transition-all hover:scale-[1.02] active:scale-95 flex flex-col h-full shadow-lg hover:shadow-indigo-500/10"
            >
              <div className={`mb-6 p-5 rounded-3xl bg-slate-900 shadow-2xl inline-block group-hover:scale-110 transition-transform ${
                card.color === 'indigo' ? 'text-indigo-400' : 
                card.color === 'emerald' ? 'text-emerald-400' :
                card.color === 'purple' ? 'text-purple-400' : 
                card.color === 'rose' ? 'text-rose-400' :
                card.color === 'cyan' ? 'text-cyan-400' :
                card.color === 'orange' ? 'text-orange-400' :
                card.color === 'pink' ? 'text-pink-400' :
                'text-amber-400'
              }`}>
                {card.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-3 tracking-tight">{card.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-medium">{card.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
