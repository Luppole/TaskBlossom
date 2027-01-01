import { useSyncExternalStore } from 'react';
import { emptyData, readData, type Data } from './model';

const KEY = 'taskblossom';

interface State {
  data: Data;
  /** What to go back to, and the text that offers it. */
  undo: { data: Data; text: string } | null;
  /** True when the browser refused to save. */
  failed: boolean;
}

const listeners = new Set<() => void>();
let state: State = { data: load(), undo: null, failed: false };

function load(): Data {
  const fresh = () => emptyData(navigator.language.startsWith('he') ? 'he' : 'en');
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return fresh();
    const data = readData(text);
    // Keep what can't be read, so a mistake here never erases someone's tasks.
    if (!data) localStorage.setItem(`${KEY}-unreadable`, text);
    return data ?? fresh();
  } catch {
    return fresh();
  }
}

function set(next: State) {
  state = next;
  listeners.forEach((listener) => listener());
}

/** Changes the data and saves it. With a text, the change can be undone. */
export function change(update: (data: Data) => Data, undoText?: string) {
  const before = state.data;
  const data = update(before);
  let failed = false;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    failed = true;
  }
  set({ data, undo: undoText ? { data: before, text: undoText } : null, failed });
}

export function undo() {
  const back = state.undo;
  if (back) change(() => back.data);
}

export const dismissUndo = () => set({ ...state, undo: null });

window.addEventListener('storage', (event) => {
  if (event.key !== KEY || !event.newValue) return;
  const data = readData(event.newValue);
  if (data) set({ data, undo: null, failed: false });
});

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useStore = () => useSyncExternalStore(subscribe, () => state);
export const useData = () => useStore().data;
