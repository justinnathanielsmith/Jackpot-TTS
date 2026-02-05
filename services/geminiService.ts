
import { GoogleGenAI, Modality } from '@google/genai';
import { API_MODEL_NAME, STRINGS } from '../constants';

const PRESET_INSTRUCTIONS: Record<string, string> = {
  'None': '',
  'Vampire': 'Speak like an ancient, aristocratic, dark vampire with a thick Transylvanian-inspired accent. Use dramatic, elegant pauses.',
  'Soldier': 'Speak like a disciplined, barked-out, authoritative military commander. Keep the delivery brief, gruff, and intense.',
  'Pirate': "Speak like a salty, weathered sea-dog pirate. Use a raspy cadence and characterful inflections like 'Arr' and 'matey'.",
  'Goblin': 'Speak with a high-pitched, raspy, mischievous, and croaking goblin voice. The tone should be sharp and slightly manic.',
  'Elf': 'Speak with an ethereal, melodic, calm, and ancient elven grace. High clarity, wise, and slightly breathy delivery.',
};

class GeminiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing from environment variables.");
    } else {
      this.ai = new GoogleGenAI({ apiKey: apiKey });
    }
  }

  async generateRandomText(voice: string, preset: string): Promise<string> {
    if (!this.ai) throw new Error(STRINGS.ERROR_API_KEY);
    
    // Using a timestamp as a seed to force variety in the model output
    const seed = Date.now().toString(36);
    const prompt = `Generate a single short, interesting, or funny one-sentence phrase (max 15 words) for a character-based TTS app. 
    The current voice is ${voice} and the character preset is ${preset}. 
    Unique seed: ${seed}.
    The phrase should fit this personality perfectly. Be creative and avoid common clichés.
    Return ONLY the phrase text, no quotes or explanations.`;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          temperature: 1.0, // High temperature for maximum variety
        }
      });
      return response.text?.trim() || "Jackpot! Let's get this party started.";
    } catch (e) {
      console.error("Failed to generate random text:", e);
      return "Sometimes the best spin is the one you don't expect.";
    }
  }

  async generateSpeech(
    text: string, 
    voiceName: string, 
    mood: string, 
    speed: string,
    preset: string,
    pitch: number,
    reverb: number,
    reverbDecay: number,
    echo: number,
    echoFeedback: number,
    echoMix: number
  ): Promise<string> {
    if (!this.ai) {
      throw new Error(STRINGS.ERROR_API_KEY);
    }

    try {
      let instruction = `Speak this text ${mood.toLowerCase()} and at a ${speed.toLowerCase()} pace. `;
      
      const characterPreset = PRESET_INSTRUCTIONS[preset] || '';
      if (characterPreset) {
        instruction += characterPreset + ' ';
      }

      if (pitch < 80) instruction += "Use a very deep, low-pitched voice. ";
      else if (pitch > 120) instruction += "Use a very high-pitched voice. ";
      
      if (reverb > 10) {
        instruction += `Add a reverb effect with an intensity of ${reverb}%. `;
        if (reverbDecay > 70) instruction += "The reverb should have a very long, cathedral-like decay. ";
        else if (reverbDecay < 30) instruction += "The reverb should have a short, tight room decay. ";
        else instruction += "The reverb should have a medium studio decay. ";
      }
      
      if (echo > 10) {
        instruction += `Add an echo/delay effect with a delay time setting of ${echo}%. `;
        if (echoFeedback > 70) instruction += "Use high feedback for many repeating echoes. ";
        else if (echoFeedback < 20) instruction += "Use low feedback for a single slapback echo. ";
        
        if (echoMix > 70) instruction += "The echo should be very loud in the mix, almost as loud as the original voice. ";
        else if (echoMix < 30) instruction += "The echo should be very subtle and quiet in the background. ";
      }

      const fullPrompt = `${instruction} Text: "${text}"`;

      const response = await this.ai.models.generateContent({
        model: API_MODEL_NAME,
        contents: [{ parts: [{ text: fullPrompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName },
            },
          },
        },
      });

      const candidate = response.candidates?.[0];
      if (candidate?.finishReason === 'SAFETY') {
        throw new Error(STRINGS.ERROR_SAFETY);
      }

      const audioData = candidate?.content?.parts?.[0]?.inlineData?.data;
      
      if (!audioData) {
        throw new Error('No audio data received from Gemini API');
      }

      return audioData;
    } catch (error: any) {
      console.error("GeminiService Error:", error);
      const errorMessage = error?.message || "";
      
      if (errorMessage.includes("429") || errorMessage.toLowerCase().includes("quota")) {
        throw new Error(STRINGS.ERROR_QUOTA);
      }
      if (errorMessage.includes("401") || errorMessage.includes("403")) {
        throw new Error(STRINGS.ERROR_API_KEY);
      }
      if (errorMessage.toLowerCase().includes("fetch") || errorMessage.toLowerCase().includes("network")) {
        throw new Error(STRINGS.ERROR_NETWORK);
      }
      
      if (Object.values(STRINGS).some(s => typeof s === 'string' && s === errorMessage)) {
        throw error;
      }

      throw new Error(errorMessage || STRINGS.ERROR_GENERIC);
    }
  }
}

export const geminiService = new GeminiService();
