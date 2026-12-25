import type { Embedder, Topic } from "../types";

/**
 * Deterministic embedder for unit tests: exact-text lookup into fixed vectors.
 * Unknown texts get a vector that is almost orthogonal to everything else.
 */
export function lookupEmbedder(
  table: Record<string, number[]>,
  fallback: number[] = [0, 0, 0, 0, 1],
): Embedder {
  const dim = Math.max(fallback.length, ...Object.values(table).map((v) => v.length));
  const pad = (v: number[]) => {
    const out = new Float32Array(dim);
    v.forEach((x, i) => (out[i] = x));
    return out;
  };
  return {
    mode: "semantic",
    async embed(texts: string[]) {
      return texts.map((t) => pad(table[t] ?? fallback));
    },
  };
}

/** Cosine helper for tests: build a vector at a given angle from [1, 0, 0, 0]. */
export function atCosine(sim: number): number[] {
  const s = Math.max(-1, Math.min(1, sim));
  return [s, Math.sqrt(Math.max(0, 1 - s * s)), 0, 0];
}

export const LEAF_TOPIC: Topic = {
  id: "test-topic",
  subject: "Testing",
  title: "Test Topic",
  tagline: "A tiny topic for unit tests.",
  lesson: ["A lesson bullet."],
  concepts: [
    {
      id: "sun",
      label: "Sunlight",
      hint: "Where does the energy come from?",
      ideal: "IDEAL_SUN",
      alt: ["ALT_SUN"],
      keywords: ["sunlight", "sun"],
      anchors: [["sunlight", "sun"], ["energy"]],
    },
    {
      id: "water",
      label: "Water",
      hint: "What is taken in?",
      ideal: "IDEAL_WATER",
      keywords: ["water", "rain"],
      anchors: [["water", "rain"], ["roots", "soil"]],
    },
  ],
  misconceptions: [
    {
      id: "myth",
      label: "A sample myth",
      wrong: ["WRONG_MYTH", "WRONG_MYTH_2"],
      anchors: [["plants"], ["sleep"]],
      patterns: ["plants sleep at night", "plants do not make (food|sugar)"],
      right: "RIGHT_MYTH",
      correction: "CORRECT_MYTH",
    },
  ],
};

/** Reference texts of LEAF_TOPIC, in the order the embedder receives them. */
export const LEAF_REFS = ["IDEAL_SUN", "ALT_SUN", "IDEAL_WATER", "WRONG_MYTH", "WRONG_MYTH_2", "RIGHT_MYTH"];
