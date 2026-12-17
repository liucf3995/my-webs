let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  return audioCtx;
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume();
  }
}

export function playBell(volume = 0.7): void {
  if (volume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume();
  }

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5 -> E5 -> G5

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.14;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.35), start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + 0.46);
  });
}

export type AmbientSoundType = "off" | "brown" | "pink" | "rain" | "wind";

let ambientSource: AudioBufferSourceNode | null = null;
let ambientGain: GainNode | null = null;
let ambientLfo: OscillatorNode | null = null;
let currentAmbientType: AmbientSoundType = "off";

function createNoiseBuffer(ctx: AudioContext, kind: "white" | "pink" | "brown"): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 3; // 3 秒循环缓冲
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  if (kind === "white") {
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  if (kind === "brown") {
    let lastOut = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 3.2;
    }
    return buffer;
  }

  // pink noise (Paul Kellet 近似)
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
    b6 = white * 0.115926;
  }
  return buffer;
}

export function stopAmbient(): void {
  try {
    ambientSource?.stop();
  } catch {
    // 已停止时忽略
  }
  try {
    ambientLfo?.stop();
  } catch {
    // 已停止时忽略
  }
  ambientSource?.disconnect();
  ambientLfo?.disconnect();
  ambientGain?.disconnect();
  ambientSource = null;
  ambientLfo = null;
  ambientGain = null;
  currentAmbientType = "off";
}

export function setAmbientVolume(volume: number): void {
  if (!ambientGain || !audioCtx) return;
  const clamped = Math.min(1, Math.max(0, volume));
  ambientGain.gain.setTargetAtTime(clamped * 0.25, audioCtx.currentTime, 0.08);
}

export function startAmbient(type: AmbientSoundType, volume: number): void {
  if (type === "off") {
    stopAmbient();
    return;
  }
  if (currentAmbientType === type && ambientSource) {
    setAmbientVolume(volume);
    return;
  }

  stopAmbient();
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume();
  }

  const source = ctx.createBufferSource();
  source.loop = true;

  const gain = ctx.createGain();
  const clamped = Math.min(1, Math.max(0, volume));
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.setTargetAtTime(clamped * 0.25, ctx.currentTime, 0.15);

  if (type === "brown") {
    source.buffer = createNoiseBuffer(ctx, "brown");
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    source.connect(filter);
    filter.connect(gain);
  } else if (type === "pink") {
    source.buffer = createNoiseBuffer(ctx, "pink");
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1800;
    source.connect(filter);
    filter.connect(gain);
  } else if (type === "rain") {
    source.buffer = createNoiseBuffer(ctx, "white");
    const highpass = ctx.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 700;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 4200;
    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(gain);
  } else {
    // wind：带通滤波 + 低频 LFO 缓慢扫频
    source.buffer = createNoiseBuffer(ctx, "pink");
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.value = 450;
    bandpass.Q.value = 2.5;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.18;
    lfoGain.gain.value = 220;
    lfo.connect(lfoGain);
    lfoGain.connect(bandpass.frequency);
    lfo.start();
    ambientLfo = lfo;

    source.connect(bandpass);
    bandpass.connect(gain);
  }

  gain.connect(ctx.destination);
  source.start();

  ambientSource = source;
  ambientGain = gain;
  currentAmbientType = type;
}
