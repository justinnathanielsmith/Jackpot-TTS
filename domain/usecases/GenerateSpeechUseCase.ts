import { ITtsRepository, GeneratedAudio } from '../../types';
import { encodeWav, processAudioWithFX } from '../../services/audioUtils';
import { SAMPLE_RATE, STRINGS } from '../../constants';

export class GenerateSpeechUseCase {
  constructor(private repository: ITtsRepository) {}

  async execute(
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
  ): Promise<GeneratedAudio> {
    if (!text.trim()) {
      throw new Error(STRINGS.ERROR_NO_TEXT);
    }

    // 1. Fetch raw PCM from Repository (Gemini API)
    const rawBuffer = await this.repository.generateSpeech(
      text, voiceName, mood, speed, preset, pitch, reverb, reverbDecay, echo, echoFeedback, echoMix
    );
    const rawSamples = new Float32Array(rawBuffer);
    
    // 2. Apply high-quality post-processing FX on the client side
    const processedSamples = await processAudioWithFX(rawSamples, {
      pitch,
      reverb,
      reverbDecay,
      echo,
      echoFeedback,
      echoMix
    });
    
    // 3. Convert to proper WAV Blob
    const wavBlob = encodeWav(processedSamples, SAMPLE_RATE);
    const url = URL.createObjectURL(wavBlob);

    return {
      id: crypto.randomUUID(),
      blob: wavBlob,
      url: url,
      text,
      voice: voiceName,
      mood,
      speed,
      preset,
      pitch,
      reverb,
      reverbDecay,
      echo,
      echoFeedback,
      echoMix,
      timestamp: Date.now(),
    };
  }
}