
import { IdleAnimationType } from './constants';

// --- Domain Entities ---

export interface VoicePreset {
  name: string;
  id: string;
}

export interface CustomVoicePreset {
  id: string;
  name: string;
  voice: string;
  mood: string;
  speed: string;
  characterPreset: string;
  pitch: number;
  reverb: number;
  reverbDecay: number;
  echo: number;
  echoFeedback: number;
  echoMix: number;
}

export interface GeneratedAudio {
  id: string;
  blob: Blob; // Wav blob
  url: string; // Object URL
  text: string;
  voice: string;
  mood: string;
  speed: string;
  preset: string;
  pitch: number;
  reverb: number;
  reverbDecay: number;
  echo: number;
  echoFeedback: number;
  echoMix: number;
  timestamp: number;
}

// --- MVI / UDF State & Intents ---

export interface TtsState {
  inputText: string;
  selectedVoice: string;
  selectedMood: string;
  selectedSpeed: string;
  selectedPreset: string;
  pitch: number;  // 50 to 150 (100 is normal)
  reverb: number; // 0 to 100
  reverbDecay: number; // 0 to 100
  echo: number;   // 0 to 100 (Delay time/intensity)
  echoFeedback: number; // 0 to 100
  echoMix: number; // 0 to 100
  volume: number; // 0 to 1
  idleAnimation: IdleAnimationType;
  isLoading: boolean;
  isPreviewLoading: boolean;
  isPlaying: boolean;
  isListening: boolean; // For speech recognition
  generatedAudio: GeneratedAudio | null;
  error: string | null;
  reelSpinning: boolean; // Visual state for the slot reels
  history: GeneratedAudio[];
  customPresets: CustomVoicePreset[];
}

export type TtsIntent =
  | { type: 'SET_INPUT_TEXT'; payload: string }
  | { type: 'SELECT_VOICE'; payload: string }
  | { type: 'SELECT_MOOD'; payload: string }
  | { type: 'SELECT_SPEED'; payload: string }
  | { type: 'SELECT_PRESET'; payload: string }
  | { type: 'SET_PITCH'; payload: number }
  | { type: 'SET_REVERB'; payload: number }
  | { type: 'SET_REVERB_DECAY'; payload: number }
  | { type: 'SET_ECHO'; payload: number }
  | { type: 'SET_ECHO_FEEDBACK'; payload: number }
  | { type: 'SET_ECHO_MIX'; payload: number }
  | { type: 'SET_VOLUME'; payload: number }
  | { type: 'SET_IDLE_ANIMATION'; payload: IdleAnimationType }
  | { type: 'GENERATE_SPEECH' }
  | { type: 'PREVIEW_VOICE' }
  | { type: 'START_DICTATION' }
  | { type: 'STOP_DICTATION' }
  | { type: 'GENERATION_SUCCESS'; payload: GeneratedAudio }
  | { type: 'GENERATION_FAILURE'; payload: string }
  | { type: 'START_PLAYBACK' }
  | { type: 'STOP_PLAYBACK' }
  | { type: 'START_SPIN' }
  | { type: 'STOP_SPIN' }
  | { type: 'LOAD_FROM_HISTORY'; payload: GeneratedAudio }
  | { type: 'CLEAR_HISTORY' }
  | { type: 'RESET_FX' }
  | { type: 'SAVE_CUSTOM_PRESET'; payload: string }
  | { type: 'LOAD_CUSTOM_PRESET'; payload: CustomVoicePreset }
  | { type: 'DELETE_CUSTOM_PRESET'; payload: string };

// --- Repository Interfaces ---

export interface ITtsRepository {
  generateSpeech(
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
  ): Promise<ArrayBuffer>;
}
