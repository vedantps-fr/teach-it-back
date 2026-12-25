import type { EmbedMode } from "../types";

export interface Calibration {
  /* --- Concept coverage (anchors = required keyword groups) --- */
  /** Raw similarity needed to cover a concept when every anchor group is present. */
  covered: number;
  /** Raw similarity that covers a concept on its own when at least half the anchor groups are present. */
  coveredStrong: number;
  /** Raw similarity needed for a partial when every anchor group is present. */
  partial: number;
  /** Raw similarity needed for a partial when at least one anchor group is present. */
  partialStrong: number;
  /** Below this similarity even a full set of anchors is not credited. */
  relevance: number;
  /** Raw similarity thresholds for concepts without anchors (custom notes). */
  rawCovered: number;
  rawPartial: number;
  /* --- Misconception flagging --- */
  /** Similarity to a wrong phrasing needed to flag a misconception. */
  wrongTrigger: number;
  /** The wrong phrasing must beat the correct one by this margin. */
  wrongMargin: number;
}

/**
 * Two calibrations: the real sentence model (all-MiniLM-L6-v2) and the
 * vocabulary-only fallback. The semantic values were tuned against the labelled
 * explanations in src/engine/evalSamples.ts; run `npm run eval` after changes.
 */
export const CALIBRATION: Record<EmbedMode, Calibration> = {
  semantic: {
    covered: 0.45,
    coveredStrong: 0.8,
    partial: 0.36,
    partialStrong: 0.58,
    relevance: 0.3,
    rawCovered: 0.6,
    rawPartial: 0.42,
    wrongTrigger: 0.66,
    wrongMargin: 0.06,
  },
  lexical: {
    covered: 0.26,
    coveredStrong: 0.5,
    partial: 0.16,
    partialStrong: 0.26,
    relevance: 0.1,
    rawCovered: 0.34,
    rawPartial: 0.18,
    wrongTrigger: 0.42,
    wrongMargin: 0.05,
  },
};
