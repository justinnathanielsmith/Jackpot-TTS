
import React, { useEffect, useRef } from 'react';
import { IdleAnimationType } from '../constants';

interface WaveVisualizerProps {
  isActive: boolean; // True if audio is playing or processing
  idleMode?: IdleAnimationType;
}

export const WaveVisualizer: React.FC<WaveVisualizerProps> = ({ isActive, idleMode = 'drift' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let t = 0;

    const render = () => {
      // Resize
      if (canvas.width !== canvas.offsetWidth || canvas.height !== canvas.offsetHeight) {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
      }

      const w = canvas.width;
      const h = canvas.height;
      const cy = h / 2;

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);

      // Grid Lines (Retro effect)
      ctx.strokeStyle = '#331133';
      ctx.lineWidth = 1;
      for (let i = 0; i < w; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
      }

      if (!isActive) {
        // --- Idle Modes ---
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#550000';

        switch (idleMode) {
          case 'flatline':
            ctx.beginPath();
            ctx.moveTo(0, cy);
            ctx.lineTo(w, cy);
            ctx.stroke();
            break;

          case 'pulse':
            const pulseAmp = 20 * Math.pow(Math.sin(t * 0.05), 4);
            ctx.beginPath();
            ctx.strokeStyle = `rgb(${85 + pulseAmp * 2}, 0, 0)`;
            ctx.moveTo(0, cy);
            for (let x = 0; x < w; x += 5) {
              const distFromCenter = Math.abs(x - w / 2) / (w / 2);
              const envelope = Math.max(0, 1 - distFromCenter * 2);
              const y = cy + Math.sin(x * 0.1 + t * 0.2) * pulseAmp * envelope;
              ctx.lineTo(x, y);
            }
            ctx.stroke();
            break;

          case 'drift':
            ctx.beginPath();
            ctx.moveTo(0, cy);
            for (let x = 0; x < w; x += 5) {
              const y = cy + Math.sin(x * 0.01 + t * 0.02) * 5;
              ctx.lineTo(x, y);
            }
            ctx.stroke();
            break;

          case 'glitch':
            ctx.beginPath();
            ctx.moveTo(0, cy);
            for (let x = 0; x < w; x += 10) {
              const jitter = Math.random() > 0.95 ? (Math.random() - 0.5) * 20 : 0;
              ctx.lineTo(x, cy + jitter);
            }
            ctx.stroke();
            break;
        }
        
        t += 1;
      } else {
        // --- Active Sine Waves ---
        const colors = ['#FF00FF', '#00FFFF', '#FFFF00'];
        
        colors.forEach((color, idx) => {
          ctx.beginPath();
          ctx.strokeStyle = color;
          ctx.lineWidth = 3;
          
          for (let x = 0; x < w; x+=5) {
            // Combine sines
            const freq = 0.02 + (idx * 0.01);
            const amp = 30 + (Math.sin(t * 0.05) * 10);
            const phase = t * (0.1 + (idx * 0.05));
            const y = cy + Math.sin(x * freq + phase) * amp;
            
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.shadowBlur = 10;
          ctx.shadowColor = color;
          ctx.stroke();
          ctx.shadowBlur = 0;
        });

        t += 1;
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [isActive, idleMode]);

  return (
    <canvas 
      ref={canvasRef} 
      className="w-full h-32 rounded-md border-2 border-purple-900 bg-black shadow-[inset_0_0_20px_rgba(0,0,0,1)]" 
    />
  );
};
