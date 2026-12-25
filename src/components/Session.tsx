import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  ListChecks,
  Loader2,
  PenLine,
  RotateCcw,
} from "lucide-react";
import { SUBJECT_COLORS } from "../data/topics";
import type { Evaluation, Topic } from "../types";
import { localEmbedder, localMarker } from "../engine/embedder";
import { evaluateExplanation, isLongEnough, MIN_WORDS } from "../engine/evaluate";
import { words } from "../engine/text";
import { ModelChip } from "./ModelChip";
import { Report } from "./Report";

interface SessionProps {
  topic: Topic;
  onExit: () => void;
  onMarked: (evaluation: Evaluation, explanation: string, passNumber: number) => void;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

export function Session({ topic, onExit, onMarked }: SessionProps) {
  const [stage, setStage] = useState<"write" | "report">("write");
  const [text, setText] = useState("");
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [peekOpen, setPeekOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const model = useSyncExternalStore(localMarker.subscribe, localMarker.getSnapshot, localMarker.getSnapshot);

  const wordCount = useMemo(() => words(text).length, [text]);
  const enough = isLongEnough(text);
  const previous = evaluations.length > 0 ? evaluations[evaluations.length - 1] : null;
  const passNumber = evaluations.length + 1;

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  async function handleMark() {
    const clean = text.trim();
    if (busy || !isLongEnough(clean)) return;
    setBusy(true);
    setError(null);
    try {
      localMarker.warmUp();
      const evaluation = await evaluateExplanation(topic, clean, localEmbedder);
      const nextPass = evaluations.length + 1;
      setEvaluations((prev) => [...prev, evaluation]);
      onMarked(evaluation, clean, nextPass);
      setStage("report");
      scrollToTop();
    } catch (err) {
      const detail = err instanceof Error && err.message ? err.message : "";
      setError(
        detail
          ? `The marker couldn't finish (${detail}). Your draft is safe — try again.`
          : "The marker couldn't finish. Your draft is safe — try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  function handleRetry() {
    setStage("write");
    setError(null);
    setPeekOpen(false);
    scrollToTop();
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  const isCustom = Boolean(topic.custom);

  return (
    <main id="main" className="session" ref={topRef}>
      <div className="session-bar">
        <button type="button" className="crumb-back" onClick={onExit}>
          <ArrowLeft size={16} aria-hidden="true" /> All topics
        </button>
        <span className={`session-tag tone-${isCustom ? "red" : SUBJECT_COLORS[topic.subject] ?? "sky"}`}>
          {isCustom ? "Your notes" : topic.subject}
          <span className="session-tag-sep">/</span>
          {topic.title}
        </span>
        <ModelChip compact />
      </div>

      {stage === "write" && (
        <div className="write-stage">
          <header className="write-head">
            <span className="eyebrow">
              <PenLine size={13} aria-hidden="true" /> Pass {passNumber} · Your turn
            </span>
            <h1>
              {isCustom ? (
                <>
                  Explain your notes <em>in your own words.</em>
                </>
              ) : (
                <>
                  What is <em>{topic.title}</em>, really?
                </>
              )}
            </h1>
            <p>
              {isCustom
                ? "Teach the key ideas from your notes as if a classmate missed the lecture. No notes on screen — just what you actually understand."
                : `Write it the way you'd teach a curious classmate who has never heard of ${topic.title}. No notes, no jargon you can't unpack.`}
            </p>
          </header>

          <div className="write-grid">
            <div className="write-main">
              {previous && (
                <div className="retry-brief" role="status">
                  <div className="retry-brief-head">
                    <span className="retry-badge">
                      <RotateCcw size={13} aria-hidden="true" /> Last pass: {previous.composite}/100
                    </span>
                    <span className="retry-band">{previous.band}</span>
                  </div>
                  <p className="retry-brief-title">Carry these fixes into this pass:</p>
                  <ul>
                    {previous.nextSteps.slice(0, 3).map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="paper-card">
                <label htmlFor="explanation" className="paper-label">
                  <span>Your explanation</span>
                  <span className="paper-label-hint">From memory, in your own words</span>
                </label>
                <textarea
                  id="explanation"
                  ref={textareaRef}
                  className="explanation-input"
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    if (error) setError(null);
                  }}
                  spellCheck
                  autoCapitalize="sentences"
                  aria-describedby="word-help"
                  placeholder={
                    isCustom
                      ? "Start with the first key idea, then the next. Explain each one as if your classmate has never seen it…"
                      : "Start with what it is. Then how or why it happens. Then an example, or a comparison to something ordinary…"
                  }
                />
                <div className="paper-foot">
                  <div className="paper-meta-live">
                    <span id="word-help" className={`word-count ${enough ? "is-ready" : ""}`} aria-live="polite">
                      {wordCount} word{wordCount === 1 ? "" : "s"}
                      {enough ? (
                        <>
                          {" "}
                          <Check size={13} aria-hidden="true" /> ready to mark
                        </>
                      ) : (
                        <> · {Math.max(0, MIN_WORDS - wordCount)} more to go</>
                      )}
                    </span>
                    {text.length > 0 && !busy && (
                      <button
                        type="button"
                        className="btn btn-quiet btn-small"
                        onClick={() => {
                          setText("");
                          setError(null);
                          textareaRef.current?.focus();
                        }}
                      >
                        Clear draft
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-large"
                    onClick={handleMark}
                    disabled={!enough || busy}
                  >
                    {busy ? (
                      <>
                        <Loader2 size={17} className="spin" aria-hidden="true" />
                        {model.status === "loading" ? "Warming up & marking…" : "Marking on-device…"}
                      </>
                    ) : (
                      <>
                        <PenLine size={17} aria-hidden="true" /> Mark my explanation
                      </>
                    )}
                  </button>
                </div>

                {busy && model.status === "loading" && (
                  <p className="busy-hint" role="status">
                    {model.pct > 0
                      ? `Downloading the 23 MB sentence model once — ${model.pct}%. Your mark appears the moment it's ready.`
                      : "Starting the on-device sentence model — first run downloads 23 MB once."}
                  </p>
                )}
                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <p className="paper-privacy">
                  Marking runs inside this tab. Nothing you write is sent to a server.
                </p>
              </div>

              <p className="write-footnote">
                Tip: short sentences beat long ones. If you can't say it without a textbook phrase, you haven't found
                the plain version yet.
              </p>
            </div>

            <aside className="side-col" aria-label="Writing aids">
              <section className="checklist-card">
                <div className="checklist-head">
                  <h2>
                    <ListChecks size={18} aria-hidden="true" /> Ideas to hit
                  </h2>
                  <span className="checklist-count">{topic.concepts.length}</span>
                </div>
                <p className="card-sub">
                  Questions to keep in mind — not answers. The report tells you which ones actually landed.
                </p>
                <ol className="checklist">
                  {topic.concepts.map((concept, i) => (
                    <li key={concept.id}>
                      <span className="idea-num">{i + 1}</span>
                      <div>
                        <b>{concept.label}</b>
                        <p>{concept.hint}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className={`peek-card ${peekOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  className="peek-toggle"
                  aria-expanded={peekOpen}
                  onClick={() => setPeekOpen((v) => !v)}
                >
                  <span>
                    {peekOpen ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                    {isCustom ? "Peek at your notes" : "Peek at the notes"}
                  </span>
                  <ChevronDown size={16} aria-hidden="true" className="peek-chevron" />
                </button>
                {peekOpen && (
                  <div className="peek-body">
                    {isCustom ? (
                      <p className="peek-notes">{topic.notes}</p>
                    ) : (
                      <ul className="peek-lesson">
                        {topic.lesson.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                <p className="peek-warn">
                  <BookOpen size={13} aria-hidden="true" />
                  {peekOpen
                    ? "Now close it and say it your own way — copying the notes earns nothing."
                    : "Try from memory first. Peeking makes the mark less honest."}
                </p>
              </section>
            </aside>
          </div>
        </div>
      )}

      {stage === "report" && previous && (
        <Report
          topic={topic}
          evaluation={previous}
          previous={evaluations.length > 1 ? evaluations[evaluations.length - 2] : null}
          passNumber={evaluations.length}
          passHistory={evaluations}
          onRetry={handleRetry}
          onExit={onExit}
        />
      )}
    </main>
  );
}
