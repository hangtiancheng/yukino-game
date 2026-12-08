import type { GameAudioEvent } from "@/utils";

interface Voice {
  frequency: number;
  duration: number;
  gain: number;
  delay?: number;
  impact?: number;
}

const effects: Record<GameAudioEvent, Voice[]> = {
  move: [{ frequency: 810, duration: 0.033, gain: 0.15, impact: 0.36 }],
  rotate: [{ frequency: 1210, duration: 0.052, gain: 0.22, impact: 0.25 }],
  "soft-drop": [{ frequency: 530, duration: 0.036, gain: 0.1, impact: 0.23 }],
  lock: [{ frequency: 430, duration: 0.073, gain: 0.26, impact: 0.4 }],
  drop: [
    { frequency: 255, duration: 0.095, gain: 0.42, impact: 0.55 },
    { frequency: 1200, duration: 0.033, gain: 0.13, delay: 0.006, impact: 0.3 },
  ],
  hold: [
    { frequency: 740, duration: 0.062, gain: 0.15, impact: 0.18 },
    { frequency: 990, duration: 0.09, gain: 0.18, delay: 0.027 },
  ],
  clear: chime([659.25, 880, 1318.51], 0.042),
  tetris: chime([659.25, 880, 1108.73, 1318.51, 1760], 0.047),
  level: chime([587.33, 739.99, 880, 1174.66], 0.055),
  start: chime([523.25, 783.99, 1046.5], 0.037),
  pause: chime([698.46, 523.25], 0.033),
  resume: chime([523.25, 698.46], 0.033),
  restart: [{ frequency: 585, duration: 0.077, gain: 0.19, impact: 0.25 }],
  loss: chime([493.88, 392, 293.66], 0.081),
};

function chime(notes: number[], spacing: number): Voice[] {
  return notes.map((frequency, index) => ({
    frequency,
    delay: spacing * index,
    duration: index === notes.length - 1 ? 0.25 : 0.16,
    gain: 0.23,
  }));
}

export function createEffectBuffer(
  context: AudioContext,
  event: GameAudioEvent,
): AudioBuffer {
  const voices = effects[event];
  const rate = context.sampleRate;
  const length = Math.ceil(
    Math.max(...voices.map((voice) => voice.duration + (voice.delay ?? 0))) *
      rate,
  );
  const buffer = context.createBuffer(1, length, rate);
  const samples = buffer.getChannelData(0);
  for (const voice of voices) addVoice(samples, rate, voice);
  return buffer;
}

function addVoice(samples: Float32Array, rate: number, voice: Voice): void {
  const offset = Math.round((voice.delay ?? 0) * rate);
  const frames = Math.ceil(voice.duration * rate);
  const impact = voice.impact ?? 0;
  let phase = 0;
  let seed = 2179;
  let previousNoise = 0;

  for (
    let index = 0;
    index < frames && offset + index < samples.length;
    index += 1
  ) {
    const time = index / rate;
    const attack = Math.min(time / (impact ? 0.0012 : 0.004), 1);
    const tail = Math.min((voice.duration - time) / 0.012, 1);
    const pitch =
      voice.frequency * (1 + impact * 0.72 * Math.exp(-time / 0.008));
    phase += (2 * Math.PI * pitch) / rate;
    const body = Math.sin(phase) * Math.exp((-5 * time) / voice.duration);
    const partial = Math.sin(phase * 2.03) * 0.22 * Math.exp(-time / 0.018);
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    const transient =
      (noise - previousNoise) * impact * 0.24 * Math.exp(-time / 0.0035);
    previousNoise = noise;

    const sample = (body + partial + transient) * attack * tail * voice.gain;
    samples[offset + index] = (samples[offset + index] ?? 0) + sample;
  }
}
