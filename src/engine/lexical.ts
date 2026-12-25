import type { Embedder } from "../types";
import { contentWords, stem } from "./text";

/**
 * Fallback "embedding": hashed bag of stemmed content words and word bigrams.
 * It only catches shared vocabulary, not paraphrase, but it keeps the app
 * working when the on-device model cannot be downloaded (e.g. offline first visit).
 */
export const LEXICAL_DIM = 512;

function hash(token: string): number {
  let h = 2166136261;
  for (let i = 0; i < token.length; i++) {
    h ^= token.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function lexicalVector(text: string): Float32Array {
  const vec = new Float32Array(LEXICAL_DIM);
  const tokens = contentWords(text).map(stem);
  const counts = new Map<string, number>();
  for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
  for (const [token, count] of counts) {
    vec[hash(token) % LEXICAL_DIM] += 1 + Math.log(count);
  }
  for (let i = 0; i + 1 < tokens.length; i++) {
    vec[hash(`${tokens[i]}_${tokens[i + 1]}`) % LEXICAL_DIM] += 0.6;
  }
  let norm = 0;
  for (let i = 0; i < vec.length; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm);
  if (norm > 0) for (let i = 0; i < vec.length; i++) vec[i] /= norm;
  return vec;
}

export function cosine(a: Float32Array, b: Float32Array): number {
  const n = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < n; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / Math.sqrt(na * nb);
}

export function lexicalEmbedder(): Embedder {
  return {
    mode: "lexical",
    async embed(texts: string[]) {
      return texts.map(lexicalVector);
    },
  };
}
