// Single app store, persisted in localStorage and synced across tabs (D-3).
import { useEffect, useState, useSyncExternalStore } from "react";
import { buildSeed } from "../domain/seed";
import type { AppState } from "../domain/types";

// v2: plans and e-mail (v0.2.0). Older saved demos are ignored and the seed is loaded instead.
const STORAGE_KEY = "compliance-shield:v2";

function load(): AppState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as AppState) : null;
    return parsed?.version === 2 ? parsed : null;
  } catch {
    return null;
  }
}

function save(next: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or unavailable: the demo keeps working in memory.
  }
}

let state: AppState = load() ?? buildSeed(Date.now());
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

window.addEventListener("storage", (e) => {
  if (e.key !== STORAGE_KEY) return;
  state = load() ?? buildSeed(Date.now());
  emit();
});

export function getState(): AppState {
  return state;
}

export function update(fn: (s: AppState) => AppState): void {
  state = fn(state);
  save(state);
  emit();
}

export function resetDemo(): void {
  update(() => buildSeed(Date.now()));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState);
}

/** Current time, re-rendered every `intervalMs`, so running checks animate. */
export function useNow(intervalMs = 250): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}
