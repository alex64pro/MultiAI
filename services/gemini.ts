
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { Message } from "../types";

// Helper to check if we should use Pro models (requires personal API Key for best results)
const isBoosted = () => {
  // In our environment, process.env.API_KEY is updated automatically after openSelectKey()
  // We can't easily check 'origin' but we can assume if the user wants pro, they select a key.
  return true; 
};

/**
 * Helper to handle retries for API calls that might hit rate limits (429).
 */
async function withRetry<T>(fn: () => Promise<T>, retries = 2, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const errorStr = JSON.stringify(error);
    const isRateLimit = 
      error.status === 429 || 
      error.error?.code === 429 || 
      error.message?.includes('429') || 
      errorStr.includes('429') || 
      errorStr.includes('RESOURCE_EXHAUSTED');

    if (isRateLimit && retries > 0) {
      console.warn(`Rate limit hit. Retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return withRetry(fn, retries - 1, delay * 3);
    }
    throw error;
  }
}

export const streamChat = async (
  messages: Message[],
  onChunk: (text: string) => void,
  mode: string = 'talkdraft',
  useProModel: boolean = false
) => {
  // Always create a new instance right before making an API call
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }));

  let systemInstruction = 'Eres MultiAI, un asistente experto. Detecta el idioma del usuario y responde en ese mismo idioma.';
  
  if (mode === 'promptmaster') {
    systemInstruction = 'Eres un Ingeniero de Prompts experto. Tu tarea es convertir las ideas simples del usuario en prompts estructurados y potentes.';
  }

  try {
    const result = await withRetry<any>(() => ai.models.generateContentStream({
      model: useProModel ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: messages[messages.length - 1].content }] }
      ],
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

export const generateCinematicSlideshow = async (
  prompt: string, 
  onStatus: (msg: string) => void
): Promise<{ images: string[], audio: string }> => {
  const images: string[] = [];
  onStatus("Componiendo guion visual...");
  
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const promptResponse = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate 4 short visual descriptions in English for cinematic scenes about: "${prompt}". Return 4 lines only.`,
    }));
    
    const text = promptResponse.text || "";
    const visualPrompts = text.split('\n').filter(p => p.trim().length > 5).slice(0, 4);
    
    const finalVisualPrompts = visualPrompts.length >= 4 ? visualPrompts : [
        `${prompt} scene 1`, `${prompt} scene 2`, `${prompt} scene 3`, `${prompt} scene 4`
    ];

    for (let i = 0; i < finalVisualPrompts.length; i++) {
      onStatus(`Renderizando escena ${i + 1}/4...`);
      // Reduced delay for better UX; the withRetry will handle actual 429s
      if (i > 0) await new Promise(r => setTimeout(r, 1000)); 
      
      const imgData = await generateImage(finalVisualPrompts[i]);
      images.push(imgData);
    }

    onStatus("Sintetizando banda sonora...");
    const audioBase64 = await generateSpeech(`Cinematic atmosphere for: ${prompt}`);

    return { images, audio: `data:audio/wav;base64,${audioBase64}` };
  } catch (error: any) {
    console.error("Slideshow generation failed:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  return withRetry(async () => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // Use gemini-3-pro-image-preview for better quality/speed if it's likely a paid key
    const modelName = 'gemini-3-pro-image-preview'; 
    
    const response = await ai.models.generateContent({
      model: modelName, 
      contents: { parts: [{ text: `Cinematic high resolution masterpiece, 4k, detail: ${prompt}` }] },
      config: { 
        imageConfig: { aspectRatio: "16:9", imageSize: "1K" }
      }
    });
    
    const candidate = response.candidates?.[0];
    const imagePart = candidate?.content?.parts?.find(p => p.inlineData && p.inlineData.mimeType.startsWith('image/'));
    
    if (imagePart?.inlineData?.data) {
      return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
    }

    // Fallback to flash-image if pro-image fails or is unavailable
    if (!imagePart) {
        const fallbackResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [{ text: prompt }] },
            config: { imageConfig: { aspectRatio: "16:9" } }
        });
        const fbPart = fallbackResponse.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (fbPart?.inlineData?.data) return `data:${fbPart.inlineData.mimeType};base64,${fbPart.inlineData.data}`;
    }

    throw new Error("No image generated.");
  }, 2, 3000);
};

export const generateSpeech = async (text: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await withRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } }
    }
  }));
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || "";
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
