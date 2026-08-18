import type { AppState } from "./types";
import { emptyState, loadState, saveState } from "./store";

const serverSnapshot = emptyState();
let snapshot: AppState = serverSnapshot;
const listeners = new Set<() => void>();

if (typeof window !== "undefined") {
  snapshot = loadState();
}

export function subscribeState(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getStateSnapshot() {
  return snapshot;
}

export function getServerStateSnapshot() {
  return serverSnapshot;
}

export function replaceState(next: AppState) {
  snapshot = next;
  if (typeof window !== "undefined") saveState(next);
  listeners.forEach((l) => l());
}

export function updateState(fn: (s: AppState) => AppState) {
  replaceState(fn(snapshot));
}
