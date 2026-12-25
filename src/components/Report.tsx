import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Lightbulb,
  Minus,
  PenLine,
  Quote,
  RotateCcw,
  Sparkles,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { ConceptStatus, ConceptResult, Evaluation, MisconceptionHit, Topic } from "../types";
import { compareAttempts } from "../engine/compare";
import { ScoreRing } from "./ScoreRing";

interface ReportProps {
  topic: Topic;
  evaluation: Evaluation;
  previous: Evaluation | null;
  passNumber: number;
  passHistory: Evaluation[];
  onRetry: () => void;
  onExit: () => void;
}

const BAND_BLURB: Record<Evaluation["band"], string> = {
  "Teach it to the class":
    "You could teach this tomorrow. Try it again from memory, or say it out loud to someone who hasn't seen it.",
  "Solid — one more pass":
    "The core is there. Patch the gaps below and run it once more — this is where it clicks.",
  "Getting warm": "You've got pieces of it. Use the nudges below to rebuild the explanation in order.",
  "Gaps found — that's the point": "This is the useful part: the report shows exactly what to learn next.",
};

const STATUS_META: Record<ConceptStatus, { label: string; icon: LucideIcon }> = {
  covered: { label: "Covered", icon: CheckCircle2 },
  partial: { label: "Half there", icon: Minus },
  missing: { label: "Missing", icon: Circle },
};

export function Report({ topic, evaluation, previous, passNumber, passHistory, onRetry, onExit }: ReportProps) {
  const diff = previous ? compareAttempts(previous, evaluation) : null;
  const covered = evaluation.concepts.filter((c) => c.status === "covered").length;
  const partial = evaluation.concepts.filter((c) => c.status === "partial").length;
  const total = evaluation.concepts.length;

  return (
    <div className="report" aria-live="polite">
      {evaluation.mode === "lexical" && (
        <div className="notice notice-warn" role="status">
          <AlertTriangle size={17} aria-hidden="true" />
          <p>
            <strong>Vocabulary fallback was used.</strong> The sentence model wasn't available, so this mark only
            catches shared words, not paraphrases. Reconnect and reload for a sharper mark.
          </p>
        </div>
      )}

      <section className="mark-card" aria-labelledby="mark-title">
        <div className="mark-top">
          <div>
            <span className="eyebrow">
              <PenLine size={13} aria-hidden="true" /> Pass {passNumber} · {evaluation.custom ? "Your notes" : evaluation.subject}
            </span>
            <h2 id="mark-title" className="band-title">
              {evaluation.band}
            </h2>
            <p className="band-blurb">{BAND_BLURB[evaluation.band]}</p>
          </div>
          <ScoreRing score={evaluation.composite} />
        </div>

        <div className="mark-stats">
          <StatMeter label="Concept coverage" value={evaluation.coverage} detail={`${covered} covered · ${partial} half there · ${total - covered - partial} missing`} tone="ink" />
          {evaluation.accuracy !== null ? (
            <StatMeter
              label="Accuracy"
              value={evaluation.accuracy}
              detail={
                evaluation.misconceptions.length
                  ? `${evaluation.misconceptions.length} red-pen correction${evaluation.misconceptions.length === 1 ? "" : "s"}`
                  : "No misconceptions caught"
              }
              tone={evaluation.accuracy >= 100 ? "sage" : "red"}
            />
          ) : (
            <div className="stat is-muted">
              <div className="stat-head">
                <span className="stat-label">Accuracy</span>
                <span className="stat-value">Not checked</span>
              </div>
              <div className="meter" aria-hidden="true">
                <span className="meter-fill" style={{ width: "0%" }} />
              </div>
              <p className="stat-detail">Custom notes have no misconception list — coverage and clarity decide the mark.</p>
            </div>
          )}
          <StatMeter label="Clarity" value={evaluation.clarity.score} detail={`${evaluation.clarity.wordCount} words · ${evaluation.clarity.sentenceCount} sentence${evaluation.clarity.sentenceCount === 1 ? "" : "s"}`} tone="blue" />
        </div>

        {diff && (
          <div className="diff-card">
            <div className="diff-head">
              <span className="diff-badge">
                {diff.scoreDelta > 0 ? "+" : ""}
                {diff.scoreDelta} pts
              </span>
              <h3>Since your last pass</h3>
              {passHistory.length > 1 && (
                <div className="pass-strip" aria-label="Score by pass">
                  {passHistory.map((p, i) => (
                    <span key={i} className={i === passHistory.length - 1 ? "is-current" : ""}>
                      {i > 0 && <ArrowRight size={11} aria-hidden="true" />}
                      <b>{p.composite}</b>
                    </span>
                  ))}
                </div>
              )}
            </div>
            {diff.newlyCovered.length + diff.improved.length + diff.slipped.length + diff.fixedMisconceptions.length + diff.newMisconceptions.length === 0 ? (
              <p className="diff-empty">Same ideas covered as last time — keep an eye on the next steps below.</p>
            ) : (
              <ul className="diff-list">
                {diff.newlyCovered.map((label) => (
                  <li key={`nc-${label}`} className="diff-good">
                    <Check size={14} aria-hidden="true" /> Now covered: <b>{label}</b>
                  </li>
                ))}
                {diff.improved.map((label) => (
                  <li key={`im-${label}`} className="diff-good">
                    <Minus size={14} aria-hidden="true" /> Getting closer: <b>{label}</b>
                  </li>
                ))}
                {diff.fixedMisconceptions.map((label) => (
                  <li key={`fx-${label}`} className="diff-good">
                    <Check size={14} aria-hidden="true" /> Red-pen fix cleared: <b>{label}</b>
                  </li>
                ))}
                {diff.slipped.map((label) => (
                  <li key={`sl-${label}`} className="diff-bad">
                    <AlertTriangle size={14} aria-hidden="true" /> Slipped: <b>{label}</b>
                  </li>
                ))}
                {diff.newMisconceptions.map((label) => (
                  <li key={`nm-${label}`} className="diff-bad">
                    <AlertTriangle size={14} aria-hidden="true" /> New correction: <b>{label}</b>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className="report-block" aria-labelledby="ideas-title">
        <div className="block-head">
          <div>
            <span className="eyebrow">Idea by idea</span>
            <h2 id="ideas-title">What the marker saw in your words</h2>
          </div>
          <p className="block-note">
            Every mark points at a sentence you wrote. If one looks wrong, read the evidence and judge for yourself.
          </p>
        </div>
        <ol className="concept-list">
          {evaluation.concepts.map((result, i) => (
            <ConceptRow key={result.concept.id} result={result} index={i + 1} />
          ))}
        </ol>
      </section>

      {!evaluation.custom && (
        <section className="report-block" aria-labelledby="redpen-title">
          <div className="block-head">
            <div>
              <span className="eyebrow eyebrow-red">Red-pen notes</span>
              <h2 id="redpen-title">
                {evaluation.misconceptions.length
                  ? `${evaluation.misconceptions.length} misconception${evaluation.misconceptions.length === 1 ? "" : "s"} to unlearn`
                  : "No misconceptions caught"}
              </h2>
            </div>
            <p className="block-note">
              These are common wrong ideas the topic list watches for. Saying the correct idea in your own words is
              never flagged.
            </p>
          </div>
          {evaluation.misconceptions.length === 0 ? (
            <div className="redpen-clear">
              <CheckCircle2 size={20} aria-hidden="true" />
              <p>
                Nothing you wrote matched a known wrong idea{topic.id === "custom" ? "" : ` for ${topic.title}`}. That's
                a real win — misconceptions are the hardest thing to mark yourself.
              </p>
            </div>
          ) : (
            <div className="misconception-list">
              {evaluation.misconceptions.map((hit) => (
                <MisconceptionCard key={hit.misconception.id} hit={hit} />
              ))}
            </div>
          )}
        </section>
      )}

      <section className="report-block clarity-block" aria-labelledby="clarity-title">
        <div className="block-head">
          <div>
            <span className="eyebrow">Clarity check</span>
            <h2 id="clarity-title">Could a curious 12-year-old follow it?</h2>
          </div>
          <p className="block-note">Sentence length, heavy words, causes and something concrete to picture.</p>
        </div>
        <div className="clarity-grid">
          <div className="clarity-score">
            <div className="clarity-number">
              {evaluation.clarity.score}
              <small>/ 100</small>
            </div>
            <div className="meter" aria-hidden="true">
              <span className="meter-fill tone-blue" style={{ width: `${evaluation.clarity.score}%` }} />
            </div>
            <dl className="clarity-facts">
              <div>
                <dt>Avg. sentence</dt>
                <dd>{evaluation.clarity.avgSentenceLength} words</dd>
              </div>
              <div>
                <dt>“Because” / cause words</dt>
                <dd>
                  {evaluation.clarity.hasReasoning ? (
                    <span className="fact-yes">{evaluation.clarity.reasoningExamples.slice(0, 3).join(", ")}</span>
                  ) : (
                    <span className="fact-no">none yet</span>
                  )}
                </dd>
              </div>
              <div>
                <dt>Something concrete</dt>
                <dd>
                  {evaluation.clarity.hasExample ? (
                    <span className="fact-yes">{evaluation.clarity.exampleCues.slice(0, 3).join(", ")}</span>
                  ) : (
                    <span className="fact-no">none yet</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>
          <ul className="clarity-tips">
            {evaluation.clarity.tips.map((tip, i) => (
              <li key={i}>
                {evaluation.clarity.score >= 88 && !evaluation.clarity.hasReasoning ? (
                  <Lightbulb size={16} aria-hidden="true" />
                ) : (
                  <PenLine size={16} aria-hidden="true" />
                )}
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="next-pass" aria-labelledby="next-title">
        <div className="next-copy">
          <span className="eyebrow eyebrow-light">
            <Sparkles size={13} aria-hidden="true" /> Your next pass
          </span>
          <h2 id="next-title">
            {Math.min(5, evaluation.nextSteps.length) === 1
              ? "Fix this one thing, then teach it back."
              : `Fix these ${Math.min(5, evaluation.nextSteps.length)} things, then teach it back.`}
          </h2>
          <ol className="next-list">
            {evaluation.nextSteps.map((step, i) => (
              <li key={i}>
                <span>{i + 1}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="next-actions">
          <button type="button" className="btn btn-primary btn-large" onClick={onRetry}>
            <RotateCcw size={17} aria-hidden="true" /> Rewrite & try again
          </button>
          <p className="next-hint">Your draft is kept. Close the report, patch the gaps, and check it again.</p>
          <button type="button" className="btn btn-ghost-light" onClick={onExit}>
            <ArrowLeft size={16} aria-hidden="true" /> Back to topics
          </button>
        </div>
      </section>
    </div>
  );
}

function StatMeter({
  label,
  value,
  detail,
  tone,
}: {
  label: string;
  value: number;
  detail: string;
  tone: "ink" | "sage" | "red" | "blue";
}) {
  return (
    <div className={`stat tone-${tone}`}>
      <div className="stat-head">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}%</span>
      </div>
      <div className="meter" aria-hidden="true">
        <span className="meter-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
      <p className="stat-detail">{detail}</p>
    </div>
  );
}

function ConceptRow({ result, index }: { result: ConceptResult; index: number }) {
  const meta = STATUS_META[result.status];
  const Icon = meta.icon;
  return (
    <li className={`concept-row is-${result.status}`}>
      <div className="concept-index">{String(index).padStart(2, "0")}</div>
      <div className="concept-body">
        <div className="concept-head">
          <h3>{result.concept.label}</h3>
          <span className={`status-pill is-${result.status}`}>
            <Icon size={14} aria-hidden="true" /> {meta.label}
          </span>
        </div>

        {result.status === "covered" && result.evidence && (
          <blockquote className="evidence">
            <Quote size={15} aria-hidden="true" />
            <p>{result.evidence}</p>
          </blockquote>
        )}

        {result.status === "partial" && (
          <>
            {result.evidence && (
              <blockquote className="evidence is-partial">
                <Quote size={15} aria-hidden="true" />
                <p>{result.evidence}</p>
              </blockquote>
            )}
            <p className="concept-nudge">
              <strong>What's missing:</strong> {result.concept.hint}
            </p>
          </>
        )}

        {result.status === "missing" && (
          <p className="concept-nudge">
            <strong>Add this:</strong> {result.concept.hint}
          </p>
        )}

        {result.keywordHits.length > 0 && (
          <div className="keyword-hits" aria-label="Topic words found in your explanation">
            <span>Topic words you used:</span>
            {result.keywordHits.map((k) => (
              <code key={k}>{k}</code>
            ))}
          </div>
        )}

        <details className="model-answer">
          <summary>
            <ChevronDown size={15} aria-hidden="true" /> Show a model answer
          </summary>
          <p>{result.concept.ideal}</p>
        </details>
      </div>
    </li>
  );
}

function MisconceptionCard({ hit }: { hit: MisconceptionHit }) {
  return (
    <article className="misconception-card">
      <div className="mis-head">
        <span className="mis-mark">
          <XCircle size={15} aria-hidden="true" /> Wrong idea
        </span>
        <h3>{hit.misconception.label}</h3>
      </div>
      <blockquote className="mis-evidence">
        <span className="mis-label">You wrote</span>
        <p>“{hit.evidence}”</p>
      </blockquote>
      <div className="mis-fix">
        <span className="mis-label">
          <Check size={14} aria-hidden="true" /> Say it like this instead
        </span>
        <p>{hit.misconception.correction}</p>
      </div>
    </article>
  );
}
