import { NUM_CHANNELS, SAMPLE_RATE } from '../constants';

/**
 * Encodes raw PCM samples into a standard WAV file format.
 */
export const encodeWav = (samples: Float32Array, sampleRate: number = SAMPLE_RATE): Blob => {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  // RIFF chunk descriptor
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, 'WAVE');

  // fmt sub-chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true); // AudioFormat (1 for PCM)
  view.setUint16(22, NUM_CHANNELS, true); // NumChannels
  view.setUint32(24, sampleRate, true); // SampleRate
  view.setUint32(28, sampleRate * NUM_CHANNELS * 2, true); // ByteRate
  view.setUint16(32, NUM_CHANNELS * 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample

  // data sub-chunk
  writeString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);

  // Write PCM samples
  floatTo16BitPCM(view, 44, samples);

  return new Blob([view], { type: 'audio/wav' });
};

const writeString = (view: DataView, offset: number, string: string) => {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
};

const floatTo16BitPCM = (output: DataView, offset: number, input: Float32Array) => {
  for (let i = 0; i < input.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
};

/**
 * Decodes a base64 string to a Float32Array representing PCM audio.
 */
export const decodeBase64ToFloat32 = (base64: string): Float32Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768.0;
  }
  
  return float32;
};

/**
 * Applies professional post-processing effects using Web Audio API OfflineAudioContext.
 */
export const processAudioWithFX = async (
  samples: Float32Array, 
  params: {
    pitch: number;
    reverb: number;
    reverbDecay: number;
    echo: number;
    echoFeedback: number;
    echoMix: number;
  }
): Promise<Float32Array> => {
  const sampleRate = SAMPLE_RATE;
  const pitchFactor = params.pitch / 100;
  
  // Calculate duration, adding a tail for effects
  const baseDuration = (samples.length / sampleRate) / pitchFactor;
  const tailDuration = 2.5; 
  const totalDuration = baseDuration + tailDuration;
  
  const offlineCtx = new OfflineAudioContext(1, Math.ceil(totalDuration * sampleRate), sampleRate);

  // 1. Audio Source
  const audioBuffer = offlineCtx.createBuffer(1, samples.length, sampleRate);
  audioBuffer.copyToChannel(samples, 0);
  const source = offlineCtx.createBufferSource();
  source.buffer = audioBuffer;
  source.playbackRate.value = pitchFactor;

  // 2. Echo / Delay Effect
  const delayNode = offlineCtx.createDelay(1.0);
  // Max delay of 0.8s, based on user 'echo' intensity
  delayNode.delayTime.value = (params.echo / 100) * 0.8;
  
  const feedbackNode = offlineCtx.createGain();
  feedbackNode.gain.value = (params.echoFeedback / 100) * 0.7; // Cap feedback for stability

  const echoMixNode = offlineCtx.createGain();
  echoMixNode.gain.value = params.echo > 0 ? (params.echoMix / 100) : 0;

  // Echo Chain: source -> delay -> feedback -> delay
  source.connect(delayNode);
  delayNode.connect(feedbackNode);
  feedbackNode.connect(delayNode);
  
  // 3. Reverb Effect (Convolver with generated impulse response)
  const reverbConvolver = offlineCtx.createConvolver();
  const irDuration = Math.max(0.1, (params.reverbDecay / 100) * 4.0); // Up to 4s decay
  const irLength = sampleRate * irDuration;
  const impulse = offlineCtx.createBuffer(1, irLength, sampleRate);
  const impulseData = impulse.getChannelData(0);
  
  // Generate decaying white noise for algorithmic reverb feel
  for (let i = 0; i < irLength; i++) {
    impulseData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLength, 2);
  }
  reverbConvolver.buffer = impulse;

  const reverbMixNode = offlineCtx.createGain();
  reverbMixNode.gain.value = (params.reverb / 100) * 0.6; // Max 60% wetness for clarity

  // 4. Connect everything
  const mainGain = offlineCtx.createGain();
  mainGain.gain.value = 1.0;

  // Dry Path
  source.connect(mainGain);
  
  // Echo Path
  delayNode.connect(echoMixNode);
  echoMixNode.connect(mainGain);

  // Reverb Path (Applied to both dry and delayed signal for depth)
  mainGain.connect(reverbConvolver);
  reverbConvolver.connect(reverbMixNode);
  reverbMixNode.connect(offlineCtx.destination);

  // Final dry output
  mainGain.connect(offlineCtx.destination);

  source.start(0);
  const renderedBuffer = await offlineCtx.startRendering();
  return renderedBuffer.getChannelData(0);
};

// --- Simple Synth for UI Sounds ---

const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();

export const playSound = (type: 'click' | 'spin' | 'win' | 'error') => {
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  const now = audioCtx.currentTime;

  switch (type) {
    case 'click':
      osc.type = 'square';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
      break;
      
    case 'spin':
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.linearRampToValueAtTime(600, now + 0.2);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
      break;
      
    case 'win':
      osc.type = 'triangle';
      // Arpeggio
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
      osc.frequency.setValueAtTime(1046.50, now + 0.3); // C6
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
      osc.start(now);
      osc.stop(now + 0.6);
      break;

    case 'error':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.3);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
  }
};