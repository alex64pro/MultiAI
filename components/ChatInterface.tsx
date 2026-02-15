
import React, { useState, useRef, useEffect } from 'react';
import { Message, AIMode, AIModeConfig, ModeOptionsGroup, ChatSession } from '../types';
import { streamChat, generateImage, runInvestigation, generateSpeech, generateCinematicSlideshow } from '../services/gemini';
import { createVideoFromAssets } from '../services/videoCreator';
import VocalMind from './VocalMind';
import FilePreviewModal from './FilePreviewModal';

const MODES: AIModeConfig[] = [
  { id: 'talkdraft', label: 'TalkDraft', description: 'Chat Emocional y Creativo', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg> },
  { id: 'investigationprocess', label: 'InvestigationProcess', description: 'Investigación Web Profunda', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg> },
  { id: 'codemaster', label: 'CodeMaster', description: 'Arquitecto de Software', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg> },
  { id: 'hearsounds', label: 'HearSounds', description: 'Audio y Música Instrumental', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg> },
  { id: 'cutscene', label: 'CutScene', description: 'Director Cinematográfico', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1-1v14a1 1 0 001 1z" /></svg> },
  { id: 'visionart', label: 'VisionArt', description: 'Generador de Arte Visual', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
  { id: 'vocalmind', label: 'VocalMind', description: 'Voz Live en Tiempo Real', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg> },
  { id: 'promptmaster', label: 'PromptMaster', description: 'Ingeniería de Instrucciones', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg> }
];

const PRESETS: ModeOptionsGroup[] = [
  {
    modeId: 'talkdraft',
    title: 'Personalidad',
    options: [
      { id: 'creativo', label: 'Creativo', value: 'Muy creativo y poético' },
      { id: 'sarcastico', label: 'Sarcástico', value: 'Irónico y mordaz' },
      { id: 'empatico', label: 'Empático', value: 'Cercano y amable' },
      { id: 'profesional', label: 'Profesional', value: 'Ejecutivo y serio' },
      { id: 'custom', label: '✨ Custom', value: 'Custom' }
    ]
  },
  {
    modeId: 'codemaster',
    title: 'Stack Tecnológico',
    options: [
      { id: 'js', label: 'JavaScript/React', value: 'especialista en JS/React' },
      { id: 'py', label: 'Python/IA', value: 'especialista en IA y Data Science' },
      { id: 'rs', label: 'Rust/Backend', value: 'especialista en memoria segura' },
      { id: 'custom', label: '✨ Custom', value: 'Custom' }
    ]
  },
  {
    modeId: 'hearsounds',
    title: 'Tipo de Audio',
    options: [
      { id: 'music', label: '🎵 Música y Ambiente', value: 'Charon' },
      { id: 'male', label: '👨 Voz Masculina', value: 'Fenrir' },
      { id: 'female', label: '👩 Voz Femenina', value: 'Kore' },
      { id: 'custom', label: '✨ Custom', value: 'Charon' }
    ]
  },
  {
    modeId: 'investigationprocess',
    title: 'Análisis',
    options: [
      { id: 'news', label: 'Noticias', value: 'Noticias actuales' },
      { id: 'tech', label: 'Tecnología', value: 'Análisis técnico' },
      { id: 'custom', label: '✨ Custom', value: 'Custom' }
    ]
  }
];

interface ChatInterfaceProps {
  activeChat: ChatSession;
  onUpdateMessages: (messages: Message[], title?: string) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ activeChat, onUpdateMessages }) => {
  const [messages, setMessages] = useState<Message[]>(activeChat.messages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentMode, setCurrentMode] = useState<AIModeConfig>(MODES.find(m => m.id === activeChat.mode) || MODES[0]);
  const [showModeMenu, setShowModeMenu] = useState(false);
  const [showPresetMenu, setShowPresetMenu] = useState(false);
  const [activePreset, setActivePreset] = useState<string>('');
  const [previewFile, setPreviewFile] = useState<{url: string, type: 'image' | 'video' | 'audio', prompt: string} | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Sync when activeChat changes (e.g., selecting a chat from sidebar)
  useEffect(() => {
    setMessages(activeChat.messages);
    setCurrentMode(MODES.find(m => m.id === activeChat.mode) || MODES[0]);
  }, [activeChat.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const prompt = input.trim();
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: prompt, timestamp: new Date() };
    
    // Determine if we need to update the title (first message)
    const isFirstMessage = messages.length === 0;
    const newTitle = isFirstMessage ? (prompt.length > 30 ? prompt.substring(0, 30) + '...' : prompt) : undefined;

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    onUpdateMessages(newMessages, newTitle);

    setInput('');
    setIsLoading(true);

    const modelMsgId = (Date.now() + 1).toString();
    const modelMsg: Message = { id: modelMsgId, role: 'model', content: 'Procesando...', timestamp: new Date() };
    
    // Add temporary model message
    const withModelPlaceholder = [...newMessages, modelMsg];
    setMessages(withModelPlaceholder);

    try {
      const presetVal = PRESETS.find(p => p.modeId === currentMode.id)?.options.find(o => o.label === activePreset)?.value || 'Default';

      if (currentMode.id === 'visionart') {
        const imageUrl = await generateImage(prompt);
        const finalMsgs = withModelPlaceholder.map(m => m.id === modelMsgId ? { ...m, content: 'Arte generado.', imageUrl } : m);
        setMessages(finalMsgs);
        onUpdateMessages(finalMsgs);
      } else if (currentMode.id === 'cutscene') {
        const assets = await generateCinematicSlideshow(prompt, (s) => setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, content: s } : m)));
        const videoUrl = await createVideoFromAssets(assets.images, assets.audio);
        const finalMsgs = withModelPlaceholder.map(m => m.id === modelMsgId ? { ...m, content: 'Video producido.', videoUrl } : m);
        setMessages(finalMsgs);
        onUpdateMessages(finalMsgs);
      } else if (currentMode.id === 'hearsounds') {
        const audioBase64 = await generateSpeech(prompt, presetVal === 'Custom' ? 'Charon' : presetVal);
        const audioUrl = `data:audio/wav;base64,${audioBase64}`;
        const finalMsgs = withModelPlaceholder.map(m => m.id === modelMsgId ? { ...m, content: 'Audio/Música generado.', audioUrl } : m);
        setMessages(finalMsgs);
        onUpdateMessages(finalMsgs);
      } else if (currentMode.id === 'investigationprocess') {
        const { text, sources } = await runInvestigation([...newMessages]);
        const finalMsgs = withModelPlaceholder.map(m => m.id === modelMsgId ? { ...m, content: text, sources } : m);
        setMessages(finalMsgs);
        onUpdateMessages(finalMsgs);
      } else {
        let acc = '';
        await streamChat([...newMessages], (chunk) => {
            acc += chunk;
            setMessages(prev => prev.map(m => m.id === modelMsgId ? { ...m, content: acc } : m));
        }, currentMode.id, presetVal);
        
        // At the end of stream, update global state
        setMessages(prev => {
          onUpdateMessages(prev);
          return prev;
        });
      }
    } catch (error: any) {
      const errorMsgs = withModelPlaceholder.map(m => m.id === modelMsgId ? { ...m, content: `⚠️ Error: ${error.message}` } : m);
      setMessages(errorMsgs);
      onUpdateMessages(errorMsgs);
    } finally {
      setIsLoading(false);
    }
  };

  if (currentMode.id === 'vocalmind') return <VocalMind />;

  const currentPresetGroup = PRESETS.find(p => p.modeId === currentMode.id);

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
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white shadow-lg">{currentMode.icon}</div>
            <div className="flex flex-col">
                <h2 className="text-xs font-black text-white uppercase tracking-[0.2em]">{currentMode.label}</h2>
                <span className="text-[9px] text-indigo-400 font-bold uppercase">{activePreset || 'Engine Active'}</span>
            </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-8 space-y-8 custom-scrollbar pt-24 pb-48">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-20">
             <div className="p-10 bg-slate-800 rounded-full">{currentMode.icon}</div>
             <p className="text-xs font-bold uppercase tracking-widest">Motor {currentMode.label} Listo</p>
          </div>
        )}
        {messages.map((m, idx) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`max-w-[92%] md:max-w-[80%] p-6 rounded-3xl shadow-2xl border ${
              m.role === 'user' ? 'bg-indigo-600 text-white border-indigo-500 rounded-tr-none' : 'bg-slate-800 text-slate-200 border-slate-700/50 rounded-tl-none'
            }`}>
              <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-base font-medium prose prose-invert max-w-none">{m.content}</div>
              {m.imageUrl && <img src={m.imageUrl} onClick={() => setPreviewFile({url: m.imageUrl!, type: 'image', prompt: messages[idx-1]?.content || ''})} className="mt-5 rounded-2xl cursor-pointer hover:scale-[1.01] transition-transform border border-slate-700/50" alt="AI Art" />}
              {m.videoUrl && <video src={m.videoUrl} onClick={() => setPreviewFile({url: m.videoUrl!, type: 'video', prompt: messages[idx-1]?.content || ''})} autoPlay loop muted className="mt-5 rounded-2xl w-full cursor-pointer shadow-lg" />}
              {m.audioUrl && <audio src={m.audioUrl} controls className="mt-5 w-full filter brightness-110 saturate-150" />}
              {m.sources && m.sources.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-700/50 space-y-1">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fuentes:</p>
                    {m.sources.map((s, i) => <a key={i} href={s.uri} target="_blank" rel="noopener noreferrer" className="block text-[11px] text-indigo-400 hover:underline truncate">• {s.title}</a>)}
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800/50 p-4 rounded-2xl flex items-center space-x-3 border border-slate-700/30">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-10 bg-gradient-to-t from-slate-900 via-slate-900 to-transparent z-30 pointer-events-none">
        <div className="max-w-5xl mx-auto flex items-end space-x-3 pointer-events-auto">
          
          <div className="flex flex-col space-y-2 mb-1">
              <div className="relative">
                <button 
                  onClick={() => { setShowModeMenu(!showModeMenu); setShowPresetMenu(false); }} 
                  className={`p-5 rounded-2xl border transition-all shadow-xl hover:scale-105 active:scale-95 ${showModeMenu ? 'bg-indigo-600 border-indigo-400 text-white shadow-indigo-600/30' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'}`}
                  title="Motor IA"
                >
                  {currentMode.icon}
                </button>
                {showModeMenu && (
                  <div className="absolute bottom-full mb-3 left-0 w-80 bg-slate-800 border border-slate-700 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden animate-in fade-in slide-in-from-bottom-3 z-50">
                    <div className="max-h-80 overflow-y-auto custom-scrollbar p-2 space-y-1">
                        <div className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-700/50 mb-1">Motores MultiAI</div>
                        {MODES.map((mode) => (
                        <button key={mode.id} onClick={() => { setCurrentMode(mode); setShowModeMenu(false); }} className={`w-full text-left p-4 rounded-2xl transition-all group ${currentMode.id === mode.id ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-700'}`}>
                            <div className="flex items-center space-x-3">
                                <div className={`p-2 rounded-xl ${currentMode.id === mode.id ? 'bg-white/20' : 'bg-slate-900'}`}>{mode.icon}</div>
                                <div>
                                    <div className="font-bold text-xs uppercase tracking-tight">{mode.label}</div>
                                    <div className={`text-[9px] font-medium opacity-60 ${currentMode.id === mode.id ? 'text-indigo-100' : 'text-slate-500'}`}>{mode.description}</div>
                                </div>
                            </div>
                        </button>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <button 
                  onClick={() => { setShowPresetMenu(!showPresetMenu); setShowModeMenu(false); }}
                  disabled={!currentPresetGroup}
                  className={`p-5 rounded-2xl border transition-all shadow-xl hover:scale-105 active:scale-95 flex items-center justify-center ${!currentPresetGroup ? 'opacity-20 cursor-not-allowed' : showPresetMenu ? 'bg-indigo-600 border-indigo-400 text-white shadow-indigo-600/30' : 'bg-slate-800 border-slate-700 text-indigo-400 hover:text-white'}`}
                  title="Ajustes Motor"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
                </button>
                {showPresetMenu && currentPresetGroup && (
                  <div className="absolute bottom-full mb-3 left-0 w-64 bg-slate-800 border border-slate-700 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] animate-in fade-in slide-in-from-bottom-3 z-50 p-2 overflow-hidden">
                    <div className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-700/50 mb-1">{currentPresetGroup.title}</div>
                    {currentPresetGroup.options.map(opt => (
                      <button key={opt.id} onClick={() => { setActivePreset(opt.label); setShowPresetMenu(false); }} className={`w-full text-left p-4 rounded-xl transition-all text-xs font-bold ${activePreset === opt.label ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-300 hover:bg-slate-700'}`}>
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
          </div>

          <div className="relative flex-1">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
              placeholder={`Lanzar orden a ${currentMode.label}...`}
              className="w-full bg-slate-800/95 backdrop-blur-xl text-white rounded-[2rem] px-8 py-6 pr-16 focus:outline-none border border-slate-700 focus:border-indigo-500 shadow-2xl resize-none max-h-64 transition-all placeholder:text-slate-600 text-base"
              rows={1}
            />
            <button onClick={handleSend} disabled={!input.trim() || isLoading} className="absolute right-4 bottom-4 p-4 bg-indigo-600 text-white rounded-2xl shadow-lg hover:bg-indigo-500 active:scale-95 transition-all disabled:opacity-30">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 12h14M12 5l7 7-7 7" /></svg>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
