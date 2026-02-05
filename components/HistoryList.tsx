
import React from 'react';
import { GeneratedAudio } from '../types';
import { STRINGS } from '../constants';
import { Download, Play, Trash2, Clock, Share2, Copy } from 'lucide-react';
import { playSound } from '../services/audioUtils';

interface HistoryListProps {
  history: GeneratedAudio[];
  onSelect: (item: GeneratedAudio) => void;
  onClear: () => void;
  currentItemId: string | undefined;
}

export const HistoryList: React.FC<HistoryListProps> = ({ history, onSelect, onClear, currentItemId }) => {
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
      alert("Sharing is not supported on this browser. Try downloading the file instead!");
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      playSound('click');
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  if (history.length === 0) return null;

  return (
    <section 
      className="mt-8 bg-black/80 border-2 border-yellow-900/50 rounded-xl p-6 shadow-2xl relative overflow-hidden group animate-in fade-in slide-in-from-bottom-4 duration-500"
      aria-labelledby="history-heading"
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-4 pb-2 border-b border-yellow-900/30">
        <h2 id="history-heading" className="text-yellow-500 font-black text-lg uppercase tracking-widest flex items-center gap-2">
          <Clock className="w-5 h-5" aria-hidden="true" />
          {STRINGS.HISTORY_TITLE}
        </h2>
        <span className="text-[10px] text-yellow-600 font-mono uppercase tracking-tighter">
          {history.length} ITEMS STORED
        </span>
      </div>

      {/* List */}
      <ul className="space-y-3 max-h-80 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-yellow-900 scrollbar-track-transparent">
        {history.map((item, index) => {
           const isSelected = item.id === currentItemId;
           return (
            <li 
              key={item.id}
              className={`
                flex flex-col md:flex-row md:items-center justify-between p-4 rounded-lg border transition-all duration-200 gap-4
                ${isSelected 
                  ? 'bg-yellow-900/20 border-yellow-600/50 shadow-[inset_0_0_15px_rgba(255,215,0,0.1)]' 
                  : 'bg-gray-900/50 border-gray-800 hover:border-yellow-800/50 hover:bg-gray-800'
                }
              `}
              aria-current={isSelected ? 'true' : undefined}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded tracking-widest ${isSelected ? 'bg-yellow-600 text-black' : 'bg-gray-700 text-gray-200'}`}>
                    {item.voice}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-sm text-gray-100 font-mono opacity-95 line-clamp-2 md:line-clamp-1">
                  {item.text}
                </p>
              </div>

              <div className="flex items-center gap-2 self-end md:self-center">
                <button
                  onClick={() => onSelect(item)}
                  className="p-2 rounded-lg hover:bg-yellow-500/20 text-yellow-500 transition-colors focus:ring-2 focus:ring-yellow-500 outline-none flex items-center gap-1.5"
                  title="Load & Play"
                  aria-label={`Load and play entry ${index + 1}: ${item.text.substring(0, 20)}...`}
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span className="text-[10px] uppercase font-bold md:hidden">Play</span>
                </button>

                <button
                  onClick={() => handleCopy(item.text)}
                  className="p-2 rounded-lg hover:bg-yellow-500/20 text-yellow-500 transition-colors focus:ring-2 focus:ring-yellow-500 outline-none flex items-center gap-1.5"
                  title={STRINGS.COPY_TOOLTIP}
                  aria-label={`Copy text from entry ${index + 1}`}
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span className="text-[10px] uppercase font-bold md:hidden">Copy</span>
                </button>
                
                <button
                  onClick={() => handleShare(item)}
                  className="p-2 rounded-lg hover:bg-blue-500/20 text-blue-400 transition-colors focus:ring-2 focus:ring-blue-400 outline-none flex items-center gap-1.5"
                  title="Share"
                  aria-label={`Share entry ${index + 1}`}
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span className="text-[10px] uppercase font-bold md:hidden">Share</span>
                </button>

                <a
                  href={item.url}
                  download={`jackpot_${item.id}.wav`}
                  className="p-2 px-3 rounded-lg bg-green-900/20 hover:bg-green-500/30 text-green-500 transition-colors focus:ring-2 focus:ring-green-500 outline-none flex items-center gap-2 border border-green-900/50"
                  title="Download WAV"
                  aria-label={`Download entry ${index + 1} as WAV file`}
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span className="text-[10px] uppercase font-black tracking-wider">Download</span>
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Footer Actions */}
      <div className="mt-6 pt-4 border-t border-yellow-900/30 flex justify-center">
        <button 
          onClick={() => {
            if (confirm("Are you sure you want to clear all history? This cannot be undone.")) {
              onClear();
            }
          }}
          className="group relative px-6 py-2 bg-neutral-900 hover:bg-red-950/40 border border-red-900/50 hover:border-red-600 text-red-500 transition-all rounded-lg flex items-center gap-2 overflow-hidden shadow-lg active:scale-95 outline-none focus:ring-2 focus:ring-red-600"
          aria-label="Clear all recent wins from history"
        >
          {/* Button Glint */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-red-500/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
          
          <Trash2 className="w-4 h-4 group-hover:animate-bounce" aria-hidden="true" />
          <span className="text-xs font-black uppercase tracking-[0.2em]">
            {STRINGS.HISTORY_CLEAR}
          </span>
          
          {/* Decorative Corner LEDs */}
          <div className="absolute top-1 left-1 w-1 h-1 rounded-full bg-red-900 group-hover:bg-red-500 transition-colors"></div>
          <div className="absolute bottom-1 right-1 w-1 h-1 rounded-full bg-red-900 group-hover:bg-red-500 transition-colors"></div>
        </button>
      </div>
      
      {/* Decorative scanline */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] opacity-20"></div>
    </section>
  );
};
