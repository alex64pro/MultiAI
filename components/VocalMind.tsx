
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { encode, decode, decodeAudioDataPCM } from '../services/audioUtils';

const VocalMind: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcription, setTranscription] = useState<{ role: string, text: string }[]>([]);
  const [status, setStatus] = useState<'idle' | 'connecting' | 'listening' | 'speaking'>('idle');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const transcriptionBuffer = useRef({ user: '', model: '' });

  const startSession = async () => {
    setStatus('connecting');
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    outAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setStatus('listening');
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              if (isMuted) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) int16[i] = inputData[i] * 32768;
              
              sessionPromise.then(session => {
                session.sendRealtimeInput({
                  media: {
                    data: encode(new Uint8Array(int16.buffer)),
                    mimeType: 'audio/pcm;rate=16000'
                  }
                });
              });
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
            sessionRef.current = { sessionPromise, stream, scriptProcessor };
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.inputTranscription) {
              transcriptionBuffer.current.user += message.serverContent.inputTranscription.text;
            }
            if (message.serverContent?.outputTranscription) {
              transcriptionBuffer.current.model += message.serverContent.outputTranscription.text;
              setStatus('speaking');
            }
            
            if (message.serverContent?.turnComplete) {
              const userT = transcriptionBuffer.current.user;
              const modelT = transcriptionBuffer.current.model;
              if (userT || modelT) {
                setTranscription(prev => [
                  ...prev, 
                  ...(userT ? [{ role: 'user', text: userT }] : []),
                  ...(modelT ? [{ role: 'model', text: modelT }] : [])
                ]);
              }
              transcriptionBuffer.current = { user: '', model: '' };
              setStatus('listening');
            }

            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && outAudioContextRef.current) {
              const ctx = outAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioDataPCM(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            const interrupted = message.serverContent?.interrupted;
            if (interrupted) {
              sourcesRef.current.forEach(s => {
                try { s.stop(); } catch (e) {}
              });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onclose: () => endSession(),
          onerror: () => endSession(),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: 'You are VocalMind, a lightning-fast voice assistant. Speak naturally and concisely. Respond in the same language as the user.'
        }
      });
    } catch (err) {
      console.error(err);
      setStatus('idle');
    }
  };

  const endSession = () => {
    if (sessionRef.current) {
      sessionRef.current.sessionPromise.then((session: any) => {
        try { session.close(); } catch (e) {}
      });
      sessionRef.current.stream.getTracks().forEach((t: any) => t.stop());
      sessionRef.current.scriptProcessor.disconnect();
    }
    sourcesRef.current.forEach(s => {
      try { s.stop(); } catch (e) {}
    });
    sourcesRef.current.clear();
    setIsActive(false);
    setStatus('idle');
    setTranscription([]);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 overflow-hidden">
      <div className="flex-1 flex flex-col items-center justify-between p-4 md:p-8 min-h-0">
        
        <div className="flex-1 flex flex-col items-center justify-center space-y-6 md:space-y-10 min-h-0 w-full">
          <div className="relative flex-shrink-0">
            <div className={`w-32 h-32 md:w-48 md:h-48 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl ${
              isActive ? 'bg-indigo-600/20 ring-4 ring-indigo-500/50' : 'bg-slate-800'
            }`}>
              {isActive ? (
                <div className="flex items-end space-x-1.5 h-10 md:h-14">
                  {[...Array(5)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-1.5 md:w-2 bg-indigo-400 rounded-full animate-bounce`} 
                      style={{ height: '100%', animationDelay: `${i * 0.1}s` }}
                    ></div>
                  ))}
                </div>
              ) : (
                <svg className="w-12 h-12 md:w-16 md:h-16 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              )}
            </div>
            {isActive && (
              <div className="absolute -top-2 -right-2 md:-top-4 md:-right-4 px-2.5 py-1 bg-emerald-500 rounded-full text-[9px] md:text-[10px] font-bold text-white animate-pulse uppercase tracking-widest shadow-lg shadow-emerald-500/20">
                Live
              </div>
            )}
          </div>

          <div className="text-center space-y-1.5 md:space-y-2 px-4 flex-shrink-0">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">VocalMind</h2>
            <p className="text-slate-400 text-sm md:text-base max-w-xs mx-auto">
              {status === 'idle' && 'Start a vocal conversation.'}
              {status === 'connecting' && 'Connecting to engine...'}
              {status === 'listening' && 'Listening to you...'}
              {status === 'speaking' && 'AI is responding...'}
            </p>
          </div>

          <div className="w-full max-w-2xl flex-grow md:flex-none md:h-48 bg-slate-800/30 rounded-3xl border border-slate-700/50 overflow-y-auto p-4 md:p-6 space-y-3 custom-scrollbar min-h-[100px]">
            {transcription.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-600 italic text-xs md:text-sm">
                Real-time transcription...
              </div>
            )}
            {transcription.map((t, i) => (
              <div key={i} className={`flex ${t.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-1 duration-200`}>
                <div className={`max-w-[85%] px-3 md:px-4 py-1.5 md:py-2 rounded-2xl text-xs md:text-sm ${
                  t.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-200'
                }`}>
                  {t.text}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-4 md:space-x-6 py-4 md:py-6 flex-shrink-0">
          {isActive ? (
            <>
              <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`p-4 md:p-5 rounded-full border transition-all shadow-xl ${
                  isMuted ? 'bg-red-500 border-red-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                }`}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? (
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
                ) : (
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                )}
              </button>
              <button 
                onClick={endSession}
                className="bg-red-600 hover:bg-red-500 text-white p-5 md:p-6 rounded-full shadow-2xl shadow-red-600/20 transform hover:scale-105 active:scale-95 transition-all"
                aria-label="End Call"
              >
                <svg className="w-6 h-6 md:w-8 md:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.209.388l-2.235 2.235a13.177 13.177 0 01-5.478-5.478l2.235-2.235a1 1 0 00.388-1.209L9.128 3.684A1 1 0 008.18 3H5z" /></svg>
              </button>
            </>
          ) : (
            <button 
              onClick={startSession}
              disabled={status === 'connecting'}
              className="px-8 md:px-10 py-4 md:py-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold shadow-2xl shadow-indigo-600/30 transform hover:scale-105 active:scale-95 transition-all flex items-center space-x-3 disabled:opacity-50"
            >
              {status === 'connecting' ? 'Connecting...' : (
                <>
                  <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span>Start VocalMind</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
      
      <div className="p-3 text-center border-t border-slate-800/50 flex-shrink-0">
        <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-bold italic">Vocal Engine Activated</p>
      </div>
    </div>
  );
};

export default VocalMind;
