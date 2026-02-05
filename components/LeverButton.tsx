import React from 'react';
import { STRINGS } from '../constants';

interface LeverButtonProps {
  onClick: () => void;
  disabled: boolean;
  label: string;
}

export const LeverButton: React.FC<LeverButtonProps> = ({ onClick, disabled, label }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-busy={disabled}
      aria-label={disabled ? `Spinning the reels, please wait` : `Spin the reels to generate audio`}
      className={`
        relative w-full py-6 px-8 rounded-xl font-black text-2xl tracking-widest uppercase
        transition-all duration-75 transform overflow-hidden
        border-b-8 border-r-8 outline-none focus:ring-4 focus:ring-yellow-500/50
        ${disabled 
          ? 'bg-neutral-800 text-neutral-500 border-neutral-900 cursor-not-allowed translate-y-1 translate-x-1 border-b-4 border-r-4' 
          : 'bg-red-600 text-white border-red-900 hover:bg-red-500 hover:shadow-[0_0_40px_rgba(255,0,0,0.5)] active:border-b-0 active:border-r-0 active:translate-x-2 active:translate-y-2'
        }
      `}
    >
      <div className={`flex items-center justify-center gap-3 ${disabled ? 'animate-pulse' : ''}`}>
        {disabled ? (
           <div className="relative" aria-hidden="true">
             <span className="text-3xl animate-bounce inline-block">🍒</span>
             <span className="absolute -top-1 -right-1 text-xs animate-ping">✨</span>
           </div>
        ) : (
          <span className="text-3xl" aria-hidden="true">🎰</span>
        )}
        <span className="drop-shadow-md">{label}</span>
      </div>

      {/* Internal Glint */}
      <div className={`absolute top-0 -left-[100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[45deg] ${!disabled && 'group-hover:animate-[shimmer_2s_infinite]'}`}></div>
    </button>
  );
};