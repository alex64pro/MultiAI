
import { GoogleGenAI, Modality, GenerateContentResponse, Type } from "@google/genai";
import { Message, Attachment } from "../types";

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

const mapMessageToParts = (m: Message) => {
  const parts: any[] = [{ text: m.content }];
  if (m.attachments) {
    m.attachments.forEach(att => {
      parts.push({
        inlineData: {
          data: att.data.split(',')[1] || att.data,
          mimeType: att.mimeType
        }
      });
    });
  }
  return parts;
};

export const pollinationsChat = async (messages: Message[], model: string = 'openai') => {
  const formattedMessages = messages.map(m => ({
    role: m.role === 'user' ? 'user' : 'assistant',
    content: m.content
  }));

  const response = await fetch('https://text.pollinations.ai/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: formattedMessages,
      model: model,
      seed: 42
    })
  });

  if (!response.ok) throw new Error("Error en el motor externo gratuito.");
  return await response.text();
};

export const streamChat = async (
  messages: Message[],
  onChunk: (text: string) => void,
  mode: string = 'talkdraft',
  presetValue: string = ''
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const contents = messages.map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: mapMessageToParts(m)
  }));

  let systemInstruction = 'Eres MultiAI, un asistente experto.';
  
  if (mode === 'talkdraft') {
    systemInstruction = `Eres MultiAI. Tu personalidad es: ${presetValue === 'Custom' ? 'Libre' : presetValue}. Mantén el contexto de la conversación y referencia mensajes anteriores si es relevante. Si hay imágenes, úsalas como referencia visual para tu respuesta.`;
  } else if (mode === 'codemaster') {
    systemInstruction = `Eres CodeMaster. Especialista en código. Analiza el historial para dar continuidad a las soluciones. Si hay capturas de pantalla, analízalas para programar lo que se ve.`;
  } else if (mode === 'investigationprocess') {
    systemInstruction = 'Eres InvestigationProcess. Realiza búsquedas y presenta datos verificables, teniendo en cuenta lo discutido previamente.';
  } else if (mode === 'webcraft') {
    systemInstruction = 'Eres WebCraft. Diseñador web veloz. Crea código limpio y moderno basándote en los requerimientos actuales y previos.';
  } else if (mode === 'slidesmaster') {
    systemInstruction = 'Eres SlidesMaster. Experto en presentaciones. Crea contenido estructurado y profesional, manteniendo la coherencia con el historial de la charla.';
  }

  try {
    const result = await withRetry<any>(() => ai.models.generateContentStream({
      model: mode === 'codemaster' || mode === 'investigationprocess' ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
      contents,
      config: { systemInstruction }
    }));

    for await (const chunk of result) {
      if (chunk.text) onChunk(chunk.text);
    }
  } catch (error: any) {
    console.error("Chat Error, attempting fallback:", error);
    try {
      // Fallback to Pollinations (DeepSeek or GPT) if Gemini fails (e.g. quota exceeded)
      const fallbackText = await pollinationsChat(messages, 'deepseek');
      onChunk(`(Motor de respaldo activado) ${fallbackText}`);
    } catch (fallbackError) {
      throw error;
    }
  }
};

export const generate3DScene = async (prompt: string, attachments?: Attachment[]): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const parts: any[] = [{ text: `Actúa como un arquitecto de geometría 3D. Crea un modelo complejo y detallado para: "${prompt}". Usa las imágenes adjuntas como referencia principal de forma, estructura y proporciones.` }];
  
  if (attachments) {
    attachments.forEach(att => {
      parts.push({
        inlineData: {
          data: att.data.split(',')[1] || att.data,
          mimeType: att.mimeType
        }
      });
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: [{ role: 'user', parts }],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          objects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "box, sphere, cylinder, torus, cone" },
                color: { type: Type.STRING, description: "hex color code" },
                position: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: "[x, y, z]" },
                rotation: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: "[x, y, z] en radianes" },
                scale: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: "[x, y, z]" }
              },
              required: ["type", "color", "position"]
            }
          }
        },
        required: ["objects"]
      }
    }
  });
  return JSON.parse(response.text || "{}");
};

export const generateImage = async (prompt: string, attachments?: Attachment[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const parts: any[] = [{ text: `Cinematic 8k masterpiece: ${prompt}. Inspírate en el estilo y composición de las imágenes adjuntas si las hay.` }];
  
  if (attachments) {
    attachments.forEach(att => {
      parts.push({
        inlineData: {
          data: att.data.split(',')[1] || att.data,
          mimeType: att.mimeType
        }
      });
    });
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', 
    contents: { parts },
    config: { imageConfig: { aspectRatio: "16:9" } }
  });
  const data = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
  return `data:image/png;base64,${data}`;
};

export const generateSpeech = async (text: string, voiceName: string = 'Kore'): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let promptToSpeak = text;
  if (voiceName === 'Charon') {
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

export const generateCinematicSlideshow = async (prompt: string, onStatus: (msg: string) => void): Promise<{ images: string[], audio: string }> => {
  const images: string[] = [];
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  onStatus("Guionizando producción...");
  try {
    const scriptResponse = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Idea: "${prompt}". Crea un guion corto y 4 escenas. GUION: [texto] SCENES: [4 escenas]`,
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
  } catch (error) { throw error; }
};

export const runInvestigation = async (messages: Message[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: mapMessageToParts(m) })),
    config: { tools: [{ googleSearch: {} }] }
  }));
  return { 
    text: response.text || "", 
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.filter((c: any) => c.web).map((c: any) => ({ title: c.web.title, uri: c.web.uri })) || []
  };
};

export const generateWebPage = async (messages: Message[], attachments?: Attachment[]): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const contents = messages.map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: mapMessageToParts(m)
  }));
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents,
      config: {
        systemInstruction: "Eres un diseñador web senior. Crea una página web moderna, responsiva y estética. Analiza el historial de la conversación para entender los requerimientos y mejoras solicitadas. IMPORTANTE: No uses enlaces <a> que apunten a '/' o '#'. Usa botones <button type='button'> para acciones interactivas para evitar recargas de página.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            html: { type: Type.STRING, description: "El código HTML completo de la sección o página, usando clases de Tailwind." },
            css: { type: Type.STRING, description: "Cualquier CSS adicional necesario." },
            title: { type: Type.STRING, description: "Título sugerido para la página." }
          },
          required: ["html", "title"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("WebCraft Error, attempting fallback:", error);
    const fallbackText = await pollinationsChat(messages, 'openai');
    return { 
      html: `<div class="p-10 text-center bg-slate-100 rounded-3xl"><h1 class="text-2xl font-bold mb-4">Respuesta de Respaldo</h1><p>${fallbackText}</p></div>`, 
      title: "Error Fallback" 
    };
  }
};

export const generatePresentation = async (messages: Message[], attachments?: Attachment[]): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const contents = messages.map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: mapMessageToParts(m)
  }));
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents,
      config: {
        systemInstruction: "Eres un experto en presentaciones corporativas y creativas. Crea una presentación impactante. Revisa el historial para mantener la coherencia con lo discutido anteriormente.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  content: { type: Type.STRING, description: "Contenido principal de la diapositiva (puedes usar markdown simple)." },
                  layout: { type: Type.STRING, description: "title-only, split, centered, image-bg" },
                  accentColor: { type: Type.STRING, description: "Color hexadecimal de acento." }
                },
                required: ["title", "content", "layout"]
              }
            }
          },
          required: ["slides"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("SlidesMaster Error, attempting fallback:", error);
    const fallbackText = await pollinationsChat(messages, 'openai');
    return { 
      slides: [{ title: "Error en Motor Principal", content: fallbackText, layout: "centered" }] 
    };
  }
};
