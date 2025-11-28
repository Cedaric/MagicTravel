import { GoogleGenAI } from "@google/genai";

// Use a local type definition instead of extending Window to avoid conflicts with global types
type AIStudioWindow = {
  aistudio?: {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  };
};

const MODEL_NAME = 'gemini-3-pro-image-preview';

export const checkApiKey = async (): Promise<boolean> => {
  const win = window as unknown as AIStudioWindow;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    return await win.aistudio.hasSelectedApiKey();
  }
  return false;
};

export const requestApiKey = async (): Promise<void> => {
  const win = window as unknown as AIStudioWindow;
  if (win.aistudio && win.aistudio.openSelectKey) {
    await win.aistudio.openSelectKey();
  }
};

/**
 * Converts a base64 string to a raw base64 string (removes data URL prefix)
 */
const cleanBase64 = (base64: string): string => {
  return base64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
};

export const generateImageEdit = async (
  imageBase64: string,
  mimeType: string,
  promptText: string
): Promise<string> => {
  
  // Create a new instance right before calling to ensure fresh key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      parts: [
        {
          inlineData: {
            data: cleanBase64(imageBase64),
            mimeType: mimeType,
          },
        },
        {
          text: promptText,
        },
      ],
    },
    // We do not need googleSearch for pure image editing usually, 
    // but the model supports it. Leaving it clean for now.
  });

  // Extract image from response
  if (response.candidates && response.candidates[0].content.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
  }

  throw new Error("No image generated in response");
};