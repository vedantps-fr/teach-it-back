# Teach It Back

**Explain it in your own words. An on-device AI marks what you actually know.**

Teach It Back is a Feynman-style study tool that marks your explanation of a concept like a patient tutor with a red pen: which ideas you actually hit, which classic misconception slipped in, and exactly what to fix on the next pass. The sentence model runs inside your browser tab — nothing you type is sent to a server.

Built for **ConstructEd 2026** by **Vedant** (solo).

**Live demo:** https://vedantps-fr.github.io/teach-it-back/

## Screenshots

| Home | Marked report |
| --- | --- |
| ![Home](./docs/screenshots/01-home.png) | ![Report](./docs/screenshots/02-report.png) |

| Write stage | Red-pen notes and next pass |
| --- | --- |
| ![Write](./docs/screenshots/03-write.png) | ![Feedback](./docs/screenshots/04-feedback.png) |

## The problem

Students revise by re-reading and highlighting, which mostly builds a feeling of familiarity. On an exam they have to *produce* the idea, and the gaps show up then. The Feynman technique is the fix: explain the concept in plain language as if teaching a classmate, find where the explanation breaks, then go back and patch it. The trouble is that nobody is sitting there with a red pen at 11 p.m. to tell you whether your explanation is complete, accurate, or still repeating a half-remembered phrase.

Teach It Back closes that loop without turning study into a multiple-choice quiz. A student writes freely in their own words; the app compares that explanation against the ideas that matter and points back at the student's own sentences as evidence.

## What it does

1. **Pick a topic or paste your own notes.** Eight curated topics each carry five ideas to hit, reference explanations, anchor keywords, a model answer, and a list of common misconceptions:
   - Biology: Photosynthesis, Natural Selection
   - Physics: Newton's Third Law
   - Economics: Opportunity Cost, Inflation
   - Computer Science: Recursion, Overfitting
   - Statistics: Correlation vs. Causation
2. **Explain it from memory.** A lined-paper editor counts words and unlocks marking at 12 words. The sidebar lists questions to keep in mind and a separate, collapsible peek at the notes — with a reminder that peeking makes the mark less honest.
3. **Get a marked report.**
   - Composite score out of 100 and a band: *Teach it to the class*, *Solid — one more pass*, *Getting warm*, or *Gaps found — that's the point*.
   - **Concept coverage** for each idea: *Covered*, *Half there*, or *Missing*.
   - **The evidence sentence** from the student's own explanation for that idea.
   - **Accuracy** and red-pen misconception cards: what you wrote, and how to say it correctly instead.
   - **Clarity check**: average sentence length, cause words ("because", "so that"), and concrete cues ("like", "imagine").
   - **Next pass**: the highest-value fixes, then a rewrite button that keeps the draft.
4. **Rewrite and watch the diff.** The next pass shows the score change, newly covered ideas, ideas that got closer, corrections cleared, and anything that slipped or newly appeared.
5. **Use your own notes.** Paste 80+ characters of notes with at least two complete sentences. On-device extraction picks 2–5 central ideas, then the same write → mark → retry loop runs against them. Custom notes are marked on coverage and clarity.
6. **Save progress on the device.** Practice history and custom notes live in `localStorage`; history can be cleared in one click.

## How the marking works

All of the intelligence lives in `src/engine/` and runs in the browser.

- **On-device sentence model:** [`Xenova/all-MiniLM-L6-v2`](https://huggingface.co/Xenova/all-MiniLM-L6-v2), q8 quantized (~23 MB), running through `@huggingface/transformers` 3.8.1 inside a dedicated Web Worker. It is downloaded once from Hugging Face, cached by the browser, and reused on later visits. A small status chip reports the real state: loading with progress, ready, or fallback.
- **Explanation parsing:** sentences are split (with abbreviation and decimal protection), and student text is segmented so a long answer can match several ideas. Keywords use prefix wildcards where appropriate (for example `chlorophyll*` matches "chlorophyll").
- **Concept coverage:** each curated concept has one or more anchor groups (for example, Photosynthesis inputs require mentioning carbon dioxide *and* water). A concept is *covered* when every anchor group is present and the student's best-matching sentence clears the semantic threshold, or when the match is very strong and at least half the groups are present. It is *half there* when some ingredients are present and the similarity is meaningful; otherwise it is *missing*. Custom-note concepts are scored on similarity alone because the notes have no hand-built anchors.
- **Misconceptions:** each curated misconception carries wrong phrasings, a correct statement, required myth ingredients, and (where unambiguous) regex patterns. A sentence is flagged when it states the wrong idea semantically or matches a pattern, after a negation guard so "forces do not cancel" is not treated as the myth "forces cancel". Off-topic text gets no concept credit and is not flagged for misconceptions.
- **Clarity:** a deterministic rubric over length, average sentence length, cause words, concrete cues, and readability-style features, with specific tips rather than a single opaque number.
- **Composite score:** curated topics use 55% coverage + 25% accuracy credit + 20% clarity. Accuracy credit is scaled by how much of the explanation is actually on-topic, so an empty or off-topic answer cannot collect accuracy points. Custom notes use 72% coverage + 28% clarity. Bands are fixed score ranges.
- **Compare attempts:** a pure diff function compares concept statuses and misconception flags across passes, and produces the score delta and the "what changed" list.
- **Custom notes extraction:** eligible sentences are embedded, scored by closeness to the notes' centroid, and selected one at a time with a diversity penalty (maximal marginal relevance) so the checklist is not three rewordings of the same point.
- **Fallback:** if the model cannot load (offline first visit, worker error, timeout), marking continues with a lexical hashed embedder. Reports show a visible "Vocabulary fallback was used" warning and the chip switches to fallback mode, because vocabulary overlap is weaker than a semantic model.

The UI never invents model progress or hides a failure. A model that fails produces the fallback notice; a mark that is uncertain shows the evidence sentence so the student can judge it.

## Privacy

| Stays on this device | Leaves this device |
| --- | --- |
| Everything you type, your explanations and custom notes | Nothing you write |
| Embeddings and marking, computed in the Web Worker | — |
| Practice history and saved custom notes in `localStorage` | — |

The only network requests are for the static site itself and the one-time model download from Hugging Face (plus its CDN). There is no backend, no account, no API key, and no analytics. The original design deliberately has no microphone or dictation feature so this claim stays simple.

## Tech stack

- **App:** React 19, TypeScript 5.7, Vite 6
- **On-device ML:** `@huggingface/transformers` 3.8.1 (ONNX Runtime Web, Web Worker), `Xenova/all-MiniLM-L6-v2` q8
- **UI:** hand-written CSS design system ("red-pen workbook": warm paper, ink, vermilion accent), Fraunces Variable + Figtree Variable + JetBrains Mono Variable via Fontsource, lucide-react icons
- **Storage:** `localStorage` (`teach-it-back:v1`)
- **Tests:** Vitest 4 — 65 unit tests, plus a gated real-model evaluation
- **Deploy:** GitHub Actions → GitHub Pages; relative asset paths let the build work from any subfolder or static host

## Project structure

```
src/
  App.tsx                    routing between home and a session, persistence, warm-up
  components/
    Home.tsx                 hero, method, topic grid, custom-notes workbench, history
    Session.tsx              write stage, retry state, mark action
    Report.tsx               mark card, stats, diff, concept rows, misconceptions, clarity, next pass
    ModelChip.tsx            real on-device model status
    ScoreRing.tsx            SVG score ring
  data/topics.ts             8 curated topics, anchors, misconceptions, model answers
  engine/
    embedder.ts              worker lifecycle, progress, timeout, fallback
    embed.worker.ts          transformers.js feature-extraction worker
    lexical.ts               hashed lexical embedder used by fallback and unit tests
    evaluate.ts              concept, misconception, clarity and composite scoring
    compare.ts               pass-to-pass diff
    clarity.ts               deterministic clarity rubric
    notes.ts                 key-point extraction and custom topic builder
    calibration.ts           thresholds for semantic vs. lexical mode
    evalSamples.ts           24 hand-labelled explanations + off-topic control
    text.ts                  sentence splitting, normalisation, keyword matching
    *.test.ts                unit tests
  lib/storage.ts             versioned localStorage persistence and history cap
  styles/                    base, home, session and report stylesheets
scripts/run-eval.mjs         runs the gated real-model evaluation
docs/                        Devpost submission copy and screenshots
```

## Run locally

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm test           # 65 unit tests (real-model suite skipped)
npm run eval       # real-model evaluation (downloads/caches MiniLM once)
npm run build      # type-check + production bundle in dist/
npm run preview    # serve the production build
```

The first visit downloads the ~23 MB q8 model. A progress indicator shows the download; after that it is cached and marking usually takes about a second. If the download cannot happen, the app still marks in fallback mode and says so.

## Tests and evaluation

- **65 unit tests** cover sentence splitting and abbreviation handling, normalisation and stemming, keyword wildcards and anchor groups, the clarity rubric, concept coverage, misconception patterns and negation, score bands, pass-to-pass comparison, key-point extraction, custom-topic building and localStorage persistence.
- **Real-model evaluation** (`npm run eval`): 24 hand-labelled explanations (for each of the 8 topics: a strong answer, a partial answer with expected covered and missing ideas, and an answer containing specific misconceptions) plus the same off-topic paragraph checked against every topic. It asserts:
  - every strong answer covers all five ideas, contains no false-positive misconceptions, and scores at least 85;
  - every partial answer covers and misses exactly what the label says, gets no misconception flags, and stays below 85;
  - every misconception answer triggers its labelled misconceptions and loses accuracy;
  - the off-topic control covers no ideas, triggers no misconceptions, and scores at most 30 on every topic.
- Thresholds in `calibration.ts` are separate for semantic and lexical modes and were set from the labelled samples rather than guessed.

## Limits and honest notes

- **Eight curated topics, English only.** The topic set is deliberately small and hand-checked; custom notes are the open-ended path.
- **Marks are study guidance, not grades.** A sentence embedding compares meaning, not full logical structure. A correct paraphrase can be marked *half there* or *missing*; the report shows the evidence and a model answer so the student can judge. A wrong sentence can still share enough meaning to earn coverage for an idea while being caught as a misconception.
- **The on-device model is a small sentence encoder, not an LLM.** It does not write feedback; feedback comes from authored topic data, deterministic rubrics, and the student's own matched sentences.
- **Custom notes have no misconception list.** Accuracy is shown as "Not checked" for custom notes, and the mark comes from coverage and clarity only. Key-point extraction picks 2–5 sentences and can miss a nuance that spans several sentences.
- **Model download and fallback.** First load needs the 23 MB model download for semantic marking. If that fails, the lexical fallback catches shared words, not paraphrases; the report says so clearly.
- **Local-only storage.** History is capped at 40 entries in this browser. Clearing browser storage or using a private window removes it.
- **Tested in Firefox on Windows** at desktop width and a 390 px mobile viewport. It needs WebAssembly and a modern module Worker; current Chrome, Edge, Safari and Firefox should work, but only Firefox was part of the QA pass.

## Licensing

- **Code:** MIT (see [`LICENSE`](./LICENSE)).
- **Model weights:** not bundled. The app downloads `Xenova/all-MiniLM-L6-v2` at runtime; MiniLM is published by Microsoft, the `sentence-transformers/all-MiniLM-L6-v2` model card lists Apache-2.0, and the ONNX conversion is by Xenova. Review upstream terms before commercial use.
- **Libraries:** transformers.js (Apache-2.0), ONNX Runtime (MIT), React (MIT), Vite (MIT), lucide (ISC), Fraunces, Figtree and JetBrains Mono (SIL OFL).

## Submission

ConstructEd 2026 write-up copy and the submission checklist live in [`docs/devpost-submission.md`](./docs/devpost-submission.md).
