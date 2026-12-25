import type { Evaluation } from "../types";
import { words } from "../engine/text";

export interface HistoryEntry {
  id: string;
  /** Epoch milliseconds. */
  at: number;
  topicId: string;
  topicTitle: string;
  subject: string;
  custom: boolean;
  composite: number;
  band: string;
  coverage: number;
  accuracy: number | null;
  clarity: number;
  mode: Evaluation["mode"];
  explanation: string;
  words: number;
  /** Which pass in the session this mark came from. */
  passes: number;
}

export interface SavedCustomNotes {
  notes: string;
  keyPoints: string[];
}

export interface AppData {
  version: 1;
  history: HistoryEntry[];
  customNotes: SavedCustomNotes | null;
}

export const STORAGE_KEY = "teach-it-back:v1";
export const HISTORY_LIMIT = 40;

export function emptyData(): AppData {
  return { version: 1, history: [], customNotes: null };
}

export function makeEntry(
  evaluation: Evaluation,
  explanation: string,
  passes: number,
  at: number = Date.now(),
): HistoryEntry {
  return {
    id: `${at.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    at,
    topicId: evaluation.topicId,
    topicTitle: evaluation.topicTitle,
    subject: evaluation.subject,
    custom: evaluation.custom,
    composite: evaluation.composite,
    band: evaluation.band,
    coverage: evaluation.coverage,
    accuracy: evaluation.accuracy,
    clarity: evaluation.clarity.score,
    mode: evaluation.mode,
    explanation,
    words: words(explanation).length,
    passes,
  };
}

function isEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.at === "number" &&
    typeof v.topicId === "string" &&
    typeof v.topicTitle === "string" &&
    typeof v.subject === "string" &&
    typeof v.composite === "number" &&
    typeof v.coverage === "number" &&
    typeof v.explanation === "string"
  );
}

/** Parse stored JSON defensively: anything malformed is dropped, never thrown. */
export function parseData(raw: string | null): AppData {
  if (!raw) return emptyData();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyData();
  }
  if (!parsed || typeof parsed !== "object") return emptyData();
  const obj = parsed as Record<string, unknown>;
  const history = Array.isArray(obj.history) ? obj.history.filter(isEntry).slice(0, HISTORY_LIMIT) : [];
  let customNotes: SavedCustomNotes | null = null;
  if (obj.customNotes && typeof obj.customNotes === "object") {
    const cn = obj.customNotes as Record<string, unknown>;
    if (typeof cn.notes === "string" && Array.isArray(cn.keyPoints)) {
      const keyPoints = cn.keyPoints.filter((k): k is string => typeof k === "string");
      if (keyPoints.length >= 2) customNotes = { notes: cn.notes, keyPoints };
    }
  }
  return { version: 1, history, customNotes };
}

function storageOrNull(storage?: Storage | null): Storage | null {
  if (storage !== undefined) return storage;
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadData(storage?: Storage | null): AppData {
  const store = storageOrNull(storage);
  if (!store) return emptyData();
  try {
    return parseData(store.getItem(STORAGE_KEY));
  } catch {
    return emptyData();
  }
}

export function saveData(data: AppData, storage?: Storage | null): boolean {
  const store = storageOrNull(storage);
  if (!store) return false;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/** Add an entry at the front and keep the newest HISTORY_LIMIT entries. */
export function addEntry(data: AppData, entry: HistoryEntry): AppData {
  return { ...data, history: [entry, ...data.history].slice(0, HISTORY_LIMIT) };
}

export function clearHistory(data: AppData): AppData {
  return { ...data, history: [] };
}

/** "Just now", "12 min ago", "Yesterday", or a short date. */
export function timeAgo(at: number, now: number = Date.now()): string {
  const diff = Math.max(0, now - at);
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "Just now";
  if (min < 60) return `${min} min ago`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(at).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
