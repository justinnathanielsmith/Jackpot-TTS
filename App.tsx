
import React, { useRef, useEffect, useState } from 'react';
import { useTtsViewModel } from './viewmodels/useTtsViewModel';
import { SlotReel } from './components/SlotReel';
import { WaveVisualizer } from './components/WaveVisualizer';
import { LeverButton } from './components/LeverButton';
import { HistoryList } from './components/HistoryList';
import { STRINGS, AVAILABLE_VOICES, AVAILABLE_MOODS, AVAILABLE_SPEEDS, AVAILABLE_PRESETS, FX_DEFAULTS, AVAILABLE_IDLE_ANIMATIONS } from './constants';
import { Download, Volume2, Coins, Sparkles, AlertTriangle, Zap, Sliders, Waves, Share2, VolumeX, PlayCircle, Mic, MicOff, MonitorCheck, RotateCcw, Info, Archive, Save, Trash2, ChevronRight } from 'lucide-react';
import { GeneratedAudio, CustomVoicePreset } from './types';

const App: React.FC = () => {
  const { state, processIntent } = useTtsViewModel();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [justWon, setJustWon] = useState(false);

  useEffect(() => {
    if (state.generatedAudio && audioRef.current) {
       audioRef.current.src = state.generatedAudio.url;
       audioRef.current.volume = state.volume;
       audioRef.current.play()
         .then(() => {
           setIsPlaying(true);
           // Only show win animation if it wasn't a preview
           if (state.generatedAudio?.text !== STRINGS.PREVIEW_TEXT(state.generatedAudio?.voice || '')) {
             setJustWon(true);
             setTimeout(() => setJustWon(false), 2000);
           }
         })
         .catch(e => console.error("Auto-play blocked", e));
    }
  }, [state.generatedAudio]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = state.volume;
    }
  }, [state.volume]);

  const handleAudioEnded = () => setIsPlaying(false);

  const handleShare = async (item: GeneratedAudio) => {
    if (navigator.share) {
      try {
        const file = new File([item.blob], `jackpot_${item.id}.wav`, { type: 'audio/wav' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'Jackpot TTS Audio',
            text: `Listen to this voice generated via Jackpot TTS: "${item.text}"`,
          });
        } else {
          await navigator.share({
            title: 'Jackpot TTS Audio',
            text: `Listen to this voice generated via Jackpot TTS: "${item.text}"`,
            url: window.location.href
          });
        }
      } catch (error) {
        if ((error as Error).name !== 'AbortError') {
          console.error('Error sharing:', error);
        }
      }
    } else {
      alert("Sharing is not supported on this browser.");
    }
  };

  const handleSavePreset = () => {
    const name = prompt(STRINGS.VAULT_PROMPT, `Combo ${state.customPresets.length + 1}`);
    if (name && name.trim()) {
      processIntent({ type: 'SAVE_CUSTOM_PRESET', payload: name.trim() });
    }
  };

  const FXSlider = ({ label, value, min, max, onChange, id, tooltip }: any) => (
    <div className="flex flex-col gap-1 w-full group/slider">
      <div className="flex justify-between text-[10px] font-mono uppercase text-yellow-500 tracking-tighter items-center">
        <div className="flex items-center gap-1">
          <label htmlFor={id} className="cursor-help">{label}</label>
          <div className="relative inline-block group/info">
            <Info className="w-2.5 h-2.5 text-yellow-900/60 hover:text-yellow-400 transition-colors" />
            <div className="absolute bottom-full left-0 mb-2 w-48 p-2 bg-black border border-yellow-600 rounded text-[9px] font-mono normal-case text-yellow-200 invisible opacity-0 group-hover/info:visible group-hover/info:opacity-100 z-[60] shadow-2xl pointer-events-none transition-all duration-200">
              <div className="absolute bottom-[-4px] left-2 w-2 h-2 bg-black border-r border-b border-yellow-600 rotate-45"></div>
              {tooltip}
            </div>
          </div>
        </div>
        <span aria-hidden="true" className="font-bold">{value}</span>
      </div>
      <input 
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={`${label}: ${value}`}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-yellow-500 hover:accent-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-all"
        style={{
          background: `linear-gradient(to right, #eab308 ${((value - min) / (max - min)) * 100}%, #1f2937 0%)`
        }}
      />
    </div>
  );

  return (
    <main className="min-h-screen bg-neutral-900 flex items-center justify-center p-4 font-sans text-white overflow-y-auto selection:bg-yellow-500 selection:text-black">
      
      {/* Background Decor */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-900/20 via-black to-black pointer-events-none"></div>
      
      {/* Machine Cabinet */}
      <div className={`
        relative max-w-4xl w-full bg-gradient-to-b from-gray-800 to-black rounded-3xl p-2 border-4 border-gray-700 shadow-2xl my-8 transition-all duration-300
        ${state.reelSpinning ? 'animate-cabinet-shake border-yellow-500/50' : ''}
        ${justWon ? 'animate-jackpot-win border-yellow-400' : ''}
      `}>
        
        {/* Machine Top Lights */}
        <div className="absolute -top-3 left-10 right-10 h-6 flex justify-around items-center" aria-hidden="true">
            <div className={`w-1/4 h-2 rounded-full blur-sm transition-all ${state.reelSpinning ? 'bg-red-500 animate-ping' : 'bg-red-600/30'}`}></div>
            <div className={`w-1/4 h-2 rounded-full blur-sm transition-all delay-75 ${state.reelSpinning ? 'bg-yellow-400 animate-ping' : 'bg-yellow-600/30'}`}></div>
            <div className={`w-1/4 h-2 rounded-full blur-sm transition-all delay-150 ${state.reelSpinning ? 'bg-blue-400 animate-ping' : 'bg-blue-600/30'}`}></div>
        </div>
        
        {/* Main Panel */}
        <div className="bg-black border-[3px] border-yellow-600/50 rounded-2xl p-6 md:p-10 relative overflow-hidden">
          
          {/* Jackpot Win Banner */}
          {justWon && (
            <div role="alert" className="absolute top-0 left-0 w-full bg-yellow-500 text-black py-1 font-black text-center text-xs tracking-[1em] uppercase animate-pulse z-50">
              JACKPOT! JACKPOT! JACKPOT!
            </div>
          )}

          {/* Header */}
          <header className="mb-8 text-center relative z-10">
            <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 via-yellow-500 to-yellow-800 drop-shadow-[0_2px_10px_rgba(255,215,0,0.5)] tracking-tighter transform -skew-x-6">
              {STRINGS.APP_TITLE}
            </h1>
            <div className="flex justify-center items-center gap-2 mt-2 text-yellow-600 font-mono text-xs md:text-sm">
               <Zap className={`w-4 h-4 text-yellow-400 ${state.reelSpinning ? 'animate-spin' : ''}`} aria-hidden="true" />
               <span>QUAD REEL CHARACTER ENGINE</span>
               <Zap className={`w-4 h-4 text-yellow-400 ${state.reelSpinning ? 'animate-spin' : ''}`} aria-hidden="true" />
            </div>
          </header>

          <div className="grid gap-8 relative z-10">
            
            {/* Input Section */}
            <div className={`bg-gray-900 rounded-xl p-4 border transition-all duration-300 ${state.reelSpinning ? 'border-yellow-500/50 shadow-[0_0_15px_rgba(255,215,0,0.1)]' : 'border-gray-700'} relative`}>
               <div className="flex justify-between items-center mb-2">
                 <label htmlFor="text-input" className="block text-xs text-yellow-500 font-mono uppercase tracking-widest flex items-center gap-2">
                   <Coins className={`w-4 h-4 ${state.reelSpinning ? 'animate-spin' : ''}`} aria-hidden="true" /> {STRINGS.INPUT_PLACEHOLDER}
                 </label>
                 <div className="flex items-center gap-2">
                    <button
                        onClick={() => processIntent({ type: state.isListening ? 'STOP_DICTATION' : 'START_DICTATION' })}
                        className={`p-1.5 rounded-full border transition-all ${state.isListening ? 'bg-red-600 border-red-400 animate-pulse text-white shadow-[0_0_10px_rgba(220,38,38,0.5)]' : 'bg-gray-800 border-gray-700 text-yellow-500 hover:border-yellow-500'}`}
                        title={STRINGS.DICTATION_TOOLTIP}
                        aria-label={state.isListening ? "Stop listening" : "Start voice dictation"}
                        disabled={state.reelSpinning || state.isLoading}
                    >
                    {state.isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                 </div>
               </div>
               
               <div className="relative">
                 <textarea
                   id="text-input"
                   value={state.inputText}
                   onChange={(e) => processIntent({ type: 'SET_INPUT_TEXT', payload: e.target.value })}
                   placeholder="Enter text to speak..."
                   disabled={state.reelSpinning || state.isListening}
                   className="w-full bg-black/50 text-yellow-100 placeholder-yellow-700 border border-yellow-900/30 rounded-lg p-4 h-24 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 transition-all resize-none font-mono text-lg disabled:opacity-50"
                 />
                 {state.isListening && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg backdrop-blur-[2px] animate-in fade-in duration-300">
                      <div className="flex flex-col items-center gap-2">
                         <div className="flex gap-1">
                            <span className="w-1 h-4 bg-yellow-500 animate-bounce delay-75"></span>
                            <span className="w-1 h-4 bg-yellow-500 animate-bounce delay-150"></span>
                            <span className="w-1 h-4 bg-yellow-500 animate-bounce delay-300"></span>
                         </div>
                         <span className="text-[10px] font-mono text-yellow-400 uppercase tracking-widest">{STRINGS.DICTATION_HINT}</span>
                      </div>
                    </div>
                 )}
               </div>
            </div>

            {/* Middle Section: 4 Reels & FX DASHBOARD */}
            <div className="flex flex-col gap-6">
              
              {/* The Reels Row */}
              <nav className="flex gap-2 md:gap-3 overflow-x-auto pb-2 scrollbar-none" aria-label="Slot machine configuration reels">
                 <SlotReel 
                    label={STRINGS.SELECT_VOICE_LABEL}
                    options={AVAILABLE_VOICES}
                    selectedOption={state.selectedVoice}
                    isSpinning={state.reelSpinning}
                    onSelect={(voice) => processIntent({ type: 'SELECT_VOICE', payload: voice })}
                    onPreview={() => processIntent({ type: 'PREVIEW_VOICE' })}
                    isPreviewLoading={state.isPreviewLoading}
                 />
                 <SlotReel 
                    label={STRINGS.SELECT_MOOD_LABEL}
                    options={AVAILABLE_MOODS}
                    selectedOption={state.selectedMood}
                    isSpinning={state.reelSpinning}
                    onSelect={(mood) => processIntent({ type: 'SELECT_MOOD', payload: mood })}
                 />
                 <SlotReel 
                    label={STRINGS.SELECT_SPEED_LABEL}
                    options={AVAILABLE_SPEEDS}
                    selectedOption={state.selectedSpeed}
                    isSpinning={state.reelSpinning}
                    onSelect={(speed) => processIntent({ type: 'SELECT_SPEED', payload: speed })}
                 />
                 <SlotReel 
                    label={STRINGS.SELECT_PRESET_LABEL}
                    options={AVAILABLE_PRESETS}
                    selectedOption={state.selectedPreset}
                    isSpinning={state.reelSpinning}
                    onSelect={(preset) => processIntent({ type: 'SELECT_PRESET', payload: preset })}
                    accentColor="purple"
                 />
              </nav>

              {/* FX BOARD Section */}
              <section className="bg-gray-900/50 border border-yellow-900/20 rounded-xl p-4 flex flex-col gap-4 shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]" aria-labelledby="fx-modulator-title">
                 <div className="flex items-center justify-between text-yellow-500 font-mono text-[10px] uppercase tracking-widest">
                   <div className="flex items-center gap-2">
                     <Sliders className="w-3 h-3" aria-hidden="true" />
                     <span id="fx-modulator-title">FX MODULATOR DASHBOARD</span>
                   </div>
                   <div className="flex items-center gap-2">
                    <button 
                        onClick={handleSavePreset}
                        className="flex items-center gap-1.5 px-2 py-1 rounded bg-yellow-950/20 border border-yellow-600/30 hover:border-yellow-500 hover:text-yellow-400 transition-all active:scale-95 group/save relative"
                        title={STRINGS.VAULT_SAVE}
                    >
                        <Save className="w-3 h-3" />
                        <span>SAVE</span>
                    </button>
                    <button 
                        onClick={() => processIntent({ type: 'RESET_FX' })}
                        className="flex items-center gap-1.5 px-2 py-1 rounded bg-black border border-yellow-900/30 hover:border-yellow-500 hover:text-yellow-400 transition-all active:scale-95 group/reset relative"
                        title={STRINGS.FX_RESET_LABEL}
                    >
                        <RotateCcw className="w-3 h-3" />
                        <span>RESET</span>
                        <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-black border border-yellow-600 rounded text-[9px] font-mono normal-case text-yellow-200 invisible opacity-0 group-hover/reset:visible group-hover/reset:opacity-100 z-[60] shadow-2xl pointer-events-none transition-all duration-200">
                            <div className="absolute bottom-[-4px] right-4 w-2 h-2 bg-black border-r border-b border-yellow-600 rotate-45"></div>
                            {STRINGS.FX_RESET_TOOLTIP}
                        </div>
                    </button>
                   </div>
                 </div>
                 
                 {/* Reverb Controls Group */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-yellow-900/20">
                    <FXSlider 
                      id="fx-pitch"
                      label={STRINGS.FX_PITCH_LABEL}
                      tooltip={STRINGS.FX_PITCH_TOOLTIP}
                      value={state.pitch}
                      min={FX_DEFAULTS.MIN_PITCH}
                      max={FX_DEFAULTS.MAX_PITCH}
                      onChange={(val: number) => processIntent({ type: 'SET_PITCH', payload: val })}
                    />
                    <FXSlider 
                      id="fx-reverb"
                      label={STRINGS.FX_REVERB_LABEL}
                      tooltip={STRINGS.FX_REVERB_TOOLTIP}
                      value={state.reverb}
                      min={0}
                      max={FX_DEFAULTS.MAX_REVERB}
                      onChange={(val: number) => processIntent({ type: 'SET_REVERB', payload: val })}
                    />
                    <FXSlider 
                      id="fx-reverb-decay"
                      label={STRINGS.FX_REVERB_DECAY_LABEL}
                      tooltip={STRINGS.FX_REVERB_DECAY_TOOLTIP}
                      value={state.reverbDecay}
                      min={0}
                      max={FX_DEFAULTS.MAX_REVERB_DECAY}
                      onChange={(val: number) => processIntent({ type: 'SET_REVERB_DECAY', payload: val })}
                    />
                 </div>

                 {/* Echo Controls Group */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-yellow-900/20">
                    <FXSlider 
                      id="fx-echo"
                      label={STRINGS.FX_ECHO_LABEL}
                      tooltip={STRINGS.FX_ECHO_TOOLTIP}
                      value={state.echo}
                      min={0}
                      max={FX_DEFAULTS.MAX_ECHO}
                      onChange={(val: number) => processIntent({ type: 'SET_ECHO', payload: val })}
                    />
                    <FXSlider 
                      id="fx-echo-feedback"
                      label={STRINGS.FX_ECHO_FEEDBACK_LABEL}
                      tooltip={STRINGS.FX_ECHO_FEEDBACK_TOOLTIP}
                      value={state.echoFeedback}
                      min={0}
                      max={FX_DEFAULTS.MAX_ECHO_FEEDBACK}
                      onChange={(val: number) => processIntent({ type: 'SET_ECHO_FEEDBACK', payload: val })}
                    />
                    <FXSlider 
                      id="fx-echo-mix"
                      label={STRINGS.FX_ECHO_MIX_LABEL}
                      tooltip={STRINGS.FX_ECHO_MIX_TOOLTIP}
                      value={state.echoMix}
                      min={0}
                      max={FX_DEFAULTS.MAX_ECHO_MIX}
                      onChange={(val: number) => processIntent({ type: 'SET_ECHO_MIX', payload: val })}
                    />
                 </div>
              </section>

              {/* Visualizer & Volume Row */}
              <div className="space-y-2">
                 <div className="flex justify-between items-center">
                    <div className="flex flex-col gap-1">
                      <label htmlFor="volume-slider" className="text-xs text-yellow-500 font-mono uppercase tracking-widest flex items-center gap-1">
                        <Waves className="w-3 h-3" aria-hidden="true"/> Signal Output
                      </label>
                      
                      {/* Idle Visual Selection */}
                      <div className="flex items-center gap-2" role="group" aria-label="Idle animation selection">
                        <MonitorCheck className="w-3 h-3 text-yellow-700" />
                        <div className="flex gap-1">
                          {AVAILABLE_IDLE_ANIMATIONS.map((anim) => (
                            <button
                              key={anim.value}
                              onClick={() => processIntent({ type: 'SET_IDLE_ANIMATION', payload: anim.value })}
                              className={`text-[8px] font-black px-1.5 py-0.5 rounded border transition-all ${state.idleAnimation === anim.value ? 'bg-yellow-600 border-yellow-400 text-black shadow-[0_0_5px_rgba(255,215,0,0.3)]' : 'bg-gray-900 border-gray-800 text-yellow-800 hover:text-yellow-600'}`}
                            >
                              {anim.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-32 md:w-48">
                       {state.volume === 0 ? <VolumeX className="w-3 h-3 text-red-500" /> : <Volume2 className="w-3 h-3 text-yellow-500" />}
                       <input 
                         id="volume-slider"
                         type="range"
                         min="0"
                         max="100"
                         value={state.volume * 100}
                         aria-label={`Master Volume: ${Math.round(state.volume * 100)}%`}
                         onChange={(e) => processIntent({ type: 'SET_VOLUME', payload: parseInt(e.target.value) / 100 })}
                         className="flex-1 h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-yellow-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50"
                         style={{
                           background: `linear-gradient(to right, #eab308 ${state.volume * 100}%, #1f2937 0%)`
                         }}
                       />
                    </div>
                 </div>
                 {isPlaying && <div role="status" className="text-[10px] text-green-400 animate-pulse text-right font-mono uppercase">Streaming Output...</div>}
                 <WaveVisualizer isActive={state.reelSpinning || isPlaying} idleMode={state.idleAnimation} />
              </div>
            </div>

            {/* Custom Preset Vault Section */}
            {state.customPresets.length > 0 && (
              <section className="bg-black/50 border border-yellow-900/30 rounded-xl p-4 md:p-6 shadow-xl" aria-labelledby="vault-heading">
                <div className="flex justify-between items-center mb-4 pb-2 border-b border-yellow-900/20">
                  <h2 id="vault-heading" className="text-yellow-500 font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2">
                    <Archive className="w-4 h-4" /> {STRINGS.VAULT_TITLE}
                  </h2>
                  <span className="text-[9px] font-mono text-yellow-700 uppercase">{state.customPresets.length} STORED</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-yellow-900">
                  {state.customPresets.map((preset) => (
                    <div key={preset.id} className="flex items-center justify-between p-3 bg-neutral-900/80 border border-yellow-900/30 rounded-lg hover:border-yellow-600/50 transition-all group/preset">
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-yellow-100 truncate">{preset.name}</div>
                        <div className="text-[9px] text-yellow-700 font-mono uppercase truncate">{preset.voice} • {preset.mood} • {preset.characterPreset}</div>
                      </div>
                      <div className="flex items-center gap-1.5 ml-3">
                        <button 
                          onClick={() => processIntent({ type: 'LOAD_CUSTOM_PRESET', payload: preset })}
                          className="p-1.5 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-600 hover:text-black rounded transition-all"
                          title={STRINGS.VAULT_LOAD_TOOLTIP}
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => processIntent({ type: 'DELETE_CUSTOM_PRESET', payload: preset.id })}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white rounded transition-all opacity-0 group-hover/preset:opacity-100"
                          title={STRINGS.VAULT_DELETE_TOOLTIP}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Action Area */}
            <div className="pt-4 flex flex-col gap-6">
              {state.error && (
                <div role="alert" className="p-3 bg-red-900/30 border border-red-600 text-red-200 rounded text-sm text-center font-mono flex items-center justify-center gap-2 animate-bounce">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true"/> {state.error}
                </div>
              )}

              {/* Payout Tray */}
              {state.generatedAudio && !state.reelSpinning && !state.isLoading && (
                <section className="bg-yellow-900/10 border border-yellow-500/30 rounded-2xl p-4 md:p-6 animate-in slide-in-from-top-4 fade-in duration-500" aria-label="Current audio payout">
                    <div className="flex items-center justify-between mb-4">
                       <span className="text-xs font-black text-yellow-500 uppercase tracking-widest flex items-center gap-2">
                         <Sparkles className="w-4 h-4 animate-pulse" /> CURRENT WINNINGS
                       </span>
                       <div className="px-2 py-1 bg-yellow-500/10 rounded text-[9px] font-mono text-yellow-600 border border-yellow-500/20">
                          {state.generatedAudio.voice} / {state.generatedAudio.mood}
                       </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-3">
                        <button 
                          onClick={() => {
                            if (audioRef.current) {
                               audioRef.current.currentTime = 0;
                               audioRef.current.play();
                               setIsPlaying(true);
                            }
                          }}
                          className="bg-neutral-800 hover:bg-neutral-700 border border-yellow-500/20 text-yellow-500 font-bold py-3 rounded-xl transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
                          aria-label="Replay current win"
                        >
                          <PlayCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
                          <span className="text-[9px] uppercase tracking-tighter">REPLAY</span>
                        </button>
                        
                        <button 
                          onClick={() => handleShare(state.generatedAudio!)}
                          className="bg-neutral-800 hover:bg-neutral-700 border border-blue-500/20 text-blue-400 font-bold py-3 rounded-xl transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
                          aria-label="Share current win"
                        >
                          <Share2 className="w-6 h-6 group-hover:scale-110 transition-transform" />
                          <span className="text-[9px] uppercase tracking-tighter">SHARE</span>
                        </button>

                        <a
                          href={state.generatedAudio.url}
                          download={`jackpot_${state.generatedAudio.id}.wav`}
                          className="bg-yellow-500/90 hover:bg-yellow-400 text-black font-black py-3 rounded-xl transition-all flex flex-col items-center justify-center gap-1 group active:scale-95 shadow-[0_0_15px_rgba(234,179,8,0.3)]"
                          aria-label="Download current win as WAV"
                        >
                          <Download className="w-6 h-6 group-hover:animate-bounce" />
                          <span className="text-[9px] uppercase tracking-tighter">COLLECT</span>
                        </a>
                    </div>
                </section>
              )}

              {/* Lever Button */}
              <div className="relative group">
                <div className={`absolute -inset-1 bg-red-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200 ${state.reelSpinning ? 'animate-pulse opacity-100' : ''}`}></div>
                <LeverButton 
                  label={state.isLoading || state.reelSpinning ? STRINGS.LOADING : STRINGS.GENERATE_BUTTON}
                  onClick={() => processIntent({ type: 'GENERATE_SPEECH' })}
                  disabled={state.isLoading || state.reelSpinning}
                />
              </div>
            </div>
            
            <HistoryList 
              history={state.history} 
              onSelect={(item) => processIntent({ type: 'LOAD_FROM_HISTORY', payload: item })}
              onClear={() => processIntent({ type: 'CLEAR_HISTORY' })}
              currentItemId={state.generatedAudio?.id}
            />

            <audio 
              ref={audioRef} 
              onEnded={handleAudioEnded}
              onPause={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              className="hidden" 
            />
            
          </div>
          
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-700 via-yellow-400 to-yellow-700"></div>
        </div>

        <div className="absolute -bottom-4 left-8 w-12 h-6 bg-gray-900 rounded-b-lg shadow-lg"></div>
        <div className="absolute -bottom-4 right-8 w-12 h-6 bg-gray-900 rounded-b-lg shadow-lg"></div>
      </div>
    </main>
  );
};

export default App;
