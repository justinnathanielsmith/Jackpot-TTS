
import { useReducer, useCallback, useEffect, useRef } from 'react';
import { TtsState, TtsIntent, CustomVoicePreset } from '../types';
import { ttsRepository } from '../data/repositories/TtsRepositoryImpl';
import { GenerateSpeechUseCase } from '../domain/usecases/GenerateSpeechUseCase';
import { 
  AVAILABLE_VOICES, 
  AVAILABLE_MOODS, 
  AVAILABLE_SPEEDS, 
  AVAILABLE_PRESETS,
  STRINGS, 
  REEL_SPIN_DURATION_MS,
  FX_DEFAULTS,
  STORAGE_KEYS,
  IdleAnimationType
} from '../constants';
import { playSound } from '../services/audioUtils';
import { geminiService } from '../services/geminiService';

// Helper to load persisted values
const loadPersistedValue = <T>(key: string, defaultValue: T): T => {
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      try {
        return JSON.parse(saved) as T;
      } catch {
        return saved as unknown as T;
      }
    }
  } catch (e) {
    console.warn(`Failed to load key "${key}" from localStorage:`, e);
  }
  return defaultValue;
};

const getInitialState = (): TtsState => ({
  inputText: '',
  selectedVoice: loadPersistedValue(STORAGE_KEYS.VOICE, AVAILABLE_VOICES[0]),
  selectedMood: loadPersistedValue(STORAGE_KEYS.MOOD, AVAILABLE_MOODS[0]),
  selectedSpeed: loadPersistedValue(STORAGE_KEYS.SPEED, AVAILABLE_SPEEDS[2]),
  selectedPreset: loadPersistedValue(STORAGE_KEYS.PRESET, AVAILABLE_PRESETS[0]),
  pitch: loadPersistedValue(STORAGE_KEYS.PITCH, FX_DEFAULTS.PITCH),
  reverb: loadPersistedValue(STORAGE_KEYS.REVERB, FX_DEFAULTS.REVERB),
  reverbDecay: loadPersistedValue(STORAGE_KEYS.REVERB_DECAY, FX_DEFAULTS.REVERB_DECAY),
  echo: loadPersistedValue(STORAGE_KEYS.ECHO, FX_DEFAULTS.ECHO),
  echoFeedback: loadPersistedValue(STORAGE_KEYS.ECHO_FEEDBACK, FX_DEFAULTS.ECHO_FEEDBACK),
  echoMix: loadPersistedValue(STORAGE_KEYS.ECHO_MIX, FX_DEFAULTS.ECHO_MIX),
  volume: loadPersistedValue(STORAGE_KEYS.VOLUME, 1.0),
  idleAnimation: loadPersistedValue<IdleAnimationType>(STORAGE_KEYS.IDLE_ANIM, 'drift'),
  isLoading: false,
  isPreviewLoading: false,
  isPlaying: false,
  isListening: false,
  generatedAudio: null,
  error: null,
  reelSpinning: false,
  history: [],
  customPresets: loadPersistedValue<CustomVoicePreset[]>(STORAGE_KEYS.CUSTOM_PRESETS, []),
});

const generateSpeechUseCase = new GenerateSpeechUseCase(ttsRepository);

const reducer = (state: TtsState, intent: TtsIntent): TtsState => {
  switch (intent.type) {
    case 'SET_INPUT_TEXT':
      return { ...state, inputText: intent.payload, error: null };
    case 'SELECT_VOICE':
      return { ...state, selectedVoice: intent.payload };
    case 'SELECT_MOOD':
      return { ...state, selectedMood: intent.payload };
    case 'SELECT_SPEED':
      return { ...state, selectedSpeed: intent.payload };
    case 'SELECT_PRESET':
      return { ...state, selectedPreset: intent.payload };
    case 'SET_PITCH':
      return { ...state, pitch: intent.payload };
    case 'SET_REVERB':
      return { ...state, reverb: intent.payload };
    case 'SET_REVERB_DECAY':
      return { ...state, reverbDecay: intent.payload };
    case 'SET_ECHO':
      return { ...state, echo: intent.payload };
    case 'SET_ECHO_FEEDBACK':
      return { ...state, echoFeedback: intent.payload };
    case 'SET_ECHO_MIX':
      return { ...state, echoMix: intent.payload };
    case 'SET_VOLUME':
      return { ...state, volume: intent.payload };
    case 'SET_IDLE_ANIMATION':
      return { ...state, idleAnimation: intent.payload };
    case 'RESET_FX':
      return {
        ...state,
        pitch: FX_DEFAULTS.PITCH,
        reverb: FX_DEFAULTS.REVERB,
        reverbDecay: FX_DEFAULTS.REVERB_DECAY,
        echo: FX_DEFAULTS.ECHO,
        echoFeedback: FX_DEFAULTS.ECHO_FEEDBACK,
        echoMix: FX_DEFAULTS.ECHO_MIX,
      };
    case 'GENERATE_SPEECH':
      return { ...state, isLoading: true, error: null, generatedAudio: null };
    case 'PREVIEW_VOICE':
      return { ...state, isPreviewLoading: true, error: null };
    case 'START_DICTATION':
      return { ...state, isListening: true, error: null };
    case 'STOP_DICTATION':
      return { ...state, isListening: false };
    case 'GENERATION_SUCCESS':
      return { 
        ...state, 
        isLoading: false, 
        isPreviewLoading: false,
        generatedAudio: intent.payload,
        history: intent.payload.text === STRINGS.PREVIEW_TEXT(intent.payload.voice) 
          ? state.history 
          : [intent.payload, ...state.history].slice(0, 10)
      };
    case 'GENERATION_FAILURE':
      return { ...state, isLoading: false, isPreviewLoading: false, error: intent.payload };
    case 'START_SPIN':
      return { ...state, reelSpinning: true };
    case 'STOP_SPIN':
        return { ...state, reelSpinning: false };
    case 'LOAD_FROM_HISTORY':
      return {
        ...state,
        generatedAudio: intent.payload,
        inputText: intent.payload.text,
        selectedVoice: intent.payload.voice,
        selectedMood: intent.payload.mood || AVAILABLE_MOODS[0],
        selectedSpeed: intent.payload.speed || AVAILABLE_SPEEDS[2],
        selectedPreset: intent.payload.preset || AVAILABLE_PRESETS[0],
        pitch: intent.payload.pitch ?? FX_DEFAULTS.PITCH,
        reverb: intent.payload.reverb ?? FX_DEFAULTS.REVERB,
        reverbDecay: intent.payload.reverbDecay ?? FX_DEFAULTS.REVERB_DECAY,
        echo: intent.payload.echo ?? FX_DEFAULTS.ECHO,
        echoFeedback: intent.payload.echoFeedback ?? FX_DEFAULTS.ECHO_FEEDBACK,
        echoMix: intent.payload.echoMix ?? FX_DEFAULTS.ECHO_MIX,
        error: null,
      };
    case 'CLEAR_HISTORY':
      return { ...state, history: [] };
    case 'SAVE_CUSTOM_PRESET': {
      const newPreset: CustomVoicePreset = {
        id: crypto.randomUUID(),
        name: intent.payload,
        voice: state.selectedVoice,
        mood: state.selectedMood,
        speed: state.selectedSpeed,
        characterPreset: state.selectedPreset,
        pitch: state.pitch,
        reverb: state.reverb,
        reverbDecay: state.reverbDecay,
        echo: state.echo,
        echoFeedback: state.echoFeedback,
        echoMix: state.echoMix,
      };
      return { ...state, customPresets: [newPreset, ...state.customPresets] };
    }
    case 'LOAD_CUSTOM_PRESET':
      return {
        ...state,
        selectedVoice: intent.payload.voice,
        selectedMood: intent.payload.mood,
        selectedSpeed: intent.payload.speed,
        selectedPreset: intent.payload.characterPreset,
        pitch: intent.payload.pitch,
        reverb: intent.payload.reverb,
        reverbDecay: intent.payload.reverbDecay,
        echo: intent.payload.echo,
        echoFeedback: intent.payload.echoFeedback,
        echoMix: intent.payload.echoMix,
      };
    case 'DELETE_CUSTOM_PRESET':
      return { ...state, customPresets: state.customPresets.filter(p => p.id !== intent.payload) };
    default:
      return state;
  }
};

export const useTtsViewModel = () => {
  const [state, dispatch] = useReducer(reducer, getInitialState());
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        dispatch({ type: 'SET_INPUT_TEXT', payload: transcript });
        dispatch({ type: 'STOP_DICTATION' });
        playSound('win');
      };

      recognition.onerror = (event: any) => {
        console.error('STT Error:', event.error);
        const errorMsg = event.error === 'not-allowed' ? STRINGS.ERROR_STT_DENIED : STRINGS.ERROR_GENERIC;
        dispatch({ type: 'GENERATION_FAILURE', payload: errorMsg });
        dispatch({ type: 'STOP_DICTATION' });
        playSound('error');
      };

      recognition.onend = () => {
        dispatch({ type: 'STOP_DICTATION' });
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Comprehensive Persistence Effect
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PITCH, JSON.stringify(state.pitch));
    localStorage.setItem(STORAGE_KEYS.REVERB, JSON.stringify(state.reverb));
    localStorage.setItem(STORAGE_KEYS.REVERB_DECAY, JSON.stringify(state.reverbDecay));
    localStorage.setItem(STORAGE_KEYS.ECHO, JSON.stringify(state.echo));
    localStorage.setItem(STORAGE_KEYS.ECHO_FEEDBACK, JSON.stringify(state.echoFeedback));
    localStorage.setItem(STORAGE_KEYS.ECHO_MIX, JSON.stringify(state.echoMix));
    localStorage.setItem(STORAGE_KEYS.VOLUME, JSON.stringify(state.volume));
    localStorage.setItem(STORAGE_KEYS.IDLE_ANIM, JSON.stringify(state.idleAnimation));
    localStorage.setItem(STORAGE_KEYS.VOICE, JSON.stringify(state.selectedVoice));
    localStorage.setItem(STORAGE_KEYS.MOOD, JSON.stringify(state.selectedMood));
    localStorage.setItem(STORAGE_KEYS.SPEED, JSON.stringify(state.selectedSpeed));
    localStorage.setItem(STORAGE_KEYS.PRESET, JSON.stringify(state.selectedPreset));
    localStorage.setItem(STORAGE_KEYS.CUSTOM_PRESETS, JSON.stringify(state.customPresets));
  }, [
    state.pitch, state.reverb, state.reverbDecay, state.echo, 
    state.echoFeedback, state.echoMix, state.volume, state.idleAnimation,
    state.selectedVoice, state.selectedMood, state.selectedSpeed, state.selectedPreset,
    state.customPresets
  ]);

  const getRandomItem = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

  const processIntent = useCallback(async (intent: TtsIntent) => {
    dispatch(intent);

    switch (intent.type) {
      case 'SELECT_VOICE':
      case 'SELECT_MOOD':
      case 'SELECT_SPEED':
      case 'SELECT_PRESET':
      case 'SET_PITCH':
      case 'SET_REVERB':
      case 'SET_REVERB_DECAY':
      case 'SET_ECHO':
      case 'SET_ECHO_FEEDBACK':
      case 'SET_ECHO_MIX':
      case 'SET_IDLE_ANIMATION':
      case 'RESET_FX':
      case 'LOAD_CUSTOM_PRESET':
        playSound('click');
        break;

      case 'SAVE_CUSTOM_PRESET':
        playSound('win');
        break;

      case 'DELETE_CUSTOM_PRESET':
        playSound('error');
        break;

      case 'START_DICTATION':
        if (!recognitionRef.current) {
          dispatch({ type: 'GENERATION_FAILURE', payload: STRINGS.ERROR_STT_NOT_SUPPORTED });
          playSound('error');
          return;
        }
        playSound('spin');
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.error('Failed to start recognition', e);
        }
        break;

      case 'STOP_DICTATION':
        recognitionRef.current?.stop();
        break;

      case 'PREVIEW_VOICE':
        playSound('click');
        try {
          const previewResult = await generateSpeechUseCase.execute(
            STRINGS.PREVIEW_TEXT(state.selectedVoice),
            state.selectedVoice,
            AVAILABLE_MOODS[0],
            AVAILABLE_SPEEDS[2],
            AVAILABLE_PRESETS[0],
            FX_DEFAULTS.PITCH,
            0,
            FX_DEFAULTS.REVERB_DECAY,
            0,
            FX_DEFAULTS.ECHO_FEEDBACK,
            FX_DEFAULTS.ECHO_MIX
          );
          dispatch({ type: 'GENERATION_SUCCESS', payload: previewResult });
        } catch (err: any) {
          dispatch({ type: 'GENERATION_FAILURE', payload: err.message || STRINGS.ERROR_GENERIC });
          playSound('error');
        }
        break;

      case 'GENERATE_SPEECH':
        playSound('spin');
        dispatch({ type: 'START_SPIN' });
        
        try {
          let textToGenerate = state.inputText.trim();
          let currentVoice = state.selectedVoice;
          let currentMood = state.selectedMood;
          let currentSpeed = state.selectedSpeed;
          let currentPreset = state.selectedPreset;
          
          const isSystemText = state.generatedAudio && textToGenerate === state.generatedAudio.text;
          const shouldRandomize = !textToGenerate || isSystemText;

          if (shouldRandomize) {
            currentVoice = getRandomItem(AVAILABLE_VOICES);
            currentMood = getRandomItem(AVAILABLE_MOODS);
            currentSpeed = getRandomItem(AVAILABLE_SPEEDS);
            currentPreset = getRandomItem(AVAILABLE_PRESETS);

            dispatch({ type: 'SELECT_VOICE', payload: currentVoice });
            dispatch({ type: 'SELECT_MOOD', payload: currentMood });
            dispatch({ type: 'SELECT_SPEED', payload: currentSpeed });
            dispatch({ type: 'SELECT_PRESET', payload: currentPreset });

            textToGenerate = await geminiService.generateRandomText(currentVoice, currentPreset);
            
            if (!textToGenerate) {
              textToGenerate = "The reels spun and settled on silence.";
            }
            
            dispatch({ type: 'SET_INPUT_TEXT', payload: textToGenerate });
          }

          const [result] = await Promise.all([
            generateSpeechUseCase.execute(
              textToGenerate, 
              currentVoice, 
              currentMood, 
              currentSpeed,
              currentPreset,
              state.pitch,
              state.reverb,
              state.reverbDecay,
              state.echo,
              state.echoFeedback,
              state.echoMix
            ),
            new Promise(resolve => setTimeout(resolve, REEL_SPIN_DURATION_MS))
          ]);
          
          dispatch({ type: 'STOP_SPIN' });
          dispatch({ type: 'GENERATION_SUCCESS', payload: result });
          playSound('win');
        } catch (err: any) {
          dispatch({ type: 'STOP_SPIN' });
          dispatch({ type: 'GENERATION_FAILURE', payload: err.message || STRINGS.ERROR_GENERIC });
          playSound('error');
        }
        break;
      
      case 'LOAD_FROM_HISTORY':
      case 'CLEAR_HISTORY':
        playSound('click');
        break;
    }
  }, [state.inputText, state.selectedVoice, state.selectedMood, state.selectedSpeed, state.selectedPreset, state.pitch, state.reverb, state.reverbDecay, state.echo, state.echoFeedback, state.echoMix, state.idleAnimation, state.generatedAudio, state.customPresets]);

  return { state, processIntent };
};
