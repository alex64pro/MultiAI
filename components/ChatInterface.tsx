
import React, { useState, useRef, useEffect } from 'react';
import { Message, AIMode, AIModeConfig } from '../types';
import { streamChat, generateImage, runInvestigation, generateSpeech, generateCinematicSlideshow } from '../services/gemini';
import { createVideoFromAssets } from '../services/videoCreator';
import VocalMind from './VocalMind';
import FilePreviewModal from './FilePreviewModal';

const MODES: AIModeConfig[] = [
  { id: 'talkdraft', label: 'TalkDraft', description: 'Chat Inteligente', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg> },
  { id: 'cutscene', label: 'CutScene', description: 'Cine Multimodal', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1-1v14a1 1 0 001 1z" /></svg> },
  { id: 'promptmaster', label: 'PromptMaster', description: 'Ingeniería Prompts', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg> },
  { id: 'visionart', label: 'VisionArt', description: 'Generador Imágenes', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
  { id: 'vocalmind', label: 'VocalMind', description: 'Voz en Vivo', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg> },
  { id: 'investigationprocess', label: 'Investigación', description: 'Deep Search', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg> },
  { id: 'hearsounds', label: 'HearSounds', description: 'Audio TTS', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg> },
  { id: 'codemaster', label: 'CodeMaster', description: 'Expert Coding', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg> }
];

const ChatInterface: React.FC<{ initialMode?: AIMode }> = ({ initialMode = 'talkdraft' }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', content: "Bienvenido a MultiAI. Selecciona un motor y cuéntame tu idea.", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentMode, setCurrentMode] = useState<AIModeConfig>(MODES.find(m => m.id === initialMode) || MODES[0]);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [previewFile, setPreviewFile] = useState<{url: string, type: 'image' | 'video' | 'audio', prompt: string} | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 100);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const prompt = input.trim();
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: prompt, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const modelMsgId = (Date.now() + 1).toString();
    const modelMsg: Message = { id: modelMsgId, role: 'model', content: 'Iniciando proceso...', timestamp: new Date() };
    setMessages(prev => [...prev, modelMsg]);

    try {
      if (currentMode.id === 'visionart') {
        const imageUrl = await generateImage(prompt);
        setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, content: 'Imagen creada con VisionArt.', imageUrl } : m));
      } else if (currentMode.id === 'cutscene') {
        const assets = await generateCinematicSlideshow(prompt, (status) => {
            setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, content: status } : m));
        });
        
        setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, content: 'Codificando video final...' } : m));
        const finalVideoUrl = await createVideoFromAssets(assets.images, assets.audio);
        
        setMessages(prev => prev.map(m => m.id === modelMsgId ? { 
          ...m, 
          content: 'Producción cinemática finalizada. Haz clic en el video para inspeccionar o descargar.', 
          videoUrl: finalVideoUrl 
        } : m));
      } else if (currentMode.id === 'hearsounds') {
        const base64 = await generateSpeech(prompt);
        const audioUrl = `data:audio/wav;base64,${base64}`;
        setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, content: 'Audio sintetizado con éxito.', audioUrl } : m));
      } else if (currentMode.id === 'investigationprocess') {
        const { text, sources } = await runInvestigation([...messages, userMsg]);
        setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, content: text, sources } : m));
      } else {
        let acc = '';
        await streamChat([...messages, userMsg], (chunk) => {
            acc += chunk;
            setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, content: acc } : m));
        }, currentMode.id, true); // Pro model preference enabled
      }
    } catch (error: any) {
      console.error("Interaction Error:", error);
      const errorStr = JSON.stringify(error);
      const isQuota = errorStr.includes('429') || error.message?.includes('429') || errorStr.includes('RESOURCE_EXHAUSTED');
      
      let displayError = "Se produjo un error al procesar tu solicitud.";
      if (isQuota) {
        displayError = "⚠️ Límite de cuota alcanzado. Para no esperar, haz clic en 'Boost Engine' en la barra lateral y vincula tu clave de Google Cloud.";
      } else if (error.message) {
        displayError = error.message;
      }
      
      setMessages(prev => prev.map(m => m.id === modelMsgId ? { 
        ...m, 
        content: displayError
      } : m));
    } finally {
      setIsLoading(false);
    }
  };

  if (currentMode.id === 'vocalmind') return <VocalMind />;

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden relative">
      <FilePreviewModal 
        isOpen={!!previewFile} 
        onClose={() => setPreviewFile(null)} 
        fileUrl={previewFile?.url || ''} 
        fileType={previewFile?.type || 'image'} 
        prompt={previewFile?.prompt || ''}
        onModify={(p) => setInput(p)}
      />

      <div className="absolute top-0 left-0 right-0 p-4 z-40 bg-slate-900/95 backdrop-blur-3xl border-b border-slate-800 flex items-center justify-between shadow-2xl">
        <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/20">{currentMode.icon}</div>
            <div className="flex flex-col">
                <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">{currentMode.label}</h2>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">MultiAI Hub Active</span>
            </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-8 space-y-8 custom-scrollbar scroll-smooth">
        <div className="h-[140px] w-full flex-shrink-0" />

        {messages.map((m, idx) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} group`}>
            <div className={`max-w-[92%] md:max-w-[80%] p-6 rounded-3xl shadow-2xl border transition-all ${
              m.role === 'user' 
                ? 'bg-indigo-600 text-white border-indigo-500 rounded-tr-none' 
                : 'bg-slate-800/80 backdrop-blur-md text-slate-200 border-slate-700/50 rounded-tl-none'
            }`}>
              <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base font-medium">{m.content}</div>
              
              {m.imageUrl && (
                <div onClick={() => setPreviewFile({url: m.imageUrl!, type: 'image', prompt: messages[idx-1].content})} className="mt-5 rounded-2xl overflow-hidden cursor-zoom-in border border-slate-700/50 shadow-inner group/img relative">
                  <div className="absolute inset-0 bg-indigo-600/10 opacity-0 group-hover/img:opacity-100 transition-opacity" />
                  <img src={m.imageUrl} className="w-full h-auto transition-transform group-hover/img:scale-[1.01]" alt="AI Art" />
                </div>
              )}
              
              {m.videoUrl && (
                <div onClick={() => setPreviewFile({url: m.videoUrl!, type: 'video', prompt: messages[idx-1].content})} className="mt-5 rounded-2xl overflow-hidden border border-slate-700/50 shadow-2xl bg-black aspect-video relative flex items-center cursor-pointer group/vid">
                    <video src={m.videoUrl} autoPlay loop muted className="w-full h-full object-cover" />
                </div>
              )}
              
              {m.audioUrl && (
                <div onClick={() => setPreviewFile({url: m.audioUrl!, type: 'audio', prompt: messages[idx-1].content})} className="mt-5 p-4 bg-slate-950/50 rounded-2xl border border-slate-700/50 cursor-pointer hover:bg-slate-900 transition-colors">
                    <audio src={m.audioUrl} controls className="w-full h-10 filter brightness-125 pointer-events-none" />
                </div>
              )}

              {m.sources && m.sources.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-700/50 space-y-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Fuentes:</p>
                    {m.sources.map((s, i) => (
                        <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" className="block text-[11px] text-indigo-400 hover:underline truncate italic">
                            • {s.title}
                        </a>
                    ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800/50 border border-slate-700/30 p-5 rounded-2xl flex items-center space-x-4">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              </div>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Generando...</span>
            </div>
          </div>
        )}

        <div ref={endRef} className="h-[500px] w-full flex-shrink-0" />
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-10 bg-gradient-to-t from-slate-900 via-slate-900/95 to-transparent z-30 pointer-events-none">
        <div className="max-w-5xl mx-auto flex items-end space-x-4 pointer-events-auto">
          
          <div className="relative">
            <button 
              onClick={() => setShowModeMenu(!showModeMenu)} 
              className={`p-5 rounded-2xl border transition-all shadow-2xl hover:scale-105 active:scale-95 ${
                showModeMenu ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              {currentMode.icon}
            </button>
            
            {showModeMenu && (
              <div className="absolute bottom-full mb-5 left-0 w-80 bg-slate-800/98 backdrop-blur-2xl border border-slate-700 rounded-[2.5rem] shadow-[0_25px_60px_rgba(0,0,0,0.6)] overflow-hidden max-h-[500px] overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-bottom-5 duration-300">
                <div className="px-6 py-5 border-b border-slate-700/50 bg-slate-800/50 flex items-center justify-between">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Motor Principal</span>
                </div>
                {MODES.map((mode) => (
                  <button 
                    key={mode.id} 
                    onClick={() => { setCurrentMode(mode); setShowModeMenu(false); }} 
                    className={`w-full text-left px-7 py-5 transition-all hover:bg-indigo-600/15 group ${
                        currentMode.id === mode.id ? 'bg-indigo-600 text-white' : 'text-slate-300'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                        <div className={`p-2.5 rounded-xl ${currentMode.id === mode.id ? 'bg-white/20' : 'bg-slate-700 group-hover:bg-slate-600'}`}>{mode.icon}</div>
                        <div>
                            <div className="font-black text-xs uppercase tracking-tight">{mode.label}</div>
                            <div className={`text-[9px] font-bold ${currentMode.id === mode.id ? 'text-indigo-100' : 'text-slate-500'}`}>{mode.description}</div>
                        </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative flex-1">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder={`Generar en ${currentMode.label}...`}
              className="w-full bg-slate-800/90 backdrop-blur-2xl text-white rounded-[1.8rem] px-7 py-5 pr-16 focus:outline-none border border-slate-700 focus:border-indigo-500 shadow-2xl resize-none max-h-48 transition-all placeholder:text-slate-600 text-base font-medium"
              rows={1}
            />
            <button 
                onClick={handleSend} 
                disabled={!input.trim() || isLoading} 
                className="absolute right-3.5 bottom-3.5 p-3.5 bg-indigo-600 text-white rounded-2xl shadow-lg hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all disabled:bg-slate-700/50 disabled:scale-100 disabled:text-slate-500"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 12h14M12 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
