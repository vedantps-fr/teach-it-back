import type { Embedder, Topic } from "../types";
import { cosine } from "./lexical";
import { contentWords, normalize, splitSentences, stem, words } from "./text";

export interface NotesResult {
  keyPoints: string[];
  error?: string;
}

const MIN_WORDS = 6;
const MAX_WORDS = 48;

export const NOTES_MIN_CHARS = 80;

function eligibleSentences(notes: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of splitSentences(notes)) {
    const s = raw.replace(/\s+/g, " ").trim();
    if (!s) continue;
    const count = words(s).length;
    if (count < MIN_WORDS || count > MAX_WORDS) continue;
    if (/^https?:\/\//i.test(s)) continue;
    const key = normalize(s);
    if (!key || seen.has(key)) continue;
    if (contentWords(s).length < 2) continue;
    seen.add(key);
    out.push(s);
  }
  return out;
}

/**
 * Pick the handful of ideas worth testing from a page of notes.
 * Sentences are scored by how central they are to the notes as a whole, then
 * chosen one at a time with a diversity penalty (maximal marginal relevance)
 * so we don't end up with three versions of the same point.
 */
export async function extractKeyPoints(notes: string, embedder: Embedder): Promise<NotesResult> {
  const trimmed = notes.trim();
  if (trimmed.length < NOTES_MIN_CHARS) {
    return {
      keyPoints: [],
      error: `Add a bit more detail — paste at least a couple of full sentences of notes (${NOTES_MIN_CHARS}+ characters).`,
    };
  }
  const sentences = eligibleSentences(trimmed);
  if (sentences.length < 2) {
    return {
      keyPoints: [],
      error: "I need at least two complete sentences (six words or more each) to build a study sheet.",
    };
  }

  const count = Math.min(5, Math.max(2, Math.round(sentences.length * 0.4)));
  const vectors = await embedder.embed(sentences);

  // Centroid of the notes.
  const dim = vectors[0].length;
  const centroid = new Float64Array(dim);
  for (const v of vectors) for (let d = 0; d < dim; d++) centroid[d] += v[d] / vectors.length;
  let norm = 0;
  for (let d = 0; d < dim; d++) norm += centroid[d] * centroid[d];
  norm = Math.sqrt(norm) || 1;
  const centroidVec = new Float32Array(dim);
  for (let d = 0; d < dim; d++) centroidVec[d] = centroid[d] / norm;

  const centrality = vectors.map((v) => cosine(v, centroidVec));
  const selected: number[] = [];
  while (selected.length < count && selected.length < sentences.length) {
    let best = -1;
    let bestScore = -Infinity;
    for (let i = 0; i < sentences.length; i++) {
      if (selected.includes(i)) continue;
      const maxSim = selected.length
        ? Math.max(...selected.map((j) => cosine(vectors[i], vectors[j])))
        : 0;
      const score = 0.72 * centrality[i] + 0.28 * (1 - maxSim);
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
    if (best < 0) break;
    selected.push(best);
  }

  selected.sort((a, b) => a - b);
  return { keyPoints: selected.map((i) => sentences[i]) };
}

/** The most distinctive words in a sentence, used as loose keyword signals. */
export function topKeywords(text: string, limit = 4): string[] {
  const counts = new Map<string, { word: string; count: number; score: number }>();
  for (const w of contentWords(text)) {
    if (w.length < 4) continue;
    const key = stem(w);
    const prev = counts.get(key);
    const score = Math.min(w.length, 12) / 12;
    if (prev) {
      prev.count += 1;
      prev.score += score;
    } else {
      counts.set(key, { word: w, count: 1, score });
    }
  }
  return [...counts.values()]
    .sort((a, b) => b.count * 2 + b.score - (a.count * 2 + a.score))
    .slice(0, limit)
    .map((c) => c.word);
}

/** Turn extracted key points into a topic the marker can evaluate against. */
export function buildCustomTopic(notes: string, keyPoints: string[]): Topic {
  return {
    id: "custom",
    subject: "Your notes",
    title: "My notes",
    tagline: "Key ideas pulled from your own study notes.",
    lesson: [],
    custom: true,
    notes,
    concepts: keyPoints.map((point, i) => ({
      id: `kp-${i + 1}`,
      label: `Key idea ${i + 1}`,
      hint: `Make sure you explain: “${point}”`,
      ideal: point,
      keywords: topKeywords(point, 4),
    })),
    misconceptions: [],
  };
}
