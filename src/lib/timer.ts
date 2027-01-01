import { useSyncExternalStore } from 'react';
import { today } from './dates';
import { newId } from './model';
import { change } from './store';

export interface Timer {
  phase: 'idle' | 'focus' | 'break';
  /** When the time is up, in milliseconds. Null while paused. */
  endsAt: number | null;
  /** Milliseconds left while paused. */
  left: number;
  total: number;
  task: string | null;
}

// It lives outside the page, so it keeps running on other pages. It counts to a moment
// and not in steps, because browsers slow down timers in tabs that are not visible.
const idle: Timer = { phase: 'idle', endsAt: null, left: 0, total: 0, task: null };
let timer = idle;
let ticking: ReturnType<typeof setInterval> | undefined;
let options = { breakMinutes: 5, sound: true };
const listeners = new Set<() => void>();

function set(next: Timer) {
  timer = next;
  clearInterval(ticking);
  if (next.endsAt !== null) ticking = setInterval(tick, 250);
  listeners.forEach((listener) => listener());
}

function tick() {
  if (timer.endsAt !== null && Date.now() >= timer.endsAt) return finish();
  // A new object makes the page draw the time again.
  timer = { ...timer };
  listeners.forEach((listener) => listener());
}

function finish() {
  if (options.sound) chime();
  if (timer.phase === 'break') return set({ ...idle, task: timer.task });
  log(timer.total);
  const total = options.breakMinutes * 60_000;
  set({ phase: 'break', endsAt: Date.now() + total, left: total, total, task: timer.task });
}

function log(time: number) {
  const minutes = Math.round(time / 60_000);
  const { task } = timer;
  if (minutes > 0)
    change((data) => ({ ...data, focus: [...data.focus, { id: newId(), day: today(), minutes, task }] }));
}

export const timeLeft = (t: Timer) => (t.endsAt === null ? t.left : Math.max(0, t.endsAt - Date.now()));

export function start(minutes: number, task: string | null, settings: typeof options) {
  options = settings;
  const total = minutes * 60_000;
  set({ phase: 'focus', endsAt: Date.now() + total, left: total, total, task });
}

export const pause = () => set({ ...timer, endsAt: null, left: timeLeft(timer) });
export const resume = () => set({ ...timer, endsAt: Date.now() + timer.left });

/** Stops early. The minutes until now still count. */
export function stop() {
  if (timer.phase === 'focus') log(timer.total - timeLeft(timer));
  set({ ...idle, task: timer.task });
}

function chime() {
  try {
    const audio = new AudioContext();
    [660, 880].forEach((pitch, i) => {
      const note = audio.createOscillator();
      const volume = audio.createGain();
      const at = audio.currentTime + i * 0.25;
      note.frequency.value = pitch;
      volume.gain.setValueAtTime(0.2, at);
      volume.gain.exponentialRampToValueAtTime(0.001, at + 0.8);
      note.connect(volume).connect(audio.destination);
      note.start(at);
      note.stop(at + 0.8);
    });
  } catch {
    // No sound on this device. The page still shows that the time is up.
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useTimer = () => useSyncExternalStore(subscribe, () => timer);
