export interface Concept {
  id: string;
  /** Short checklist name shown while the student explains. */
  label: string;
  /** A nudge question, never the answer itself. */
  hint: string;
  /** A model explanation used as the reference meaning. */
  ideal: string;
  /** Optional alternative phrasings of the same idea. */
  alt?: string[];
  /** Words that signal this idea was mentioned. */
  keywords: string[];
  /**
   * Required ingredient groups for full credit. Every group needs at least one
   * keyword to appear in the explanation; within a group the keywords are
   * synonyms. A trailing "*" matches any word starting with that prefix.
   */
  anchors?: string[][];
}

export interface Misconception {
  id: string;
  /** Short name for the wrong idea. */
  label: string;
  /** Ways a student might state the wrong idea. */
  wrong: string[];
  /** Optional case-insensitive regex fragments for unambiguous wrong phrasings. */
  patterns?: string[];
  /**
   * Ingredient groups that must all appear in the student's sentence before the
   * semantic check may flag it (keeps look-alike correct sentences safe).
   */
  anchors?: string[][];
  /** A correct statement of the idea (used to avoid false positives). */
  right: string;
  /** The correction shown in the report. */
  correction: string;
}

export interface Topic {
  id: string;
  subject: string;
  title: string;
  tagline: string;
  /** Study notes shown on the optional "peek" card. */
  lesson: string[];
  concepts: Concept[];
  misconceptions: Misconception[];
  /** True when the topic was built from the student's own notes. */
  custom?: boolean;
  /** The raw notes for custom topics. */
  notes?: string;
}

export type EmbedMode = "semantic" | "lexical";

export interface Embedder {
  mode: EmbedMode;
  embed(texts: string[]): Promise<Float32Array[]>;
}

export type ConceptStatus = "covered" | "partial" | "missing";

export interface ConceptResult {
  concept: Concept;
  status: ConceptStatus;
  /** Combined similarity used for the decision (0..1). */
  similarity: number;
  /** Keywords from the concept that were found in the explanation. */
  keywordHits: string[];
  /** The student's sentence that best matches this concept. */
  evidence: string | null;
}

export interface MisconceptionHit {
  misconception: Misconception;
  evidence: string;
  similarity: number;
}

export interface ClarityResult {
  score: number;
  wordCount: number;
  sentenceCount: number;
  avgSentenceLength: number;
  longWordRate: number;
  hasReasoning: boolean;
  hasExample: boolean;
  reasoningExamples: string[];
  exampleCues: string[];
  longestWords: string[];
  tips: string[];
}

export type Band =
  | "Teach it to the class"
  | "Solid — one more pass"
  | "Getting warm"
  | "Gaps found — that's the point";

export interface Evaluation {
  topicId: string;
  topicTitle: string;
  subject: string;
  custom: boolean;
  explanation: string;
  concepts: ConceptResult[];
  misconceptions: MisconceptionHit[];
  clarity: ClarityResult;
  /** 0..100, concept coverage. */
  coverage: number;
  /** 0..100, or null when not checked (custom notes). */
  accuracy: number | null;
  /** 0..100, overall. */
  composite: number;
  band: Band;
  nextSteps: string[];
  mode: EmbedMode;
}
