import type {
  Band,
  ClarityResult,
  ConceptResult,
  ConceptStatus,
  Evaluation,
  Embedder,
  MisconceptionHit,
  Topic,
} from "../types";
import { CALIBRATION } from "./calibration";
import { analyzeClarity } from "./clarity";
import { cosine } from "./lexical";
import { anchorGroupsMet, anchorsMet, matchKeywords, studentSegments, truncate, words } from "./text";

// "never stops" asserts a wrong idea, so it must not count as a negation.
const NEGATION_RE =
  /\b(?:not|never(?!\s+(?:stops?|ends?|terminates?|finishes?|halts?))|no|isn't|aren't|doesn't|don't|didn't|won't|can't|cannot|myth|wrong|false|instead of)\b/i;

export const MIN_WORDS = 12;

export function bandFor(score: number): Band {
  if (score >= 85) return "Teach it to the class";
  if (score >= 68) return "Solid — one more pass";
  if (score >= 45) return "Getting warm";
  return "Gaps found — that's the point";
}

function maxSim(
  vecs: Float32Array[],
  refs: Float32Array[],
  allow?: (index: number) => boolean,
): { sim: number; seg: number } {
  let best = 0;
  let bestSeg = -1;
  for (let s = 0; s < vecs.length; s++) {
    if (allow && !allow(s)) continue;
    for (const ref of refs) {
      const sim = cosine(vecs[s], ref);
      if (sim > best) {
        best = sim;
        bestSeg = s;
      }
    }
  }
  return { sim: best, seg: bestSeg };
}

function patternMatch(segments: string[], patterns: string[] | undefined): string | null {
  if (!patterns?.length) return null;
  for (const source of patterns) {
    let re: RegExp;
    try {
      re = new RegExp(source, "i");
    } catch {
      continue;
    }
    for (const segment of segments) {
      const m = re.exec(segment);
      if (!m) continue;
      // Negation before/after the matched wrong phrase ("forces don't cancel")
      // means the student is rejecting the myth, not stating it. Negation that is
      // part of the wrong phrase itself ("did not choose") does not count.
      const rest = `${segment.slice(0, m.index)} ${segment.slice(m.index + m[0].length)}`;
      if (!NEGATION_RE.test(rest)) return segment;
    }
  }
  return null;
}

function emptyClarity(): ClarityResult {
  return analyzeClarity("");
}

/**
 * The core marking loop. Embeds the reference ideas and the student's sentences
 * once each, then decides per concept whether it was covered, and whether any
 * known misconception was stated.
 *
 * A concept is covered when the explanation contains every required ingredient
 * (anchor keywords) and the student's matching sentence is semantically on
 * target; or when a sentence is a very strong semantic match and at least half
 * the ingredients are present.
 */
export async function evaluateExplanation(
  topic: Topic,
  rawExplanation: string,
  embedder: Embedder,
): Promise<Evaluation> {
  const explanation = rawExplanation.trim();
  const custom = Boolean(topic.custom);
  const segments = explanation ? studentSegments(explanation) : [];

  const docLens = topic.concepts.map((c) => [c.ideal, ...(c.alt ?? [])]);
  const flatDocs = docLens.flat();
  const wrongLens = topic.misconceptions.map((m) => m.wrong);
  const flatWrong = wrongLens.flat();
  const rightTexts = topic.misconceptions.map((m) => m.right);

  const refTexts = [...flatDocs, ...flatWrong, ...rightTexts];
  let refVecs: Float32Array[] = [];
  let segVecs: Float32Array[] = [];
  if (explanation) {
    [refVecs, segVecs] = await Promise.all([
      embedder.embed(refTexts),
      embedder.embed(segments.length ? segments : [explanation]),
    ]);
  }

  // Read the mode after embedding: the shared embedder may have fallen back.
  const mode = embedder.mode;
  const cal = CALIBRATION[mode];

  // Slice reference vectors back out.
  let cursor = 0;
  const docVecs: Float32Array[][] = docLens.map((docs) => {
    const slice = refVecs.slice(cursor, cursor + docs.length);
    cursor += docs.length;
    return slice;
  });
  const wrongVecs: Float32Array[][] = wrongLens.map((phrases) => {
    const slice = refVecs.slice(cursor, cursor + phrases.length);
    cursor += phrases.length;
    return slice;
  });
  const rightVecs = refVecs.slice(cursor, cursor + rightTexts.length);

  // --- Concept coverage -----------------------------------------------------
  const concepts: ConceptResult[] = topic.concepts.map((concept, i) => {
    let raw = 0;
    let evidenceSeg = -1;
    if (explanation && segVecs.length) {
      const { sim, seg } = maxSim(segVecs, docVecs[i]);
      raw = sim;
      evidenceSeg = seg;
    }
    const hits = explanation ? matchKeywords(concept.keywords, explanation).filter((k) => k.found) : [];
    const groups = concept.anchors ?? [];

    let status: ConceptStatus;
    if (!explanation) {
      status = "missing";
    } else if (groups.length === 0) {
      status = raw >= cal.rawCovered ? "covered" : raw >= cal.rawPartial ? "partial" : "missing";
    } else {
      const met = anchorGroupsMet(groups, explanation);
      const allMet = met === groups.length;
      if ((allMet && raw >= cal.covered) || (raw >= cal.coveredStrong && met / groups.length >= 0.5)) {
        status = "covered";
      } else if ((allMet && raw >= cal.partial) || (met / groups.length >= 0.5 && raw >= cal.partialStrong)) {
        status = "partial";
      } else {
        status = "missing";
      }
    }

    return {
      concept,
      status,
      similarity: Math.round(raw * 1000) / 1000,
      keywordHits: hits.map((h) => h.keyword),
      evidence: status !== "missing" && evidenceSeg >= 0 ? truncate(segments[evidenceSeg], 190) : null,
    };
  });

  // --- Misconceptions -------------------------------------------------------
  const misconceptions: MisconceptionHit[] = [];
  if (!custom && explanation) {
    const nonNegated = segments.map((s, idx) => ({ s, idx })).filter(({ s }) => !NEGATION_RE.test(s));
    topic.misconceptions.forEach((m, i) => {
      // Semantic flagging is only allowed on sentences that contain the myth's key ingredients.
      const allowed = new Set(nonNegated.filter(({ s }) => anchorsMet(m.anchors, s)).map(({ idx }) => idx));
      const wrong = maxSim(segVecs, wrongVecs[i], (idx) => allowed.has(idx));
      const right = maxSim(segVecs, rightVecs[i] ? [rightVecs[i]] : []);
      const semanticHit = wrong.sim >= cal.wrongTrigger && wrong.sim - right.sim >= cal.wrongMargin;
      const matched = patternMatch(segments, m.patterns);
      if (semanticHit || matched) {
        const evidence = matched ?? (wrong.seg >= 0 ? segments[wrong.seg] : explanation);
        misconceptions.push({
          misconception: m,
          evidence: truncate(evidence || explanation, 190),
          similarity: Math.round(wrong.sim * 1000) / 1000,
        });
      }
    });
  }

  // --- Clarity & composite --------------------------------------------------
  const clarity = explanation ? analyzeClarity(explanation) : emptyClarity();
  const covered = concepts.filter((c) => c.status === "covered").length;
  const partial = concepts.filter((c) => c.status === "partial").length;
  const coverage = concepts.length ? Math.round(((covered + 0.5 * partial) / concepts.length) * 100) : 0;
  const accuracy = custom ? null : Math.max(0, 100 - 35 * misconceptions.length);
  // Accuracy only earns credit for ideas the student actually attempted, so an
  // off-topic or empty answer can't collect points just for staying accurate.
  const accuracyCredit = accuracy === null ? 0 : accuracy * Math.min(1, coverage / 50);
  const composite = explanation
    ? Math.round(
        custom || accuracy === null
          ? 0.72 * coverage + 0.28 * clarity.score
          : 0.55 * coverage + 0.25 * accuracyCredit + 0.2 * clarity.score,
      )
    : 0;
  const band = bandFor(composite);

  // --- Next steps -----------------------------------------------------------
  const steps: string[] = [];
  if (!explanation || words(explanation).length === 0) {
    steps.push("Write a few sentences explaining the idea in your own words, then check it.");
  } else {
    for (const hit of misconceptions) steps.push(`Red-pen fix: ${hit.misconception.correction}`);
    for (const c of concepts.filter((x) => x.status === "missing")) {
      steps.push(`Missing idea — ${c.concept.label}: ${c.concept.hint}`);
    }
    for (const c of concepts.filter((x) => x.status === "partial")) {
      steps.push(`Half there — ${c.concept.label}: ${c.concept.hint}`);
    }
    const clarityHasProblem = clarity.tips.length > 0 && clarity.score < 88;
    if (clarityHasProblem) steps.push(clarity.tips[0]);
    if (steps.length === 0) {
      steps.push(
        "You've hit every idea and stayed accurate. Try explaining it again without looking at your notes, or teach it to a real person.",
      );
    }
  }

  return {
    topicId: topic.id,
    topicTitle: topic.title,
    subject: topic.subject,
    custom,
    explanation,
    concepts,
    misconceptions,
    clarity,
    coverage,
    accuracy,
    composite,
    band,
    nextSteps: steps.slice(0, 5),
    mode,
  };
}

/** True when the text is long enough to be worth marking. */
export function isLongEnough(text: string): boolean {
  return words(text).length >= MIN_WORDS;
}
