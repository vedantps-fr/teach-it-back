import { describe, expect, it } from "vitest";
import type { Embedder, Topic } from "../types";
import { bandFor, evaluateExplanation, isLongEnough, MIN_WORDS } from "./evaluate";
import { LEAF_REFS, LEAF_TOPIC, lookupEmbedder } from "./testUtils";

/** Unit vector with exact cosines to the reference axes [1,0,0,0], [0,1,0,0], ... */
function ray(a: number, b = 0, c = 0, d = 0): number[] {
  const left = Math.max(0, 1 - a * a - b * b - c * c - d * d);
  return [a, b, c, d, Math.sqrt(left)];
}

const REFS: Record<string, number[]> = {
  IDEAL_SUN: [1, 0, 0, 0, 0],
  ALT_SUN: [1, 0, 0, 0, 0],
  IDEAL_WATER: [0, 1, 0, 0, 0],
  WRONG_MYTH: [0, 0, 1, 0, 0],
  WRONG_MYTH_2: [0, 0, 1, 0, 0],
  RIGHT_MYTH: [0, 0, 0, 1, 0],
};

function table(samples: Record<string, number[]>): Record<string, number[]> {
  return { ...REFS, ...samples };
}

describe("evaluateExplanation: overall marks", () => {
  it("covers every concept and stays accurate for a strong explanation", async () => {
    const segs = [
      "Plants use sunlight energy.",
      "They take water through roots in soil.",
      "Plants use sunlight energy. They take water through roots in soil.",
    ];
    const embedder = lookupEmbedder(
      table({ [segs[0]]: ray(0.9, 0.1), [segs[1]]: ray(0.1, 0.9), [segs[2]]: ray(0.5, 0.5) }),
    );
    const ev = await evaluateExplanation(LEAF_TOPIC, segs[2], embedder);

    expect(ev.concepts.map((c) => c.status)).toEqual(["covered", "covered"]);
    expect(ev.concepts[0].evidence).toBe("Plants use sunlight energy.");
    expect(ev.concepts[0].keywordHits).toEqual(["sunlight"]);
    expect(ev.misconceptions).toEqual([]);
    expect(ev.coverage).toBe(100);
    expect(ev.accuracy).toBe(100);
    // 20 words keeps clarity at its short-answer cap of 45: 0.55*100 + 0.25*100 + 0.2*45.
    expect(ev.composite).toBe(89);
    expect(ev.band).toBe("Teach it to the class");
    expect(ev.mode).toBe("semantic");
    expect(ev.custom).toBe(false);
    expect(ev.nextSteps.join(" ")).not.toContain("Missing idea");
  });

  it("gives a partial concept half credit and lands in the middle bands", async () => {
    const segs = ["Plants use sunlight for energy.", "Water is wet here.", "Plants use sunlight for energy. Water is wet here."];
    const embedder = lookupEmbedder(
      table({ [segs[0]]: ray(0.95, 0.05), [segs[1]]: ray(0.05, 0.6), [segs[2]]: ray(0.3, 0.3) }),
    );
    const ev = await evaluateExplanation(LEAF_TOPIC, segs[2], embedder);

    expect(ev.concepts[0].status).toBe("covered");
    // "water" is present but neither "roots" nor "soil": half the anchors, decent similarity.
    expect(ev.concepts[1].status).toBe("partial");
    expect(ev.concepts[1].keywordHits).toEqual(["water"]);
    expect(ev.coverage).toBe(75);
    expect(ev.composite).toBeGreaterThanOrEqual(68);
    expect(ev.composite).toBeLessThan(85);
    expect(ev.band).toBe("Solid — one more pass");
    expect(ev.nextSteps.some((s) => s.startsWith("Half there — Water"))).toBe(true);
  });

  it("returns a zero evaluation without calling the embedder for blank input", async () => {
    let calls = 0;
    const inner = lookupEmbedder(table({}));
    const counted: Embedder = {
      mode: "semantic",
      embed: async (texts) => {
        calls++;
        return inner.embed(texts);
      },
    };
    const ev = await evaluateExplanation(LEAF_TOPIC, "   ", counted);
    expect(calls).toBe(0);
    expect(ev.composite).toBe(0);
    expect(ev.coverage).toBe(0);
    expect(ev.band).toBe("Gaps found — that's the point");
    expect(ev.concepts.every((c) => c.status === "missing")).toBe(true);
    expect(ev.nextSteps[0]).toContain("Write a few sentences");
  });
});

describe("concept thresholds", () => {
  const ONE = "Plants use sunlight energy.";

  it("needs anchors AND similarity to cover: 0.44 is partial, 0.46 is covered", async () => {
    const embedder = lookupEmbedder(table({ [ONE]: ray(0.44, 0, 0, 0) }));
    const low = await evaluateExplanation(LEAF_TOPIC, ONE, embedder);
    expect(low.concepts[0].status).toBe("partial");
    expect(low.concepts[0].similarity).toBe(0.44);

    const embedder2 = lookupEmbedder(table({ [ONE]: ray(0.46, 0, 0, 0) }));
    const high = await evaluateExplanation(LEAF_TOPIC, ONE, embedder2);
    expect(high.concepts[0].status).toBe("covered");
    expect(high.concepts[0].similarity).toBe(0.46);
    expect(high.concepts[1].status).toBe("missing");
  });

  it("lets a very strong semantic match cover a concept with half the anchors", async () => {
    const text = "The sun shines brightly.";
    const embedder = lookupEmbedder(table({ [text]: ray(0.85, 0, 0, 0) }));
    const ev = await evaluateExplanation(LEAF_TOPIC, text, embedder);
    expect(ev.concepts[0].status).toBe("covered");
  });

  it("does not cover on strong similarity when no anchor group is present", async () => {
    const text = "The moon glows softly.";
    const embedder = lookupEmbedder(table({ [text]: ray(0.9, 0, 0, 0) }));
    const ev = await evaluateExplanation(LEAF_TOPIC, text, embedder);
    expect(ev.concepts[0].status).toBe("missing");
    expect(ev.concepts[0].evidence).toBeNull();
  });

  it("falls back to pure similarity when a concept has no anchors (custom notes)", async () => {
    const custom: Topic = {
      id: "custom",
      subject: "Your notes",
      title: "My notes",
      tagline: "",
      lesson: [],
      custom: true,
      concepts: [
        { id: "kp-1", label: "Key idea 1", hint: "", ideal: "IDEAL_KP", keywords: [] },
      ],
      misconceptions: [],
    };
    const text = "My own short sentence about the key point.";
    const segs = ["My own short sentence about the key point."];
    for (const [sim, status] of [
      [0.7, "covered"],
      [0.5, "partial"],
      [0.3, "missing"],
    ] as const) {
      const embedder = lookupEmbedder({ IDEAL_KP: [1, 0, 0, 0, 0], [segs[0]]: ray(sim, 0, 0, 0) });
      const ev = await evaluateExplanation(custom, text, embedder);
      expect(ev.concepts[0].status).toBe(status);
      expect(ev.custom).toBe(true);
      expect(ev.accuracy).toBeNull();
    }
  });
});

describe("misconception detection", () => {
  it("flags a myth stated in the student's own words", async () => {
    const text = "Plants sleep at night.";
    const embedder = lookupEmbedder(table({ [text]: ray(0, 0, 0.7, 0.1) }));
    const ev = await evaluateExplanation(LEAF_TOPIC, text, embedder);

    expect(ev.misconceptions).toHaveLength(1);
    expect(ev.misconceptions[0].misconception.id).toBe("myth");
    expect(ev.misconceptions[0].evidence).toBe(text);
    expect(ev.misconceptions[0].similarity).toBeCloseTo(0.7, 5);
    expect(ev.accuracy).toBe(65);
    // With nothing covered, accuracy earns no composite credit.
    expect(ev.composite).toBeLessThan(20);
    expect(ev.nextSteps[0]).toBe("Red-pen fix: CORRECT_MYTH");
  });

  it("does not flag when the sentence also closely states the correct idea", async () => {
    const text = "Plants sleep when the sun goes down.";
    const embedder = lookupEmbedder(table({ [text]: ray(0, 0, 0.7, 0.68) }));
    const ev = await evaluateExplanation(LEAF_TOPIC, text, embedder);
    expect(ev.misconceptions).toEqual([]);
    expect(ev.accuracy).toBe(100);
  });

  it("does not flag on similarity alone when the myth's ingredients are absent", async () => {
    const text = "Plants rest at night.";
    const embedder = lookupEmbedder(table({ [text]: ray(0, 0, 0.9, 0) }));
    const ev = await evaluateExplanation(LEAF_TOPIC, text, embedder);
    expect(ev.misconceptions).toEqual([]);
  });

  it("never flags a negated sentence", async () => {
    const text = "Plants do not sleep at night.";
    const embedder = lookupEmbedder(table({ [text]: ray(0, 0, 0.85, 0) }));
    const ev = await evaluateExplanation(LEAF_TOPIC, text, embedder);
    expect(ev.misconceptions).toEqual([]);
  });

  it("flags explicit wrong phrasings even when similarity is low, unless the student rejects them", async () => {
    const flagged = await evaluateExplanation(
      LEAF_TOPIC,
      "Plants sleep at night because they rest.",
      lookupEmbedder(table({})),
    );
    expect(flagged.misconceptions.map((m) => m.misconception.id)).toEqual(["myth"]);

    const rejected = await evaluateExplanation(
      LEAF_TOPIC,
      "It is false that plants do not make sugar.",
      lookupEmbedder(table({})),
    );
    expect(rejected.misconceptions).toEqual([]);
  });

  it("treats negation inside the myth phrase itself as part of the myth", async () => {
    const text = "Plants do not make sugar.";
    const ev = await evaluateExplanation(LEAF_TOPIC, text, lookupEmbedder(table({})));
    expect(ev.misconceptions.map((m) => m.misconception.id)).toEqual(["myth"]);
  });

  it("ignores misconceptions for custom notes topics", async () => {
    const custom: Topic = {
      id: "custom",
      subject: "Your notes",
      title: "My notes",
      tagline: "",
      lesson: [],
      custom: true,
      concepts: [{ id: "kp-1", label: "Key idea 1", hint: "", ideal: "IDEAL_KP", keywords: [] }],
      misconceptions: LEAF_TOPIC.misconceptions,
    };
    const text = "Plants sleep at night.";
    const embedder = lookupEmbedder({ IDEAL_KP: [0, 0, 0, 0, 1], [text]: ray(0, 0, 0.9, 0) });
    const ev = await evaluateExplanation(custom, text, embedder);
    expect(ev.misconceptions).toEqual([]);
    expect(ev.accuracy).toBeNull();
  });
});

describe("helpers", () => {
  it("maps scores to bands at the documented boundaries", () => {
    expect(bandFor(85)).toBe("Teach it to the class");
    expect(bandFor(84)).toBe("Solid — one more pass");
    expect(bandFor(68)).toBe("Solid — one more pass");
    expect(bandFor(67)).toBe("Getting warm");
    expect(bandFor(45)).toBe("Getting warm");
    expect(bandFor(44)).toBe("Gaps found — that's the point");
  });

  it("requires a minimum number of words before marking", () => {
    expect(MIN_WORDS).toBe(12);
    expect(isLongEnough("Too short to mark.")).toBe(false);
    expect(isLongEnough("This explanation has more than twelve words in it, so it can be marked.")).toBe(true);
  });

  it("passes every reference text of the test topic in a stable order", () => {
    expect(LEAF_REFS).toHaveLength(Object.keys(REFS).length);
    expect(Object.keys(REFS)).toEqual(LEAF_REFS);
  });
});
