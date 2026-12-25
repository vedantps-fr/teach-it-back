import type { ConceptStatus, Evaluation } from "../types";

export interface AttemptDiff {
  scoreDelta: number;
  coverageDelta: number;
  clarityDelta: number;
  /** Concepts that moved from missing/partial to covered. */
  newlyCovered: string[];
  /** Concepts that got a better status without reaching covered. */
  improved: string[];
  /** Concepts that dropped a status (possible when the student rewrites). */
  slipped: string[];
  /** Misconception labels that no longer appear. */
  fixedMisconceptions: string[];
  /** Misconception labels that appear for the first time. */
  newMisconceptions: string[];
  /** True when the score went up. */
  improvedScore: boolean;
}

const RANK: Record<ConceptStatus, number> = { missing: 0, partial: 1, covered: 2 };

/** Compare two consecutive passes so the report can show what changed. */
export function compareAttempts(previous: Evaluation, next: Evaluation): AttemptDiff {
  const prevById = new Map(previous.concepts.map((c) => [c.concept.id, c]));
  const newlyCovered: string[] = [];
  const improved: string[] = [];
  const slipped: string[] = [];

  for (const c of next.concepts) {
    const before = prevById.get(c.concept.id);
    if (!before) continue;
    if (c.status === "covered" && before.status !== "covered") newlyCovered.push(c.concept.label);
    else if (RANK[c.status] > RANK[before.status]) improved.push(c.concept.label);
    else if (RANK[c.status] < RANK[before.status]) slipped.push(c.concept.label);
  }

  const prevMis = new Set(previous.misconceptions.map((m) => m.misconception.id));
  const nextMis = new Set(next.misconceptions.map((m) => m.misconception.id));
  const fixedMisconceptions = previous.misconceptions
    .filter((m) => !nextMis.has(m.misconception.id))
    .map((m) => m.misconception.label);
  const newMisconceptions = next.misconceptions
    .filter((m) => !prevMis.has(m.misconception.id))
    .map((m) => m.misconception.label);

  return {
    scoreDelta: next.composite - previous.composite,
    coverageDelta: next.coverage - previous.coverage,
    clarityDelta: next.clarity.score - previous.clarity.score,
    newlyCovered,
    improved,
    slipped,
    fixedMisconceptions,
    newMisconceptions,
    improvedScore: next.composite > previous.composite,
  };
}
