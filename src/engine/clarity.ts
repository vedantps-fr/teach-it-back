import type { ClarityResult } from "../types";
import { splitSentences, syllables, words } from "./text";

const REASONING_RE =
  /\b(because|since|therefore|which means|that means|that's why|this means|leads? to|results? in|causes?|due to|as a result|so that|in order to|whenever|if .{2,40} then)\b/gi;

const EXAMPLE_RE =
  /\b(like a|like an|like the|like when|just like|imagine|think of|similar to|for example|for instance|e\.g\.|suppose|picture|as if|such as)\b/gi;

function uniqueMatches(text: string, re: RegExp): string[] {
  const found = text.match(re) ?? [];
  return [...new Set(found.map((m) => m.toLowerCase()))];
}

function linear(value: number, good: number, bad: number): number {
  if (value <= good) return 100;
  if (value >= bad) return 0;
  return ((bad - value) / (bad - good)) * 100;
}

/**
 * "Could a curious 12-year-old follow this?"
 * Looks at sentence length, heavy words, and whether the writer explains causes
 * and gives something concrete to picture. Deliberately simple and explainable.
 */
export function analyzeClarity(text: string): ClarityResult {
  const sentences = splitSentences(text);
  const allWords = words(text);
  const wordCount = allWords.length;
  const sentenceCount = sentences.length || (wordCount > 0 ? 1 : 0);
  const avgSentenceLength = sentenceCount ? wordCount / sentenceCount : 0;

  const longWords = allWords.filter((w) => syllables(w) >= 4 && w.length >= 8);
  const longWordRate = wordCount ? longWords.length / wordCount : 0;

  const reasoning = uniqueMatches(text, REASONING_RE);
  const examples = uniqueMatches(text, EXAMPLE_RE);
  const hasReasoning = reasoning.length > 0;
  const hasExample = examples.length > 0;

  const sentenceScore = linear(avgSentenceLength, 16, 38);
  const wordScore = linear(longWordRate, 0.035, 0.14);
  const reasoningDensity = sentenceCount ? reasoning.length / Math.max(1, sentenceCount / 3) : 0;
  const reasoningScore = Math.min(1, reasoningDensity) * 100;
  const exampleScore = hasExample ? 100 : 45;

  let score = Math.round(
    0.4 * sentenceScore + 0.25 * wordScore + 0.2 * reasoningScore + 0.15 * exampleScore,
  );
  if (wordCount === 0) score = 0;
  else if (wordCount < 25) score = Math.min(score, 45);

  const longestWords = [...new Set(longWords)]
    .sort((a, b) => syllables(b) - syllables(a) || b.length - a.length)
    .slice(0, 3);

  const tips: string[] = [];
  if (wordCount === 0) {
    tips.push("Write a few sentences first, then check your explanation.");
  } else {
    if (avgSentenceLength > 22) {
      tips.push(
        `Your sentences average ${Math.round(avgSentenceLength)} words. Break long ones up — one idea per sentence is easier to follow.`,
      );
    }
    if (longWordRate > 0.08 && longestWords.length > 0) {
      const shown = longestWords.map((w) => `“${w}”`).join(", ");
      tips.push(
        `Heavy words like ${shown} do a lot of hiding. Say the idea in everyday words first, then name the technical term.`,
      );
    }
    if (!hasReasoning) {
      tips.push("Add the word “because”. Right now you're mostly saying what happens — explain why it happens.");
    }
    if (!hasExample) {
      tips.push("Try a “like…” or “imagine…” comparison to give the listener something concrete to picture.");
    }
    if (wordCount < 25) {
      tips.push(`That's only ${wordCount} words. A full explanation needs at least a few complete sentences.`);
    }
    if (tips.length === 0) {
      tips.push("Nothing to fix here: short sentences, clear causes, and something concrete to picture.");
    }
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    wordCount,
    sentenceCount,
    avgSentenceLength: Math.round(avgSentenceLength * 10) / 10,
    longWordRate: Math.round(longWordRate * 1000) / 1000,
    hasReasoning,
    hasExample,
    reasoningExamples: reasoning.slice(0, 4),
    exampleCues: examples.slice(0, 4),
    longestWords,
    tips,
  };
}
