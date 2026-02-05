import { ITtsRepository } from '../../types';
import { geminiService } from '../../services/geminiService';
import { decodeBase64ToFloat32 } from '../../services/audioUtils';

export class TtsRepositoryImpl implements ITtsRepository {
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
  ): Promise<ArrayBuffer> {
    const base64Audio = await geminiService.generateSpeech(
      text, voiceName, mood, speed, preset, pitch, reverb, reverbDecay, echo, echoFeedback, echoMix
    );
    const float32Data = decodeBase64ToFloat32(base64Audio);
    return float32Data.buffer; 
  }
}

export const ttsRepository = new TtsRepositoryImpl();