/**
 * Small, soft sounds made in code (no audio files): a tick, a "done", and a chime when the
 * day counts. Off with the switch in Settings (saved per phone). On iPhone the ringer switch
 * also silences them.
 */

const KEY = 'rebuildos-sounds';
let ctx: AudioContext | null = null;

export function soundsOn(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundsOn(on: boolean): void {
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, 'off');
  } catch {
    // Storage blocked: the choice lasts for this visit only.
  }
  if (on) play('tick');
}

function audio(): AudioContext | null {
  if (!soundsOn() || typeof window === 'undefined') return null;
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  ctx ??= new Ctx();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** One soft note: quick attack, gentle decay. */
function note(c: AudioContext, freq: number, at: number, length: number, volume: number, type: OscillatorType = 'sine') {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(c.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

export type Sound = 'tick' | 'done' | 'counted';

export function play(sound: Sound): void {
  try {
    const c = audio();
    if (!c) return;
    const t = c.currentTime + 0.01;
    if (sound === 'tick') {
      note(c, 1318.5, t, 0.09, 0.05);
    } else if (sound === 'done') {
      note(c, 659.3, t, 0.22, 0.07);
      note(c, 987.8, t + 0.09, 0.35, 0.06);
    } else {
      // E major arpeggio, soft and bell-like.
      [659.3, 830.6, 987.8, 1318.5].forEach((f, i) => {
        note(c, f, t + i * 0.11, 1.1, 0.05);
        note(c, f * 2, t + i * 0.11, 0.5, 0.012, 'triangle');
      });
    }
  } catch {
    // Sound is a nicety; never let it break anything.
  }
}
