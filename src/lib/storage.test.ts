import { describe, expect, it } from "vitest";
import type { Evaluation } from "../types";
import {
  addEntry,
  clearHistory,
  emptyData,
  HISTORY_LIMIT,
  loadData,
  makeEntry,
  parseData,
  saveData,
  STORAGE_KEY,
  timeAgo,
  type HistoryEntry,
} from "./storage";

function fakeStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => map.get(k) ?? null,
    key: (i: number) => [...map.keys()][i] ?? null,
    removeItem: (k: string) => void map.delete(k),
    setItem: (k: string, v: string) => void map.set(k, v),
  };
}

const EVALUATION: Evaluation = {
  topicId: "recursion",
  topicTitle: "Recursion",
  subject: "Computer Science",
  custom: false,
  explanation: "A recursive function calls itself with a smaller problem until the base case returns.",
  concepts: [],
  misconceptions: [],
  clarity: {
    score: 81,
    wordCount: 15,
    sentenceCount: 1,
    avgSentenceLength: 15,
    longWordRate: 0,
    hasReasoning: false,
    hasExample: false,
    reasoningExamples: [],
    exampleCues: [],
    longestWords: [],
    tips: [],
  },
  coverage: 60,
  accuracy: 100,
  composite: 72,
  band: "Solid — one more pass",
  nextSteps: [],
  mode: "semantic",
};

describe("makeEntry", () => {
  it("copies the marks from an evaluation", () => {
    const e = makeEntry(EVALUATION, EVALUATION.explanation, 2, 1_700_000_000_000);
    expect(e).toMatchObject({
      at: 1_700_000_000_000,
      topicId: "recursion",
      topicTitle: "Recursion",
      subject: "Computer Science",
      custom: false,
      composite: 72,
      band: "Solid — one more pass",
      coverage: 60,
      accuracy: 100,
      clarity: 81,
      mode: "semantic",
      explanation: EVALUATION.explanation,
      words: 14,
      passes: 2,
    });
    expect(e.id).toBeTruthy();
  });

  it("generates distinct ids for entries created at the same moment", () => {
    const a = makeEntry(EVALUATION, "x", 1, 5);
    const b = makeEntry(EVALUATION, "x", 1, 5);
    expect(a.id).not.toBe(b.id);
  });
});

describe("parseData", () => {
  it("returns empty data for missing or malformed JSON", () => {
    expect(parseData(null)).toEqual(emptyData());
    expect(parseData("")).toEqual(emptyData());
    expect(parseData("{not json")).toEqual(emptyData());
    expect(parseData("null")).toEqual(emptyData());
    expect(parseData("42")).toEqual(emptyData());
    expect(parseData('{"history":"nope"}')).toEqual(emptyData());
  });

  it("drops entries that are not shaped like history entries", () => {
    const good = makeEntry(EVALUATION, "ok", 1, 10);
    const raw = JSON.stringify({
      version: 1,
      history: [good, null, { id: 3 }, { ...good, id: "two", composite: "high" }, "junk"],
      customNotes: { notes: "x".repeat(120), keyPoints: ["one", 2, "three"] },
    });
    const data = parseData(raw);
    expect(data.history).toEqual([good]);
    expect(data.customNotes).toEqual({ notes: "x".repeat(120), keyPoints: ["one", "three"] });
  });

  it("discards custom notes with fewer than two key points or of the wrong type", () => {
    expect(parseData(JSON.stringify({ customNotes: { notes: "hello", keyPoints: ["only one"] } })).customNotes).toBeNull();
    expect(parseData(JSON.stringify({ customNotes: "notes" })).customNotes).toBeNull();
  });

  it("enforces the history limit", () => {
    const many: HistoryEntry[] = Array.from({ length: HISTORY_LIMIT + 10 }, (_, i) =>
      makeEntry(EVALUATION, `text ${i}`, 1, i),
    );
    const data = parseData(JSON.stringify({ version: 1, history: many }));
    expect(data.history).toHaveLength(HISTORY_LIMIT);
  });
});

describe("loadData / saveData", () => {
  it("round-trips through storage", () => {
    const store = fakeStorage();
    const data = addEntry(emptyData(), makeEntry(EVALUATION, "round trip", 1, 123));
    expect(saveData(data, store)).toBe(true);
    expect(store.getItem(STORAGE_KEY)).toBeTruthy();
    expect(loadData(store)).toEqual(data);
  });

  it("returns empty data when storage throws or is unavailable", () => {
    expect(loadData(null)).toEqual(emptyData());
    const broken: Storage = {
      ...fakeStorage(),
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(loadData(broken)).toEqual(emptyData());
    expect(saveData(emptyData(), broken)).toBe(false);
    expect(loadData(fakeStorage({ [STORAGE_KEY]: "{{{" }))).toEqual(emptyData());
  });
});

describe("history helpers", () => {
  it("adds newest first and caps the list", () => {
    let data = emptyData();
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) {
      data = addEntry(data, makeEntry(EVALUATION, `pass ${i}`, 1, i));
    }
    expect(data.history).toHaveLength(HISTORY_LIMIT);
    expect(data.history[0].at).toBe(HISTORY_LIMIT + 4);
    expect(data.history.every((h, i, arr) => i === 0 || arr[i - 1].at > h.at)).toBe(true);
  });

  it("clears history but keeps custom notes", () => {
    const data = {
      version: 1 as const,
      history: [makeEntry(EVALUATION, "x", 1, 1)],
      customNotes: { notes: "n", keyPoints: ["a", "b"] },
    };
    expect(clearHistory(data)).toEqual({ ...data, history: [] });
  });
});

describe("timeAgo", () => {
  const now = 1_700_000_000_000;
  it("formats recent and older times", () => {
    expect(timeAgo(now - 10_000, now)).toBe("Just now");
    expect(timeAgo(now - 5 * 60_000, now)).toBe("5 min ago");
    expect(timeAgo(now - 3 * 3_600_000, now)).toBe("3 hr ago");
    expect(timeAgo(now - 26 * 3_600_000, now)).toBe("Yesterday");
    expect(timeAgo(now - 3 * 86_400_000, now)).toBe("3 days ago");
    expect(timeAgo(now - 30 * 86_400_000, now)).not.toMatch(/ago/);
    expect(timeAgo(now + 5_000, now)).toBe("Just now");
  });
});
