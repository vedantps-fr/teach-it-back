import { describe, expect, it } from "vitest";
import type { ConceptStatus, Evaluation, MisconceptionHit } from "../types";
import { compareAttempts } from "./compare";

function ev(
  statuses: Record<string, ConceptStatus>,
  composite = 60,
  coverage = 50,
  clarity = 70,
  misconceptions: Array<{ id: string; label: string }> = [],
): Evaluation {
  const concepts = Object.entries(statuses).map(([id, status]) => ({
    concept: { id, label: `Concept ${id}`, hint: "", ideal: "", keywords: [] },
    status,
    similarity: 0.5,
    keywordHits: [],
    evidence: null,
  }));
  const mis: MisconceptionHit[] = misconceptions.map((m) => ({
    misconception: { ...m, wrong: [], right: "", correction: "" },
    evidence: "",
    similarity: 0.7,
  }));
  return {
    topicId: "t",
    topicTitle: "Topic",
    subject: "Subject",
    custom: false,
    explanation: "",
    concepts,
    misconceptions: mis,
    clarity: {
      score: clarity,
      wordCount: 0,
      sentenceCount: 0,
      avgSentenceLength: 0,
      longWordRate: 0,
      hasReasoning: false,
      hasExample: false,
      reasoningExamples: [],
      exampleCues: [],
      longestWords: [],
      tips: [],
    },
    coverage,
    accuracy: null,
    composite,
    band: "Getting warm",
    nextSteps: [],
    mode: "semantic",
  };
}

describe("compareAttempts", () => {
  it("reports newly covered, improved and slipped concepts", () => {
    const prev = ev({ a: "missing", b: "partial", c: "covered", d: "covered" }, 50, 50, 60);
    const next = ev({ a: "covered", b: "covered", c: "partial", d: "covered" }, 68, 75, 65);
    const diff = compareAttempts(prev, next);
    expect(diff.newlyCovered).toEqual(["Concept a", "Concept b"]);
    expect(diff.slipped).toEqual(["Concept c"]);
    expect(diff.improved).toEqual([]);
    expect(diff.scoreDelta).toBe(18);
    expect(diff.coverageDelta).toBe(25);
    expect(diff.clarityDelta).toBe(5);
    expect(diff.improvedScore).toBe(true);
  });

  it("separates partial improvements from newly covered concepts", () => {
    const prev = ev({ a: "missing", b: "partial" }, 40, 25, 50);
    const next = ev({ a: "partial", b: "covered" }, 60, 75, 55);
    const diff = compareAttempts(prev, next);
    expect(diff.newlyCovered).toEqual(["Concept b"]);
    expect(diff.improved).toEqual(["Concept a"]);
    expect(diff.slipped).toEqual([]);
  });

  it("tracks fixed and new misconceptions by id", () => {
    const prev = ev({ a: "covered" }, 50, 100, 60, [
      { id: "m1", label: "Myth one" },
      { id: "m2", label: "Myth two" },
    ]);
    const next = ev({ a: "covered" }, 70, 100, 60, [
      { id: "m2", label: "Myth two" },
      { id: "m3", label: "Myth three" },
    ]);
    const diff = compareAttempts(prev, next);
    expect(diff.fixedMisconceptions).toEqual(["Myth one"]);
    expect(diff.newMisconceptions).toEqual(["Myth three"]);
  });

  it("handles a lower score without claiming improvement", () => {
    const prev = ev({ a: "covered" }, 80, 100, 70);
    const next = ev({ a: "missing" }, 20, 0, 70);
    const diff = compareAttempts(prev, next);
    expect(diff.improvedScore).toBe(false);
    expect(diff.scoreDelta).toBe(-60);
    expect(diff.slipped).toEqual(["Concept a"]);
  });

  it("ignores concepts that exist in only one evaluation", () => {
    const prev = ev({ a: "missing" }, 30, 0, 50);
    const next = ev({ b: "covered" }, 70, 100, 50);
    const diff = compareAttempts(prev, next);
    expect(diff.newlyCovered).toEqual([]);
    expect(diff.slipped).toEqual([]);
    expect(diff.scoreDelta).toBe(40);
  });

  it("returns empty deltas for identical attempts", () => {
    const same = compareAttempts(ev({ a: "covered" }), ev({ a: "covered" }));
    expect(same).toMatchObject({
      scoreDelta: 0,
      newlyCovered: [],
      improved: [],
      slipped: [],
      fixedMisconceptions: [],
      newMisconceptions: [],
      improvedScore: false,
    });
  });
});
