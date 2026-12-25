# Teach It Back — Devpost submission copy (ConstructEd 2026)

Status: **draft ready — not submitted yet.** Submit only after the user's final go-ahead.
Event: ConstructEd 2026 by LeapOn (Devpost ID 32228). Deadline: 29 Dec 2026, 11:15 AM IST.
Team: Vedant — solo.

> Keep the final "good to go?" summary for the user. Only the project write-up is required; video and ZIP are optional and only go in if the user supplies them.

---

## Name

Teach It Back

## Tagline (elevator pitch, under 200 characters)

Explain it in your own words. An on-device AI marks what you actually know, flags classic misconceptions, and shows exactly what to fix next — nothing you type leaves your browser.

## Links

- GitHub repo: https://github.com/vedantps-fr/teach-it-back
- Live demo (GitHub Pages): https://vedantps-fr.github.io/teach-it-back/
- Screenshots: `docs/screenshots/01-home.png`, `02-report.png`, `03-write.png`, `04-feedback.png`
- Demo video: not recorded — optional for ConstructEd; add only if the user supplies a link.

## Built with

React, TypeScript, Vite, @huggingface/transformers, all-MiniLM-L6-v2, ONNX Runtime Web, Web Workers, WebAssembly, localStorage, Vitest, GitHub Actions, GitHub Pages, CSS, lucide-react, Fraunces, Figtree, JetBrains Mono

---

## About the project (long description)

### Inspiration

Most students revise by re-reading notes and highlighting. That builds familiarity — the feeling that you know something — without testing whether you can produce it. The Feynman technique is the classic fix: explain the idea in plain language, notice where the explanation breaks, go back and patch the gap. But the technique assumes someone is there to check the explanation. At 11 p.m. before a test, nobody is.

AI tutors usually answer that with a chatbot that explains the concept *for* you, or a quiz that turns studying back into recognition. Both skip the part that actually builds understanding: generating the explanation yourself and getting specific feedback on it.

**Teach It Back** is built around a single loop: *you explain it, the marker marks it, you patch the gaps, you explain it again.* It does not write the explanation for the student and it does not ask multiple-choice questions. The student writes freely in their own words; the app finds which required ideas landed, points to the sentence that proves it, flags common misconceptions, and turns the gaps into a short next-pass plan.

Underlying that loop is a second problem: students should not have to upload their notes and half-formed explanations to a cloud service to get feedback. Teach It Back runs a real sentence-transformer model inside the browser tab, so the privacy promise is structural rather than a policy.

### What it does

- **Eight curated topics, each with five ideas to hit** — Photosynthesis, Natural Selection, Newton's Third Law, Opportunity Cost, Inflation, Recursion, Overfitting, and Correlation vs. Causation. Each topic has authored reference explanations, anchor keywords, model answers, and a list of classic misconceptions.
- **Write from memory.** The explanation editor is a lined paper sheet with a live word count. The sidebar gives questions to keep in mind; peeking at the notes is a separate, collapsible action with an honesty reminder. Twelve words unlocks marking.
- **Get a marked report.**
  - A composite score out of 100 and a band (Teach it to the class / Solid — one more pass / Getting warm / Gaps found — that's the point).
  - **Concept coverage:** every idea is marked *Covered*, *Half there*, or *Missing*, with the student's own sentence quoted as evidence and a model answer behind a disclosure.
  - **Red-pen notes:** each detected misconception shows what the student wrote and how to say it correctly instead.
  - **Clarity check:** sentence length, cause words ("because", "so that"), and concrete cues ("like", "imagine"), with practical tips.
  - **Next pass:** the highest-value fixes, ordered corrections first.
- **Rewrite and watch the diff.** The rewrite button keeps the draft. The next report shows the score change, what is newly covered, what got closer, which corrections cleared, and anything that slipped or newly appeared.
- **Paste your own notes.** A student studying something outside the eight topics pastes notes from a lecture, textbook or video. On-device extraction selects 2–5 central sentences as the checklist, and the same write → mark → retry loop runs against them. Custom notes are marked on coverage and clarity.
- **Local history.** Past marks are kept in `localStorage` on the device, and can be cleared in one click.
- **Honest model status.** A status chip shows *loading with progress*, *on-device AI ready*, or *vocabulary fallback*. Reports produced in fallback mode carry a visible warning explaining that only shared words were matched.

### How I built it

- **Stack:** React 19, TypeScript, Vite 6, hand-written CSS, lucide-react icons, Fontsource variable fonts. No backend and no API keys.
- **Design direction — "red-pen workbook":** warm paper, dark ink, one vermilion accent; Fraunces for editorial headings, Figtree for interface text, JetBrains Mono for small margin notes. The hero contains a CSS-only "marked paper" illustration with a rotated 82 stamp; the editor itself is lined paper. The goal was an interface that feels like a patient tutor's workbook, not a generic dashboard.
- **On-device model:** `Xenova/all-MiniLM-L6-v2` (q8, ~23 MB) via `@huggingface/transformers` 3.8.1, running in a dedicated Web Worker. The worker reports real download progress; the model is cached by the browser after the first load.
- **Marking engine** (`src/engine/`, pure functions):
  - **Sentence segmentation** protects abbreviations and decimals and lets one long explanation contribute evidence to several ideas.
  - **Concept coverage** combines semantic similarity with authored *anchor groups*. A concept is covered when every required ingredient is present and the best-matching sentence clears its semantic threshold, or when the match is very strong and at least half the ingredients are present. This is what stops "plants turn carbon dioxide and water into sugar" from earning the separate idea "the oxygen comes from splitting water".
  - **Misconceptions** combine authored wrong phrasings, a required-ingredient gate, a comparison against the correct statement, and explicit regex patterns where the wrong phrasing is unambiguous. A negation guard stops "forces do not cancel" from being flagged as the myth "forces cancel".
  - **Clarity** is a deterministic rubric over sentence length, cause words, concrete cues and readability-style features; it does not need a generative model.
  - **Composite score:** curated topics use 55% coverage + 25% accuracy credit + 20% clarity. Accuracy credit is scaled by how much of the explanation is on-topic, so an empty or off-topic answer cannot collect points just for having no misconceptions. Custom notes use 72% coverage + 28% clarity.
  - **Custom-notes extraction** embeds each eligible sentence, scores centrality against the notes' centroid, and selects key sentences one at a time with a diversity penalty (maximal marginal relevance) so the checklist is not three rewordings of one point.
- **Fallback path:** if the model cannot load (offline first visit, worker error, timeout), marking continues with a hashed lexical embedder and reports say so. The fallback exists so a network failure degrades quality visibly instead of blocking the student or failing silently.
- **Testing and evaluation:** 65 Vitest unit tests plus a gated real-model evaluation script (details below). A GitHub Actions workflow runs tests, builds, and deploys to GitHub Pages.

### Challenges I ran into

- **Anchors versus paraphrases.** Pure keyword matching rejects correct paraphrases ("the green pigment in leaves"); pure embeddings happily credit an idea that was never actually said. The answer was to require both: anchor groups gate what was mentioned, and similarity confirms the sentence is on target. Thresholds are calibrated separately for semantic and lexical mode.
- **Misconceptions without false positives.** Early versions flagged sentences that *rejected* a myth, or flagged a correct statement that shared vocabulary with the wrong one. I added a required-ingredient gate, a "correct versus wrong" margin, and a negation guard, then wrote labelled examples for all three failure modes.
- **Custom notes with no answer key.** Curated topics have authored anchors; arbitrary pasted notes do not. I chose centrality-plus-diversity extraction and similarity-only coverage for custom notes, and I say plainly in the UI and report that accuracy is "not checked" there.
- **Making a small model feel honest.** A sentence encoder cannot reason like a teacher. Rather than hide that, the report quotes the exact evidence sentence for every credit, shows the model answer on request, and tells the student to trust their own reading of the evidence if a mark looks wrong.
- **A one-time 23 MB download inside a study tool.** The model warms up when the app opens, the chip shows real progress, and a 90-second timeout drops to visible fallback mode instead of leaving the Mark button spinning.

### Accomplishments I'm proud of

- **A complete feedback loop, not a demo of one.** A student can go from a blank page to a marked explanation, read the evidence, rewrite, and see exactly what changed between passes.
- **Three real modes of use:** eight curated topics, arbitrary pasted notes, and a visible fallback mode when the model cannot load. I tested the full path in a real browser on desktop and at a 390 px mobile viewport.
- **Marking that holds up against labelled data.** All 24 hand-labelled explanations and all 8 off-topic controls pass the real-model evaluation described below.
- **Privacy by architecture.** No backend, no accounts, no analytics, no API keys; the model runs in the tab and the only external request is the static site plus the one-time model download.
- **A distinct visual identity.** The red-pen workbook design makes a study tool feel like a marked page rather than a chat window.
- **An honest failure path.** If the model cannot load, marking still works in fallback mode and the report says exactly what changed about the mark.

### Evaluation

I treated marking quality as the core engineering problem rather than an afterthought.

**1. Unit tests (65, all passing).**
They cover sentence splitting and abbreviation handling, normalisation and stemming, keyword wildcards and anchor groups, the clarity rubric, concept coverage thresholds, misconception patterns and negation, band boundaries, pass-to-pass comparison, key-point extraction, custom-topic construction, and `localStorage` persistence. The deterministic lexical embedder makes every scoring path testable without network access.

**2. Real-model evaluation (24 labelled explanations + 8 off-topic controls).**
`npm run eval` loads the real `all-MiniLM-L6-v2` q8 model and runs it through the same `evaluateExplanation` function the app uses. The labelled set contains, for each of the eight topics:

- a **strong** answer: must cover all five ideas, trigger no misconceptions, and score at least 85;
- a **partial** answer with expected covered and missing ideas: those ideas must land in the expected status, no misconceptions may be flagged, and the score must stay below 85;
- a **misconception** answer: the labelled misconceptions must be flagged and accuracy must be penalised.

The same off-topic paragraph is then marked against every topic: it must cover no ideas, trigger no misconceptions, and score at most 30. All assertions pass. The thresholds in `calibration.ts` were tuned on these samples, separately for semantic and lexical mode.

**3. Browser QA.**
The production build was exercised in Firefox: first-run model download and caching, a photosynthesis pass 1 and pass 2 with a visible diff (62 → 66; new misconception cards, cleared and newly covered ideas), custom-note extraction and marking, history persistence across reloads, and the 390 px mobile layout. The real-model fallback path is covered by unit/evaluation tests with the lexical embedder and by the report's visible warning state.

### What I learned

- **Generating an explanation is a different skill from recognising one.** The product has to force production first and resist the urge to drop answers into the writing screen; hints are questions, while model answers stay behind a disclosure in the report.
- **Hybrid marking beats either extreme.** Embeddings catch paraphrase; authored anchors catch omission; patterns and margin checks catch misconceptions. None of the three is reliable alone for a study tool.
- **A score is only useful if it can be inspected.** Quoting the student's sentence next to each mark did more for trust than any amount of score tuning.
- **Failure states are part of the feature.** For an on-device model, the fallback path, the progress copy, and the warning in the report matter as much as the happy path.

### What's next for Teach It Back

- Expand the curated library (chemistry, history, anatomy) and let teachers add topics as data without touching the engine.
- Optional on-device speech-to-text so a student can *say* the explanation out loud, keeping the same no-upload guarantee.
- A spaced "teach it again tomorrow" queue built from missed ideas and cleared misconceptions, stored locally.
- Stronger custom-notes extraction for notes where one idea spans several sentences, and question-style hints generated for custom key points.
- A wider browser and device test matrix, and a calibrated confidence signal on each concept status.

### Built with

React 19 · TypeScript · Vite 6 · @huggingface/transformers 3.8.1 · Xenova/all-MiniLM-L6-v2 · ONNX Runtime Web · Web Workers · WebAssembly · localStorage · Vitest 4 · lucide-react · Fraunces · Figtree · JetBrains Mono · GitHub Actions · GitHub Pages

---

## Submission checklist (ConstructEd 2026)

- [x] Register on Devpost (done 25 Dec 2026, solo, rules accepted; registration id 3569049).
- [x] Project built; 65 unit tests and real-model evaluation pass; production build verified.
- [x] Firefox browser QA on desktop and 390 px mobile viewport; screenshots captured.
- [ ] Secret/PII scan of working tree and git history; repo created private and pushed.
- [ ] User final "good to go?" confirmation.
- [ ] Repo made public after rescanning; Pages enabled; workflow green; live URL verified 200.
- [ ] Devpost project page created with this copy and screenshots; live and repo links added.
- [ ] Submit to ConstructEd 2026; verify submitted state; save confirmation and URL to `D:\OpenCode\HACKATHONS\STATE.md`.
