import { describe, expect, it } from "vitest";
import { analyzeClarity } from "./clarity";

const CLEAR =
  "A plant makes its own food. It uses sunlight as energy, because the light lets it turn air and water into sugar. Think of a leaf like a tiny solar kitchen. The sugar feeds the plant, and the oxygen leaves through the leaf.";

describe("analyzeClarity", () => {
  it("rewards short sentences, causes and a concrete comparison", () => {
    const r = analyzeClarity(CLEAR);
    expect(r.hasReasoning).toBe(true);
    expect(r.hasExample).toBe(true);
    expect(r.reasoningExamples).toContain("because");
    expect(r.exampleCues.some((c) => c.startsWith("think of") || c.startsWith("like"))).toBe(true);
    expect(r.tips).toEqual(expect.arrayContaining([expect.stringContaining("Nothing to fix")]));
    expect(r.score).toBeGreaterThanOrEqual(85);
    expect(r.avgSentenceLength).toBeLessThan(20);
    expect(r.longWordRate).toBe(0);
  });

  it("flags long sentences, heavy words, missing causes and missing examples", () => {
    const r = analyzeClarity(
      "The photosynthetically mediated biochemical transformation inherently necessitates the photovoltaic absorption of electromagnetic radiation by chlorophyll pigments localised within the thylakoid membranes of the chloroplast organelles in addition to the concomitant assimilation of atmospheric carbon dioxide and pedospheric hydration resources which collectively culminate in the biosynthesis of carbohydrate macromolecules and the generation of diatomic oxygen as a consequential byproduct.",
    );
    expect(r.hasReasoning).toBe(false);
    expect(r.hasExample).toBe(false);
    expect(r.avgSentenceLength).toBeGreaterThan(22);
    expect(r.longWordRate).toBeGreaterThan(0.08);
    expect(r.longestWords.length).toBeGreaterThan(0);
    const text = r.tips.join(" ");
    expect(text).toContain("Break long ones up");
    expect(text).toContain("Heavy words like");
    expect(text).toContain("Add the word “because”");
    expect(text).toContain("like…");
    expect(r.score).toBeLessThan(40);
  });

  it("caps the score and adds a tip for very short answers", () => {
    const r = analyzeClarity("Sunlight is used because plants like it.");
    expect(r.wordCount).toBe(7);
    expect(r.score).toBeLessThanOrEqual(45);
    expect(r.tips.join(" ")).toContain("only 7 words");
  });

  it("handles empty input without dividing by zero", () => {
    const r = analyzeClarity("");
    expect(r.score).toBe(0);
    expect(r.wordCount).toBe(0);
    expect(r.avgSentenceLength).toBe(0);
    expect(r.tips[0]).toContain("Write a few sentences first");
  });

  it("counts multiple sentences and rounds averages", () => {
    const r = analyzeClarity("One two three four five. One two three four five. One two three four five six.");
    expect(r.sentenceCount).toBe(3);
    expect(r.avgSentenceLength).toBeCloseTo(5.3, 1);
  });
});
