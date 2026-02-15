
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

async function withRetry<T>(fn: () => Promise<T>, retries = 2, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const errorStr = JSON.stringify(error);
    const status = error.status || error.error?.code;
    const shouldRetry = (status === 429 || status >= 500 || errorStr.includes('RESOURCE_EXHAUSTED'));

    if (shouldRetry && retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 3);
    }
    if (status === 403) throw new Error("Error 403: Acceso denegado. Revisa los permisos de tu API Key.");
    throw error;
  }
}

export const streamChat = async (
  messages: Message[],
  onChunk: (text: string) => void,
  mode: string = 'talkdraft',
  presetValue: string = ''
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }));

  let systemInstruction = 'Eres MultiAI, un asistente experto.';
  
  if (mode === 'talkdraft') {
    systemInstruction = `Eres MultiAI. Tu personalidad es: ${presetValue === 'Custom' ? 'Definida por el usuario en el prompt' : presetValue}. Mantén el carácter en cada respuesta.`;
  } else if (mode === 'codemaster') {
    systemInstruction = `Eres CodeMaster. Especialista en: ${presetValue === 'Custom' ? 'Cualquier lenguaje' : presetValue}. Escribe código limpio y profesional.`;
  } else if (mode === 'promptmaster') {
    systemInstruction = 'Eres PromptMaster. Convierte ideas simples en instrucciones técnicas maestras para IAs.';
  } else if (mode === 'investigationprocess') {
    systemInstruction = 'Eres InvestigationProcess. Realiza búsquedas exhaustivas y presenta datos verificables.';
  }

  try {
    const result = await withRetry<any>(() => ai.models.generateContentStream({
      model: mode === 'codemaster' || mode === 'investigationprocess' ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
      contents: [...history, { role: 'user', parts: [{ text: messages[messages.length - 1].content }] }],
      config: { systemInstruction }
    }));

    for await (const chunk of result) {
      if (chunk.text) onChunk(chunk.text);
    }
  } catch (error: any) {
    console.error("Chat Error:", error);
    throw error;
  }
};

export const generateSpeech = async (text: string, voiceName: string = 'Kore'): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Para evitar el error 400, el prompt debe ser MUY directo y parecer algo "hablable"
  let promptToSpeak = text;
  
  if (voiceName === 'Charon') {
    // Si es música/ambiente, usamos onomatopeyas para que el modelo no intente "explicar" texto
    promptToSpeak = `Genera sonidos de ambiente, música instrumental y onomatopeyas melódicas para esta escena: ${text}. No hables, solo produce sonidos.`;
  }

  const response = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: promptToSpeak }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { 
        voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName === 'Charon' ? 'Charon' : voiceName } } 
      }
    }
  }));
  
  const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!audioData) throw new Error("El motor no devolvió datos de audio.");
  return audioData;
};

export const generateCinematicSlideshow = async (
  prompt: string, 
  onStatus: (msg: string) => void
): Promise<{ images: string[], audio: string }> => {
  const images: string[] = [];
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  onStatus("Guionizando producción...");
  try {
    const scriptResponse = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Idea: "${prompt}". Crea un guion corto (1 párrafo) y 4 descripciones visuales.
      Formato: 
      GUION: [texto]
      SCENES: [4 escenas separadas por comas]`,
    }));
    
    const rawText = scriptResponse.text || "";
    const scriptText = rawText.match(/GUION:([\s\S]*?)SCENES:/)?.[1]?.trim() || prompt;
    const scenePrompts = rawText.split('SCENES:')[1]?.split(',').map(s => s.trim()) || [];

    for (let i = 0; i < 4; i++) {
      onStatus(`Renderizando escena ${i + 1}/4...`);
      const img = await generateImage(scenePrompts[i] || `${prompt} scene ${i}`);
      images.push(img);
    }

    onStatus("Sintetizando audio final...");
    const audioBase64 = await generateSpeech(scriptText, 'Puck');
    return { images, audio: `data:audio/wav;base64,${audioBase64}` };
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', 
    contents: { parts: [{ text: `Cinematic 8k masterpiece: ${prompt}` }] },
    config: { imageConfig: { aspectRatio: "16:9" } }
  });
  const data = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
  return `data:image/png;base64,${data}`;
};

export const runInvestigation = async (messages: Message[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.content }] })),
    config: { tools: [{ googleSearch: {} }] }
  }));
  return { 
    text: response.text || "", 
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.filter((c: any) => c.web).map((c: any) => ({ title: c.web.title, uri: c.web.uri })) || []
  };
};
