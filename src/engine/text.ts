/**
 * Small, dependency-free text helpers shared by the evaluation engine.
 * Everything here is deterministic so it can be unit tested and reasoned about.
 */

export const STOPWORDS = new Set(
  `a about above after again against all also am an and any anything are aren't as at be because been
  before being below between both but by can can't cannot could couldn't did didn't do does doesn't doing
  don't down during each either else even ever every few for from further get gets got had hadn't has hasn't
  have haven't having he her here hers herself him himself his how however i if in into is isn't it it's its
  itself just least less let like likely many may me might more most much must mustn't my myself near need
  neither never no nor not nothing now of off often on once one only or other others ought our ours
  ourselves out over own per perhaps quite rather really same say says she should shouldn't since so some
  something sometimes still such than that that's the their theirs them themselves then there there's
  therefore these they this those though through thus to too toward towards under unless until up upon us
  use used using very via was wasn't way we well were weren't what whatever when where whether which while
  who whom why will with within without won't would wouldn't yet you your yours yourself yourselves
  lot lots kind sort actually basically simply thing things stuff going goes go went make makes made
  making take takes took give gives gave given come comes came see sees saw look looks looked know knows
  knew think thinks thought tell tells told want wants wanted try tries tried also get gets getting
  another each every either one two three first second next last new old good bad big small
  another etc ie eg maybe probably usually generally often always almost enough quite just really
  someone something anyone everything anything someone somebody everybody everyone people person
  called call calls known name example examples instance case cases`
    .split(/\s+/)
    .filter(Boolean),
);

const ABBREVIATIONS: Array<[RegExp, string]> = [
  [/\be\.g\./gi, "eg\u0000"],
  [/\bi\.e\./gi, "ie\u0000"],
  [/\bvs\./gi, "vs\u0000"],
  [/\betc\./gi, "etc\u0000"],
  [/\bfig\./gi, "fig\u0000"],
  [/\bDr\./g, "Dr\u0000"],
  [/\bMr\./g, "Mr\u0000"],
  [/\bMrs\./g, "Mrs\u0000"],
  [/\bSt\./g, "St\u0000"],
];

/** Hide abbreviation periods while splitting; restore the originals afterwards. */
function protect(text: string): { text: string; restore: (s: string) => string } {
  const saved: string[] = [];
  let out = text;
  for (const [re] of ABBREVIATIONS) {
    out = out.replace(re, (match) => {
      saved.push(match);
      return `\u0000${saved.length - 1}\u0002`;
    });
  }
  return {
    text: out,
    restore: (s) => s.replace(/\u0000(\d+)\u0002/g, (_m, i: string) => saved[Number(i)] ?? ""),
  };
}

/** Split prose into sentences. Handles newlines, abbreviations and decimals. */
export function splitSentences(text: string): string[] {
  const cleanRaw = text.replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").trim();
  if (!cleanRaw) return [];
  const { text: clean, restore } = protect(cleanRaw);
  const out: string[] = [];
  for (const paragraph of clean.split(/\n+/)) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;
    const pieces = trimmed.split(/(?<=[.!?…])["')\]]*\s+/);
    let buffer = "";
    for (const piece of pieces) {
      const candidate = (buffer ? buffer + " " : "") + piece;
      // Very short "sentences" (e.g. a list marker or "1.") get merged forward.
      if (words(restore(candidate)).length < 3) {
        buffer = candidate;
        continue;
      }
      buffer = "";
      const sentence = restore(candidate).trim();
      if (sentence) out.push(sentence);
    }
    if (buffer.trim()) out.push(restore(buffer).trim());
  }
  return out;
}

/** Lowercase word tokens, keeping internal apostrophes and hyphens. */
export function words(text: string): string[] {
  const normalized = text.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
  return normalized.match(/[a-z0-9]+(?:['-][a-z0-9]+)*/g) ?? [];
}

/** Lowercase alphanumeric-only normalization for phrase matching. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9']+/g, " ")
    .replace(/'/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Very light stemmer: enough to match plurals and common verb endings. */
export function stem(word: string): string {
  let w = word.toLowerCase();
  if (w.length <= 3) return w;
  if (w.endsWith("ies") && w.length > 4) return w.slice(0, -3) + "y";
  if (w.endsWith("sses")) return w.slice(0, -2);
  if (w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us") && !w.endsWith("is")) w = w.slice(0, -1);
  if (w.endsWith("ing") && w.length > 5) w = w.slice(0, -3);
  else if (w.endsWith("ed") && w.length > 4) w = w.slice(0, -2);
  return w;
}

export function contentWords(text: string): string[] {
  return words(text).filter((w) => !STOPWORDS.has(w) && !/^\d+$/.test(w) && w.length >= 2);
}

export interface KeywordMatch {
  keyword: string;
  found: boolean;
}

/**
 * Check whether a keyword (word or phrase) appears in a normalized text.
 * A single word ending in "*" is a prefix match ("memoriz*").
 */
export function keywordFound(keyword: string, normalizedText: string): boolean {
  const kw = normalize(keyword).replace(/\s*\*\s*$/, "");
  if (!kw) return false;
  if (keyword.trim().endsWith("*")) {
    if (kw.includes(" ")) return ` ${normalizedText} `.includes(` ${kw}`);
    return normalizedText.split(" ").some((t) => t.startsWith(kw));
  }
  if (kw.includes(" ")) {
    return ` ${normalizedText} `.includes(` ${kw} `);
  }
  const target = stem(kw);
  const tokens = normalizedText.split(" ").filter(Boolean);
  return tokens.some((t) => t === kw || stem(t) === target);
}

/** True when every anchor group has at least one keyword in the text. */
export function anchorsMet(groups: string[][] | undefined, text: string): boolean {
  if (!groups || groups.length === 0) return true;
  const norm = normalize(text);
  return groups.every((group) => group.some((kw) => keywordFound(kw, norm)));
}

/** How many anchor groups are represented in the text. */
export function anchorGroupsMet(groups: string[][] | undefined, text: string): number {
  if (!groups || groups.length === 0) return 0;
  const norm = normalize(text);
  return groups.filter((group) => group.some((kw) => keywordFound(kw, norm))).length;
}

export function matchKeywords(keywords: string[], text: string): KeywordMatch[] {
  const norm = normalize(text);
  return keywords.map((keyword) => ({ keyword, found: keywordFound(keyword, norm) }));
}

/**
 * Break a long sentence into idea-sized clauses at semicolons, colons and
 * subordinating conjunctions so a concept buried mid-sentence can still be found.
 */
export function splitClauses(sentence: string): string[] {
  return sentence
    .split(/[;:]|,\s+(?=(?:but|so|which|because|while|although|though|yet|whereas|and then|then)\b)|\s+(?=(?:because|although|though|whereas|while)\b)/i)
    .map((c) => c.trim().replace(/^[,;:]\s*/, ""))
    .filter((c) => words(c).length >= 4);
}

/**
 * The units of a student's explanation that get compared against concepts.
 * We compare sentences, plus two-sentence windows and (for long sentences) clauses,
 * because a single idea is often split across a sentence boundary.
 */
export function studentSegments(text: string): string[] {
  const sents = splitSentences(text);
  const seen = new Set<string>();
  const push = (s: string) => {
    const v = s.trim();
    if (v && !seen.has(v)) seen.add(v);
  };
  for (const s of sents) {
    push(s);
    if (words(s).length > 22) {
      for (const clause of splitClauses(s)) push(clause);
    }
  }
  for (let i = 0; i + 1 < sents.length; i++) push(`${sents[i]} ${sents[i + 1]}`);
  return [...seen];
}

/** Heuristic syllable count (vowel groups), good enough for readability hints. */
export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function truncate(text: string, max = 170): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[,;:.\s]+$/, "") + "…";
}
