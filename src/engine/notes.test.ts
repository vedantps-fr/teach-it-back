import { describe, expect, it } from "vitest";
import type { Embedder } from "../types";
import { lexicalEmbedder } from "./lexical";
import { buildCustomTopic, extractKeyPoints, NOTES_MIN_CHARS, topKeywords } from "./notes";

const NOTES = `Photosynthesis happens in the chloroplasts of plant cells, mostly in the leaves. The green pigment chlorophyll absorbs light energy from the sun. Plants take in carbon dioxide from the air through their leaves. Water is absorbed by the roots and carried up to the leaves. The light energy splits water molecules and releases oxygen into the air. Carbon dioxide and the leftover hydrogen are used to build glucose, a sugar that stores energy. Glucose feeds the plant and becomes food for animals and people.`;

function spyEmbedder(): Embedder & { calls: number } {
  const inner = lexicalEmbedder();
  return {
    mode: "lexical",
    calls: 0,
    async embed(texts: string[]) {
      this.calls++;
      return inner.embed(texts);
    },
  };
}

describe("extractKeyPoints", () => {
  it("rejects notes that are too short", async () => {
    const r = await extractKeyPoints("Too short.", lexicalEmbedder());
    expect(r.keyPoints).toEqual([]);
    expect(r.error).toContain(`${NOTES_MIN_CHARS}+`);
    expect(r.error).toContain("paste");
  });

  it("rejects notes with fewer than two usable sentences", async () => {
    const r = await extractKeyPoints(
      "Photosynthesis is the process that plants use to turn light energy into chemical energy stored in glucose.",
      lexicalEmbedder(),
    );
    expect(r.keyPoints).toEqual([]);
    expect(r.error).toContain("at least two complete sentences");
  });

  it("extracts diverse key sentences in their original order", async () => {
    const r = await extractKeyPoints(NOTES, lexicalEmbedder());
    expect(r.error).toBeUndefined();
    // 7 sentences → round(7 * 0.4) = 3 key points.
    expect(r.keyPoints).toHaveLength(3);
    const sentences = NOTES.split(/(?<=\.)\s+/);
    const indices = r.keyPoints.map((k) => sentences.indexOf(k));
    expect(indices.every((i) => i >= 0)).toBe(true);
    expect([...indices].sort((a, b) => a - b)).toEqual(indices);
  });

  it("never picks a duplicate sentence twice", async () => {
    const repeated = `${NOTES} ${NOTES}`;
    const r = await extractKeyPoints(repeated, lexicalEmbedder());
    expect(new Set(r.keyPoints).size).toBe(r.keyPoints.length);
  });

  it("caps the number of key points at five and embeds once", async () => {
    const many = Array.from({ length: 20 }, (_, i) => `Key idea number ${i + 1} explains one separate fact about the cell membrane and how transport works across it.`).join(" ");
    const embedder = spyEmbedder();
    const r = await extractKeyPoints(many, embedder);
    expect(r.keyPoints.length).toBeLessThanOrEqual(5);
    expect(r.keyPoints.length).toBeGreaterThanOrEqual(2);
    expect(embedder.calls).toBe(1);
  });

  it("skips URLs and very short sentences", async () => {
    const notes = `See https://example.com/very/long/url/that/should/never/become/a/keypoint/ever/ever/ever for more. Cells have a nucleus that holds DNA. Too short. The nucleus controls which proteins the cell makes.`;
    const r = await extractKeyPoints(notes, lexicalEmbedder());
    expect(r.error).toBeUndefined();
    expect(r.keyPoints.some((k) => k.startsWith("https://"))).toBe(false);
    expect(r.keyPoints.some((k) => k === "Too short.")).toBe(false);
  });
});

describe("buildCustomTopic", () => {
  it("turns key points into concepts with keyword hints", () => {
    const points = ["Chlorophyll absorbs light energy in the leaf.", "Water is split and oxygen is released."];
    const topic = buildCustomTopic(NOTES, points);
    expect(topic.custom).toBe(true);
    expect(topic.id).toBe("custom");
    expect(topic.notes).toBe(NOTES);
    expect(topic.misconceptions).toEqual([]);
    expect(topic.lesson).toEqual([]);
    expect(topic.concepts).toHaveLength(2);
    expect(topic.concepts[0]).toMatchObject({
      id: "kp-1",
      label: "Key idea 1",
      ideal: points[0],
      hint: `Make sure you explain: “${points[0]}”`,
    });
    expect(topic.concepts[0].keywords.length).toBeGreaterThan(0);
    expect(topic.concepts[0].keywords.length).toBeLessThanOrEqual(4);
    // No anchors: custom notes are marked on semantic similarity alone.
    expect(topic.concepts.every((c) => c.anchors === undefined)).toBe(true);
  });

  it("is deterministic", () => {
    const a = buildCustomTopic(NOTES, ["Chlorophyll absorbs light energy from the sun."]);
    const b = buildCustomTopic(NOTES, ["Chlorophyll absorbs light energy from the sun."]);
    expect(a).toEqual(b);
  });
});

describe("topKeywords", () => {
  it("drops short words and stopwords, and limits the count", () => {
    const out = topKeywords("The light energy splits water molecules and releases oxygen into the air.", 3);
    expect(out.length).toBeLessThanOrEqual(3);
    expect(out.every((w) => w.length >= 4)).toBe(true);
    expect(out).not.toContain("into");
    expect(out).not.toContain("the");
  });

  it("returns an empty list for empty text", () => {
    expect(topKeywords("")).toEqual([]);
  });
});
