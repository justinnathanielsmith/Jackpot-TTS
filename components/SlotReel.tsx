
import React, { useState, useMemo } from 'react';
import { Volume2, Loader2, List, Search, X } from 'lucide-react';
import { STRINGS } from '../constants';

interface SlotReelProps {
  label: string;
  options: readonly string[];
  selectedOption: string;
  isSpinning: boolean;
  onSelect: (option: string) => void;
  accentColor?: string;
  onPreview?: () => void;
  isPreviewLoading?: boolean;
}

export const SlotReel: React.FC<SlotReelProps> = ({ 
  label, 
  options, 
  selectedOption, 
  isSpinning, 
  onSelect,
  accentColor = 'yellow',
  onPreview,
  isPreviewLoading = false
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const currentIndex = options.indexOf(selectedOption);
  const prevIndex = (currentIndex - 1 + options.length) % options.length;
  const nextIndex = (currentIndex + 1) % options.length;

  const formatDisplay = (val: string) => {
    if (label === 'VOICE') {
      return val.charAt(0).toUpperCase() + val.slice(1);
    }
    return val;
  };

  const filteredOptions = useMemo(() => 
    options.filter(opt => opt.toLowerCase().includes(searchQuery.toLowerCase())),
    [options, searchQuery]
  );

  const handleSelectFromMenu = (opt: string) => {
    onSelect(opt);
    setShowMenu(false);
    setSearchQuery('');
  };

  // Pre-calculate a small set of options for the "spinning strip" to keep DOM light
  const spinStrip = useMemo(() => {
    const stripSize = 8;
    const base = options.slice(0, stripSize);
    return [...base, ...base];
  }, [options]);

  return (
    <div className="relative group flex-1" role="group" aria-labelledby={`label-${label}`}>
      {/* Outer Glow */}
      <div className={`absolute -inset-0.5 bg-gradient-to-b from-${accentColor}-400 to-${accentColor}-900 rounded-lg blur-[2px] ${isSpinning ? 'opacity-100 animate-pulse' : 'opacity-40 group-hover:opacity-100'} transition duration-500`}></div>
      
      <div className="relative bg-black border-2 border-yellow-700/50 rounded-lg p-2 h-28 overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,1)] flex items-center justify-center reel-container">
        {/* Glass Reflection */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none z-10"></div>
        
        {/* The Reel Container */}
        <div 
          className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden"
          aria-live="polite"
        >
           {isSpinning ? (
             <div className="flex flex-col items-center animate-reel-spin blur-[2px] opacity-70" aria-hidden="true">
                {spinStrip.map((opt, i) => (
                  <div key={i} className="text-yellow-500 font-black text-xl uppercase py-2 h-10 flex items-center">
                    {formatDisplay(opt)}
                  </div>
                ))}
             </div>
           ) : (
             <div className="transform transition-transform duration-500 ease-out flex flex-col items-center w-full will-change-transform">
                <div className="text-gray-800 font-bold text-sm mb-2 opacity-20 select-none truncate w-full text-center" aria-hidden="true">
                  {formatDisplay(options[prevIndex])}
                </div>
                
                <div className="text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-600 font-black text-xl uppercase drop-shadow-[0_2px_4px_rgba(255,215,0,0.4)] tracking-tight z-20 truncate w-full text-center scale-110">
                  <span className="sr-only">Selected {label}: </span>
                  {formatDisplay(selectedOption)}
                </div>

                <div className="text-gray-800 font-bold text-sm mt-2 opacity-20 select-none truncate w-full text-center" aria-hidden="true">
                  {formatDisplay(options[nextIndex])}
                </div>
             </div>
           )}
        </div>

        {/* Selection Frame Overlay */}
        <div className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-10 border-y-2 ${isSpinning ? 'border-yellow-400/50 animate-pulse' : 'border-yellow-500/20'} pointer-events-none bg-yellow-500/5 z-20`}></div>

        {/* Cycle Click Area */}
        <button 
          onClick={() => {
             const next = options[nextIndex];
             onSelect(next);
          }}
          className="absolute inset-0 z-30 cursor-pointer w-full h-full opacity-0 focus:opacity-100 focus:bg-yellow-500/10 focus:outline-none focus:ring-2 focus:ring-yellow-500 rounded-lg transition-opacity"
          aria-label={`Cycle ${label}. Current: ${selectedOption}. Click to cycle.`}
          disabled={isSpinning}
        />

        {/* Toolbar */}
        <div className="absolute bottom-1 left-1 right-1 flex justify-between items-center z-40">
           {!isSpinning && (
             <button
               onClick={(e) => {
                 e.stopPropagation();
                 setShowMenu(true);
               }}
               className="p-1 rounded-md bg-gray-900/80 hover:bg-yellow-500/20 text-yellow-600 hover:text-yellow-400 border border-yellow-900/50 transition-all focus:outline-none focus:ring-1 focus:ring-yellow-500"
               title={`Select ${label} from list`}
               aria-label={`Open direct selection menu for ${label}`}
             >
               <List className="w-3 h-3" />
             </button>
           )}

           {onPreview && !isSpinning && (
             <button
               onClick={(e) => {
                 e.stopPropagation();
                 onPreview();
               }}
               disabled={isPreviewLoading}
               className={`p-1 rounded-md bg-gray-900/80 hover:bg-yellow-500/20 text-yellow-600 hover:text-yellow-400 border border-yellow-900/50 transition-all focus:outline-none focus:ring-1 focus:ring-yellow-500 ${isPreviewLoading ? 'animate-pulse' : ''}`}
               title={STRINGS.PREVIEW_TOOLTIP}
               aria-label={`Preview ${selectedOption} voice`}
             >
               {isPreviewLoading ? (
                 <Loader2 className="w-3 h-3 animate-spin" />
               ) : (
                 <Volume2 className="w-3 h-3" />
               )}
             </button>
           )}
        </div>
      </div>
      
      <div 
        id={`label-${label}`}
        className={`text-center mt-1 font-mono text-[10px] uppercase tracking-tighter transition-colors ${isSpinning ? 'text-yellow-400 animate-pulse' : 'text-yellow-500'}`}
      >
        {label}
      </div>

      {/* Selection Menu Overlay */}
      {showMenu && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 animate-in fade-in zoom-in-95 duration-200">
          <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={() => setShowMenu(false)}></div>
          
          <div className="relative w-full max-w-2xl max-h-[80vh] bg-neutral-950 border-2 border-yellow-600 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,1)] overflow-hidden flex flex-col">
            <div className="p-4 border-b border-yellow-900/50 flex justify-between items-center bg-black">
              <h3 className="text-yellow-500 font-black tracking-widest uppercase">SELECT {label}</h3>
              <button 
                onClick={() => setShowMenu(false)}
                className="p-1 hover:bg-red-500/20 text-gray-500 hover:text-red-500 rounded-md transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {options.length > 10 && (
              <div className="p-4 bg-neutral-900/50 border-b border-yellow-900/20">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-yellow-700" />
                  <input 
                    autoFocus
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Search ${label.toLowerCase()}...`}
                    className="w-full bg-black border border-yellow-900/50 rounded-lg py-2 pl-10 pr-4 text-yellow-100 placeholder-yellow-900 focus:outline-none focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500 font-mono text-sm"
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-yellow-900 scrollbar-track-transparent">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {filteredOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleSelectFromMenu(opt)}
                    className={`
                      p-3 rounded-lg border text-xs font-bold uppercase transition-all text-center
                      ${opt === selectedOption 
                        ? 'bg-yellow-500 text-black border-yellow-400 shadow-[0_0_15px_rgba(255,215,0,0.3)]' 
                        : 'bg-neutral-900 text-yellow-700 border-yellow-900/30 hover:border-yellow-500 hover:text-yellow-500 hover:bg-neutral-800'
                      }
                    `}
                  >
                    {formatDisplay(opt)}
                  </button>
                ))}
                {filteredOptions.length === 0 && (
                  <div className="col-span-full py-8 text-center text-yellow-900 font-mono italic">
                    No results found for "{searchQuery}"
                  </div>
                )}
              </div>
            </div>

            <div className="h-1 bg-gradient-to-r from-yellow-700 via-yellow-400 to-yellow-700"></div>
          </div>
        </div>
      )}
    </div>
  );
};
