import { describe, expect, it } from "vitest";
import {
  anchorsMet,
  contentWords,
  keywordFound,
  matchKeywords,
  normalize,
  splitClauses,
  splitSentences,
  stem,
  studentSegments,
  syllables,
  truncate,
  words,
} from "./text";

describe("splitSentences", () => {
  it("splits on terminal punctuation and newlines", () => {
    expect(splitSentences("Plants need light. They also need water!\nDo they need soil? Yes.")).toEqual([
      "Plants need light.",
      "They also need water!",
      "Do they need soil?",
      "Yes.",
    ]);
  });

  it("does not split decimals or common abbreviations", () => {
    expect(splitSentences("Water boils at 100.5 degrees. For example, e.g. steam rises.")).toEqual([
      "Water boils at 100.5 degrees.",
      "For example, e.g. steam rises.",
    ]);
  });

  it("merges very short fragments forward", () => {
    expect(splitSentences("1. Photosynthesis makes food for the plant.")).toEqual([
      "1. Photosynthesis makes food for the plant.",
    ]);
  });

  it("returns an empty list for blank text", () => {
    expect(splitSentences("   \n  ")).toEqual([]);
  });
});

describe("words and normalization", () => {
  it("lowercases, keeps numbers and internal apostrophes", () => {
    expect(words("Plants don't use CO2 — they use CO₂? No, 2 ways.")).toEqual(["plants", "don't", "use", "co2", "they", "use", "co", "no", "2", "ways"]);
  });

  it("normalizes punctuation for phrase matching", () => {
    expect(normalize("Plants' leaves — the leaf's food!")).toBe("plants leaves the leafs food");
  });

  it("stems plurals and simple verb endings", () => {
    expect(stem("plants")).toBe("plant");
    expect(stem("studies")).toBe("study");
    expect(stem("classes")).toBe("class");
    expect(stem("calling")).toBe("call");
    expect(stem("reproduced")).toBe("reproduc");
    expect(stem("gas")).toBe("gas");
  });

  it("drops stopwords from content words", () => {
    expect(contentWords("The plant makes its own food from the air")).toEqual(["plant", "food", "air"]);
  });
});

describe("keyword matching", () => {
  it("matches single words through their stems", () => {
    expect(keywordFound("inherited", "the trait is inherited by offspring")).toBe(true);
    expect(keywordFound("inherit", "the trait is inherited")).toBe(true);
    expect(keywordFound("inherit", "the trait is acquired")).toBe(false);
    expect(keywordFound("genes", "they pass their genes on")).toBe(true);
  });

  it("matches multi-word phrases as whole words", () => {
    expect(keywordFound("carbon dioxide", "plants take in carbon dioxide from air")).toBe(true);
    expect(keywordFound("carbon dioxide", "carbon is a dioxide")).toBe(false);
  });

  it("supports prefix wildcards", () => {
    expect(keywordFound("memoriz*", "the model memorizes the noise")).toBe(true);
    expect(keywordFound("memoriz*", "memorisation of facts")).toBe(false);
    expect(keywordFound("caus*", "what causes inflation?")).toBe(true);
  });

  it("checks anchor groups with all-of semantics", () => {
    const groups = [["carbon dioxide", "co2"], ["water"], ["oxygen"]];
    expect(anchorsMet(groups, "CO2 and water make sugar and oxygen")).toBe(true);
    expect(anchorsMet(groups, "CO2 and water make sugar")).toBe(false);
    expect(anchorsMet([], "anything")).toBe(true);
    expect(matchKeywords(["water", "oxygen"], "water")).toEqual([
      { keyword: "water", found: true },
      { keyword: "oxygen", found: false },
    ]);
  });
});

describe("segments and clauses", () => {
  it("splits long sentences at logical joins", () => {
    expect(splitClauses("Forces come in pairs, because each push has a push back; they never cancel each other.")).toEqual([
      "Forces come in pairs",
      "because each push has a push back",
      "they never cancel each other.",
    ]);
  });

  it("adds clause pieces for long sentences and windows across sentences", () => {
    const long =
      "Plants take in carbon dioxide from the air through tiny openings in their leaves, because they need carbon to build sugar molecules for growth and energy storage.";
    const segs = studentSegments(`${long} They also absorb water through their roots.`);
    expect(segs).toContain(long);
    expect(segs.some((s) => s.startsWith("because they need carbon"))).toBe(true);
    expect(segs).toContain(`${long} They also absorb water through their roots.`);
    expect(segs).toContain("They also absorb water through their roots.");
  });
});

describe("readability helpers", () => {
  it("counts syllables approximately", () => {
    expect(syllables("cat")).toBe(1);
    expect(syllables("photosynthesis")).toBeGreaterThanOrEqual(4);
    expect(syllables("because")).toBe(2);
    expect(syllables("")).toBe(0);
  });

  it("truncates on word boundaries", () => {
    const out = truncate("one two three four five six seven eight", 18);
    expect(out.endsWith("…")).toBe(true);
    expect(out.length).toBeLessThanOrEqual(19);
    expect(truncate("short", 20)).toBe("short");
  });
});
