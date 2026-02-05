
// API Configuration
export const API_MODEL_NAME = 'gemini-2.5-flash-preview-tts';
export const API_VOICE_NAME_DEFAULT = 'kore';
export const SAMPLE_RATE = 24000;
export const NUM_CHANNELS = 1;

// Reels Data
export const AVAILABLE_VOICES = [
  'achernar', 'achird', 'algenib', 'algieba', 'alnilam', 
  'aoede', 'autonoe', 'callirrhoe', 'charon', 'despina', 
  'enceladus', 'erinome', 'fenrir', 'gacrux', 'iapetus', 
  'kore', 'laomedeia', 'leda', 'orus', 'puck', 
  'pulcherrima', 'rasalgethi', 'sadachbia', 'sadaltager', 'schedar', 
  'sulafat', 'umbriel', 'vindemiatrix', 'zephyr', 'zubenelgenubi'
] as const;

export const AVAILABLE_MOODS = ['Neutral', 'Cheerful', 'Serious', 'Robotic', 'Whispering', 'Shouting'] as const;
export const AVAILABLE_SPEEDS = ['X-Slow', 'Slow', 'Normal', 'Fast', 'X-Fast'] as const;
export const AVAILABLE_PRESETS = ['None', 'Vampire', 'Soldier', 'Pirate', 'Goblin', 'Elf'] as const;

// Wave Visualizer Idle Animations
export type IdleAnimationType = 'flatline' | 'pulse' | 'drift' | 'glitch';
export const AVAILABLE_IDLE_ANIMATIONS: { value: IdleAnimationType; label: string }[] = [
  { value: 'flatline', label: 'FLATLINE' },
  { value: 'pulse', label: 'PULSE' },
  { value: 'drift', label: 'DRIFT' },
  { value: 'glitch', label: 'GLITCH' },
];

// FX Default Ranges
export const FX_DEFAULTS = {
  PITCH: 100,
  REVERB: 0,
  REVERB_DECAY: 50,
  ECHO: 0,
  ECHO_FEEDBACK: 30,
  ECHO_MIX: 50,
  MIN_PITCH: 50,
  MAX_PITCH: 150,
  MAX_REVERB: 100,
  MAX_REVERB_DECAY: 100,
  MAX_ECHO: 100,
  MAX_ECHO_FEEDBACK: 100,
  MAX_ECHO_MIX: 100,
};

// Persistence Keys
export const STORAGE_KEYS = {
  PITCH: 'jackpot_tts_pitch',
  REVERB: 'jackpot_tts_reverb',
  REVERB_DECAY: 'jackpot_tts_reverb_decay',
  ECHO: 'jackpot_tts_echo',
  ECHO_FEEDBACK: 'jackpot_tts_echo_feedback',
  ECHO_MIX: 'jackpot_tts_echo_mix',
  VOLUME: 'jackpot_tts_volume',
  IDLE_ANIM: 'jackpot_tts_idle_anim',
  VOICE: 'jackpot_tts_voice',
  MOOD: 'jackpot_tts_mood',
  SPEED: 'jackpot_tts_speed',
  PRESET: 'jackpot_tts_preset',
  CUSTOM_PRESETS: 'jackpot_tts_vault',
};

// UI Strings
export const STRINGS = {
  APP_TITLE: 'JACKPOT SPEECH',
  GENERATE_BUTTON: 'SPIN & SPEAK',
  DOWNLOAD_BUTTON: 'COLLECT WIN (WAV)',
  INPUT_PLACEHOLDER: 'INSERT TEXT COIN HERE...',
  LOADING: 'SPINNING...',
  GENERATING_TEXT: 'PLACING BETS...',
  ERROR_GENERIC: 'TILT! Something went wrong.',
  ERROR_NO_TEXT: 'NO COIN! Please enter text before spinning.',
  ERROR_API_KEY: 'UNPLUGGED! API Key is missing or invalid.',
  ERROR_QUOTA: 'JAMMED! Too many requests. Try again in a moment.',
  ERROR_SAFETY: 'REJECTED! Content blocked by safety filters.',
  ERROR_NETWORK: 'SIGNAL LOST! Check your connection.',
  ERROR_STT_NOT_SUPPORTED: 'NOT COMPATIBLE! Speech recognition not supported.',
  ERROR_STT_DENIED: 'SILENCED! Microphone access denied.',
  SUCCESS_MESSAGE: 'JACKPOT! Audio generated.',
  SELECT_VOICE_LABEL: 'VOICE',
  SELECT_MOOD_LABEL: 'MOOD',
  SELECT_SPEED_LABEL: 'TEMPO',
  SELECT_PRESET_LABEL: 'PRESET',
  FX_PITCH_LABEL: 'PITCH MOD',
  FX_PITCH_TOOLTIP: 'Adjusts voice frequency. Lower for deep/evil tones, higher for helium/cartoon effects.',
  FX_REVERB_LABEL: 'REVERB INT',
  FX_REVERB_TOOLTIP: 'Adds spatial depth. Higher values simulate larger rooms like cathedrals or halls.',
  FX_REVERB_DECAY_LABEL: 'REVERB DECAY',
  FX_REVERB_DECAY_TOOLTIP: 'Sets how long the reverb tail lasts. High values create a persistent, dreamy wash.',
  FX_ECHO_LABEL: 'ECHO TIME',
  FX_ECHO_TOOLTIP: 'Rhythmic delay effect. Controls the time gap between the voice and its first repeat.',
  FX_ECHO_FEEDBACK_LABEL: 'ECHO FBK',
  FX_ECHO_FEEDBACK_TOOLTIP: 'Determines the number of repeats. High values create long, decaying echo loops.',
  FX_ECHO_MIX_LABEL: 'ECHO MIX',
  FX_ECHO_MIX_TOOLTIP: 'Controls volume balance. Sets how prominent the echo is compared to the main voice.',
  FX_RESET_LABEL: 'RESET TO DEFAULTS',
  FX_RESET_TOOLTIP: 'Instantly restores all modulator settings to their factory-neutral positions.',
  HISTORY_TITLE: 'RECENT WINS',
  HISTORY_CLEAR: 'CLEAR LOG',
  HISTORY_EMPTY: 'NO WINS RECORDED YET',
  VAULT_TITLE: 'PRESET VAULT',
  VAULT_SAVE: 'SAVE COMBO',
  VAULT_EMPTY: 'VAULT IS EMPTY',
  VAULT_PROMPT: 'NAME THIS COMBO:',
  VAULT_LOAD_TOOLTIP: 'Recall Settings',
  VAULT_DELETE_TOOLTIP: 'Delete Preset',
  PREVIEW_TEXT: (voice: string) => `Jackpot! I am ${voice}. Ready to speak your text.`,
  PREVIEW_TOOLTIP: 'Quick Listen',
  DICTATION_HINT: 'Listening to your command...',
  DICTATION_TOOLTIP: 'Voice Command',
  COPY_TOOLTIP: 'Copy Text',
  IDLE_ANIM_LABEL: 'IDLE VISUALS',
};

// UI Dimensions & Timing
export const ANIMATION_DURATION_MS = 500;
export const REEL_SPIN_DURATION_MS = 1200;
export const AUDIO_CONTEXT_SAMPLE_RATE = 24000;

// Slot Machine Colors
export const THEME_COLORS = {
  GOLD: '#FFD700',
  RED: '#FF0000',
  NEON_BLUE: '#00FFFF',
};
