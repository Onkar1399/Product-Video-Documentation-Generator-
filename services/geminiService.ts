
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Step } from "../types";

export class GeminiService {
  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async generateGuideFromImages(images: string[], context: string): Promise<{ title: string; description: string; steps: Step[] }> {
    const ai = this.getAI();
    const prompt = `Analyze these ${images.length} screenshots of a software product. 
    Context: ${context}
    Generate a professional step-by-step user guide. 
    For each image, provide a clear, concise title and a helpful description of what the user is doing.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: prompt },
            ...images.map(img => ({
              inlineData: {
                mimeType: "image/jpeg",
                data: img.split(',')[1]
              }
            }))
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["title", "description"]
              }
            }
          },
          required: ["title", "description", "steps"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    
    const steps: Step[] = (result.steps || []).map((s: any, idx: number) => ({
      id: Math.random().toString(36).substr(2, 9),
      title: s.title,
      description: s.description,
      imageUrl: images[idx] || images[0],
      order: idx
    }));

    return {
      title: result.title || "New Guide",
      description: result.description || "Auto-generated description",
      steps
    };
  }

  async generateVoiceover(text: string): Promise<string> {
    const ai = this.getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio generated");
    
    return base64Audio;
  }
}

export const geminiService = new GeminiService();
