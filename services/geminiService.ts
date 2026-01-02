
import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";
import { GeminiResponse } from "../types";

export const getHealthBuddyResponse = async (message: string, history: any[] = []): Promise<GeminiResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            animation: { type: Type.STRING }
          },
          required: ['text', 'animation']
        }
      },
    });

    return JSON.parse(response.text || '{"text": "Oops!", "animation": "idle"}');
  } catch (error) {
    return {
      text: "Oh no! My connection is playing hide and seek. Try again? 🐾",
      animation: "disappointment"
    };
  }
};
