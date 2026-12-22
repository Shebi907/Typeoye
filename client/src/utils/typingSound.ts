type KeySoundKind = 'key' | 'space' | 'backspace' | 'enter';
type KeyTiming = [number, number];
type PackConfig = { definitions: Record<string, { timing: KeyTiming[] }> };
type PendingHit = { key: string; code?: string; at: number };

const AUDIO_PATH = '/assets/keyboard-sounds/audio.ogg';
const CONFIG_PATH = '/assets/keyboard-sounds/config.json';
const OUTPUT_LEVEL = 0.46;
const MAX_OVERLAPPING_VOICES = 20;
const MAX_PENDING_HITS = 32;

let audioContext: AudioContext | null = null;
let output: DynamicsCompressorNode | null = null;
let samples: Record<string, AudioBuffer[]> | null = null;
let loadPromise: Promise<void> | null = null;
let activeVoices = 0;
let pendingHits: PendingHit[] = [];
const lastSample: Record<string, number> = {};

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !window.AudioContext) return null;
  audioContext ??= new window.AudioContext();
  return audioContext;
}

function createOutput(context: AudioContext) {
  if (output) return output;
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-10, context.currentTime);
  compressor.knee.setValueAtTime(5, context.currentTime);
  compressor.ratio.setValueAtTime(5, context.currentTime);
  compressor.attack.setValueAtTime(0.002, context.currentTime);
  compressor.release.setValueAtTime(0.085, context.currentTime);
  const master = context.createGain();
  master.gain.setValueAtTime(OUTPUT_LEVEL, context.currentTime);
  compressor.connect(master);
  master.connect(context.destination);
  output = compressor;
  return compressor;
}

function buildSample(context: AudioContext, recording: AudioBuffer, startMs: number, endMs: number): AudioBuffer | null {
  const start = Math.max(0, Math.floor((startMs / 1000) * recording.sampleRate));
  const end = Math.min(recording.length, Math.ceil((endMs / 1000) * recording.sampleRate));
  if (end <= start) return null;

  const channelData = Array.from({ length: recording.numberOfChannels }, (_, channel) => recording.getChannelData(channel).slice(start, end));
  let peak = 0;
  let lastAudibleFrame = 0;
  for (let frame = 0; frame < end - start; frame++) {
    let framePeak = 0;
    for (const channel of channelData) framePeak = Math.max(framePeak, Math.abs(channel[frame] ?? 0));
    if (framePeak > peak) peak = framePeak;
  }
  if (peak < 0.00001) return null;

  // Remove codec padding/silence at the clip tail while preserving a short natural decay.
  const noiseFloor = Math.max(0.00008, peak * 0.018);
  for (let frame = (end - start) - 1; frame >= 0; frame--) {
    if (channelData.some((channel) => Math.abs(channel[frame] ?? 0) >= noiseFloor)) {
      lastAudibleFrame = frame;
      break;
    }
  }
  const framesWithTail = Math.min(end - start, lastAudibleFrame + Math.ceil(recording.sampleRate * 0.035));
  const trimmedLength = Math.max(Math.ceil(recording.sampleRate * 0.025), framesWithTail);
  const targetPeak = 0.7;
  const normalize = Math.min(2.5, targetPeak / peak);
  const buffer = context.createBuffer(recording.numberOfChannels, trimmedLength, recording.sampleRate);
  channelData.forEach((channel, index) => {
    const result = buffer.getChannelData(index);
    for (let frame = 0; frame < trimmedLength; frame++) {
      result[frame] = Math.max(-0.92, Math.min(0.92, (channel[frame] ?? 0) * normalize));
    }
  });
  return buffer;
}

async function loadSampleBank(context: AudioContext): Promise<void> {
  if (samples) return;
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    const [audioResponse, configResponse] = await Promise.all([fetch(AUDIO_PATH), fetch(CONFIG_PATH)]);
    if (!audioResponse.ok || !configResponse.ok) throw new Error('Keyboard sound files could not be loaded');
    const [audioBytes, config] = await Promise.all([
      audioResponse.arrayBuffer(),
      configResponse.json() as Promise<PackConfig>,
    ]);
    const recording = await context.decodeAudioData(audioBytes);
    const loaded: Record<string, AudioBuffer[]> = {};
    for (const [code, definition] of Object.entries(config.definitions)) {
      const clips = definition.timing
        .map(([start, end]) => buildSample(context, recording, start, end))
        .filter((clip): clip is AudioBuffer => clip !== null);
      if (clips.length) loaded[code] = clips;
    }
    if (!Object.keys(loaded).length) throw new Error('Keyboard recording contains no usable key samples');
    samples = loaded;
    createOutput(context);

    // Play queued first keystrokes in their original rhythm if a user types before decode finishes.
    const queue = pendingHits;
    pendingHits = [];
    const startAt = context.currentTime + 0.005;
    const firstAt = queue[0]?.at ?? 0;
    for (const hit of queue) {
      const offset = Math.min(0.8, Math.max(0, (hit.at - firstAt) / 1000));
      playSample(hit.key, hit.code, startAt + offset);
    }
  })().catch((error) => {
    loadPromise = null;
    pendingHits = [];
    console.warn('[typing-sound] Could not load the keyboard sound pack:', error);
  });
  return loadPromise;
}

function kindFor(key: string): KeySoundKind {
  if (key === ' ') return 'space';
  if (key === 'Backspace') return 'backspace';
  if (key === 'Enter') return 'enter';
  return 'key';
}

function sampleCodes(kind: KeySoundKind): string[] {
  if (!samples) return [];
  if (kind === 'space') return ['Space'];
  if (kind === 'backspace') return ['Backspace'];
  if (kind === 'enter') return ['Enter'];
  return Object.keys(samples).filter((code) => /^Key[A-Z]$/.test(code));
}

function chooseSample(key: string, code?: string): { id: string; buffer: AudioBuffer } | null {
  if (!samples) return null;
  const kind = kindFor(key);
  const directCode = kind === 'key' ? code : kind === 'space' ? 'Space' : kind === 'backspace' ? 'Backspace' : 'Enter';
  let codeOptions = directCode && samples[directCode]?.length ? [directCode] : sampleCodes(kind);
  if (!codeOptions.length) codeOptions = sampleCodes('key');
  if (!codeOptions.length) return null;
  const selectedCode = codeOptions[Math.floor(Math.random() * codeOptions.length)];
  const clips = samples[selectedCode];
  if (!clips?.length) return null;
  const previous = lastSample[selectedCode] ?? -1;
  const index = clips.length > 1 && previous === 0 ? 1 : 0;
  lastSample[selectedCode] = index;
  return { id: selectedCode, buffer: clips[index] };
}

function playSample(key: string, code: string | undefined, when: number) {
  const context = audioContext;
  const destination = output;
  const selected = chooseSample(key, code);
  if (!context || !destination || !selected || activeVoices >= MAX_OVERLAPPING_VOICES) return;
  const source = context.createBufferSource();
  const voice = context.createGain();
  source.buffer = selected.buffer;
  // A very small speed spread makes repeated mobile keys less identical, while desktop physical keys keep their recorded identity.
  source.playbackRate.setValueAtTime(0.987 + Math.random() * 0.026, when);
  voice.gain.setValueAtTime(0.94 + Math.random() * 0.12, when);
  source.connect(voice);
  voice.connect(destination);
  activeVoices++;
  source.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
    source.disconnect();
    voice.disconnect();
  };
  source.start(when);
}

/** Starts fetching and decoding the small local CC0 recording pack before the first keystroke. */
export function prepareTypingSounds(enabled: boolean): void {
  if (!enabled) return;
  try {
    const context = getAudioContext();
    if (!context) return;
    createOutput(context);
    void loadSampleBank(context);
  } catch {
    // Sound is optional; audio setup never blocks typing.
  }
}

/** Plays a normalized recording slice for the physical key or the special key type. */
export function playTypingClick(enabled: boolean, key: string, code?: string): void {
  if (!enabled) return;
  try {
    const context = getAudioContext();
    if (!context) return;
    if (context.state === 'suspended') void context.resume();
    if (!samples) {
      if (pendingHits.length < MAX_PENDING_HITS) pendingHits.push({ key, code, at: performance.now() });
      void loadSampleBank(context);
      return;
    }
    playSample(key, code, context.currentTime + 0.002);
  } catch {
    // Sound is optional; unsupported or blocked audio never interrupts typing.
  }
}
