import { describe, it, expect, beforeAll } from "vitest";
import { env, pipeline } from "@huggingface/transformers";
import type { Embedder } from "../types";
import { TOPICS } from "../data/topics";
import { evaluateExplanation } from "./evaluate";
import { EVAL_SAMPLES, OFFTOPIC_SAMPLE } from "./evalSamples";

/**
 * Runs the real all-MiniLM-L6-v2 model in Node against the hand-labelled
 * explanations. Skipped during normal `npm test` (it downloads/loads the model);
 * run with `npm run eval`.
 */
const REAL = process.env.EVAL_REAL === "1";

describe.skipIf(!REAL)("real-model evaluation", () => {
  let embedder: Embedder;

  beforeAll(async () => {
    env.allowLocalModels = false;
    const extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "q8" });
    embedder = {
      mode: "semantic",
      async embed(texts: string[]) {
        const out = await extractor(texts, { pooling: "mean", normalize: true });
        const rows = out.tolist() as number[][];
        return rows.map((row) => Float32Array.from(row));
      },
    };
  }, 300_000);

  it("marks the labelled sample explanations correctly", async () => {
    const failures: string[] = [];
    const rows: Array<Record<string, string | number>> = [];
    let lowSimilarity = 0;

    for (const sample of EVAL_SAMPLES) {
      const topic = TOPICS.find((t) => t.id === sample.topicId)!;
      const ev = await evaluateExplanation(topic, sample.text, embedder);
      const statuses = Object.fromEntries(ev.concepts.map((c) => [c.concept.id, c.status]));
      const sims = Object.fromEntries(ev.concepts.map((c) => [c.concept.id, c.similarity.toFixed(2)]));
      const mis = ev.misconceptions.map((m) => m.misconception.id);

      rows.push({
        sample: `${topic.id}/${sample.kind}`,
        score: ev.composite,
        coverage: ev.coverage,
        accuracy: ev.accuracy ?? "-",
        clarity: ev.clarity.score,
        concepts: ev.concepts.map((c) => `${c.concept.id}:${c.status[0]}:${c.similarity.toFixed(2)}`).join(" "),
        misconceptions: mis.join(",") || "-",
      });

      const where = `${topic.id}/${sample.kind}`;
      if (sample.kind === "strong") {
        for (const c of ev.concepts) {
          if (c.status !== "covered") failures.push(`${where}: strong answer missed ${c.concept.id} (${c.similarity})`);
          if (c.similarity < 0.5) lowSimilarity++;
        }
        if (mis.length) failures.push(`${where}: false-positive misconception ${mis.join(",")}`);
        if (ev.composite < 85) failures.push(`${where}: composite ${ev.composite} < 85`);
      }

      if (sample.kind === "partial") {
        for (const id of sample.expectCovered ?? []) {
          if (statuses[id] !== "covered") failures.push(`${where}: expected ${id} covered, got ${statuses[id]} (${sims[id]})`);
        }
        for (const id of sample.expectMissing ?? []) {
          if (statuses[id] !== "missing") failures.push(`${where}: expected ${id} missing, got ${statuses[id]} (${sims[id]})`);
        }
        if (mis.length) failures.push(`${where}: false-positive misconception ${mis.join(",")}`);
        if (ev.composite >= 85) failures.push(`${where}: partial answer scored too high (${ev.composite})`);
      }

      if (sample.kind === "misconception") {
        for (const id of sample.expectMisconceptions ?? []) {
          if (!mis.includes(id)) failures.push(`${where}: missed misconception ${id} (${ev.misconceptions.map((m) => m.similarity).join(",")})`);
        }
        if (ev.accuracy === null || ev.accuracy >= 100) failures.push(`${where}: accuracy not penalised`);
      }
    }

    // Off-topic text against every topic: nothing covered, nothing flagged.
    for (const topic of TOPICS) {
      const ev = await evaluateExplanation(topic, OFFTOPIC_SAMPLE, embedder);
      const covered = ev.concepts.filter((c) => c.status !== "missing");
      rows.push({
        sample: `${topic.id}/offtopic`,
        score: ev.composite,
        coverage: ev.coverage,
        accuracy: ev.accuracy ?? "-",
        clarity: ev.clarity.score,
        concepts: ev.concepts.map((c) => `${c.concept.id}:${c.similarity.toFixed(2)}`).join(" "),
        misconceptions: ev.misconceptions.map((m) => m.misconception.id).join(",") || "-",
      });
      if (covered.length) failures.push(`${topic.id}/offtopic: wrongly credited ${covered.map((c) => c.concept.id).join(",")}`);
      if (ev.misconceptions.length) failures.push(`${topic.id}/offtopic: false-positive misconception`);
      if (ev.composite > 30) failures.push(`${topic.id}/offtopic: composite too high (${ev.composite})`);
    }

    // eslint-disable-next-line no-console
    console.table(rows);
    // eslint-disable-next-line no-console
    console.log(`strong-answer concept similarities below 0.50: ${lowSimilarity}`);
    expect(failures).toEqual([]);
  }, 300_000);
});
