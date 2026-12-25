import { useMemo, useState, useSyncExternalStore, type FormEvent } from "react";
import {
  ArrowRight,
  Bird,
  BookOpen,
  BrainCircuit,
  ChartScatter,
  Check,
  ChevronRight,
  Clock,
  Coins,
  Cpu,
  History,
  Leaf,
  Lightbulb,
  ListChecks,
  Loader2,
  Lock,
  NotebookPen,
  PenLine,
  Repeat2,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trash2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { SUBJECT_COLORS, TOPICS } from "../data/topics";
import type { Topic } from "../types";
import { localEmbedder, localMarker } from "../engine/embedder";
import { extractKeyPoints } from "../engine/notes";
import { buildCustomTopic } from "../engine/notes";
import type { AppData, HistoryEntry, SavedCustomNotes } from "../lib/storage";
import { timeAgo } from "../lib/storage";

const TOPIC_ICONS: Record<string, LucideIcon> = {
  photosynthesis: Leaf,
  "newtons-third-law": Rocket,
  "opportunity-cost": Coins,
  "natural-selection": Bird,
  inflation: TrendingUp,
  overfitting: BrainCircuit,
  recursion: Repeat2,
  "correlation-causation": ChartScatter,
};

function tone(topic: { id: string; subject: string; custom?: boolean }): string {
  return topic.custom ? "red" : SUBJECT_COLORS[topic.subject] ?? "sky";
}

function normalizeEditorNotes(text: string): string {
  return text.replace(/\r\n?/g, "\n").trim();
}

interface HomeProps {
  data: AppData;
  onOpenTopic: (topic: Topic) => void;
  onSaveCustomNotes: (notes: SavedCustomNotes) => void;
  onClearHistory: () => void;
  onOpenHistoryEntry: (entry: HistoryEntry) => void;
}

export function Home({ data, onOpenTopic, onSaveCustomNotes, onClearHistory, onOpenHistoryEntry }: HomeProps) {
  const [showAllHistory, setShowAllHistory] = useState(false);
  const history = showAllHistory ? data.history : data.history.slice(0, 5);

  return (
    <main id="main" className="home">
      <Hero />

      <section className="how" aria-labelledby="how-title">
        <div className="section-head">
          <span className="eyebrow">The method</span>
          <h2 id="how-title">Three passes, the way a good tutor would run them.</h2>
        </div>
        <ol className="how-grid">
          <li className="how-step">
            <span className="step-num">01</span>
            <PenLine size={22} aria-hidden="true" />
            <h3>Explain it, don't recite it</h3>
            <p>
              Pick a topic or paste your own notes. Write it the way you'd say it to a curious classmate — no peeking
              until you've tried.
            </p>
          </li>
          <li className="how-step">
            <span className="step-num">02</span>
            <Cpu size={22} aria-hidden="true" />
            <h3>The marker reads for ideas</h3>
            <p>
              An on-device sentence model compares your words with each key idea and catches common misconceptions —
              not just exact keywords.
            </p>
          </li>
          <li className="how-step">
            <span className="step-num">03</span>
            <NotebookPen size={22} aria-hidden="true" />
            <h3>Patch the gaps, then teach it back</h3>
            <p>
              You get a margin mark, the exact sentence behind it, and one thing to fix. Rewrite and watch your score
              move.
            </p>
          </li>
        </ol>
      </section>

      <section className="topics" aria-labelledby="topics-title">
        <div className="section-head">
          <span className="eyebrow">Pick a topic</span>
          <h2 id="topics-title">Something you're actually studying.</h2>
          <p className="section-sub">
            Eight concepts students often get half-right, chosen because each one has a classic misconception hiding
            inside it.
          </p>
        </div>
        <div className="topic-grid">
          {TOPICS.map((topic) => (
            <TopicCard key={topic.id} topic={topic} onOpen={() => onOpenTopic(topic)} />
          ))}
        </div>
      </section>

      <CustomNotes data={data} onSave={onSaveCustomNotes} onOpen={onOpenTopic} />

      {data.history.length > 0 && (
        <section className="recent" aria-labelledby="recent-title">
          <div className="recent-head">
            <div>
              <span className="eyebrow">
                <History size={13} aria-hidden="true" /> Your practice
              </span>
              <h2 id="recent-title">Recent marks</h2>
            </div>
            <button
              type="button"
              className="btn btn-quiet btn-small"
              onClick={() => {
                if (window.confirm("Clear your practice history from this browser? This can't be undone.")) {
                  onClearHistory();
                }
              }}
            >
              <Trash2 size={14} aria-hidden="true" /> Clear history
            </button>
          </div>
          <ul className="history-list">
            {history.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  className={`history-row tone-${tone({ id: entry.topicId, subject: entry.subject, custom: entry.custom })}`}
                  onClick={() => onOpenHistoryEntry(entry)}
                  title="Try this topic again"
                >
                  <span className="history-score">{entry.composite}</span>
                  <span className="history-main">
                    <span className="history-title">{entry.topicTitle}</span>
                    <span className="history-meta">
                      {entry.subject} · {entry.band} · {timeAgo(entry.at)}
                    </span>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {data.history.length > 5 && (
            <button type="button" className="btn btn-quiet btn-small" onClick={() => setShowAllHistory((v) => !v)}>
              {showAllHistory ? "Show fewer" : `Show all ${data.history.length}`}
            </button>
          )}
        </section>
      )}

      <section className="promise" aria-label="How your data is handled">
        <div className="promise-item">
          <ShieldCheck size={20} aria-hidden="true" />
          <div>
            <h3>Your writing never leaves this browser.</h3>
            <p>
              The sentence model runs in your browser through WebAssembly. There is no backend, no account and no
              upload.
            </p>
          </div>
        </div>
        <div className="promise-item">
          <Lock size={20} aria-hidden="true" />
          <div>
            <h3>One-time 23 MB download.</h3>
            <p>
              The model is fetched once from Hugging Face and cached by your browser. If it can't load, marking falls
              back to plain vocabulary matching.
            </p>
          </div>
        </div>
        <div className="promise-item">
          <Users size={20} aria-hidden="true" />
          <div>
            <h3>Built to be marked, not graded.</h3>
            <p>
              Treat the mark as a mirror, not a verdict. If a mark looks wrong, read the evidence sentence — your
              words are on the page.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <span className="eyebrow">
          <Sparkles size={13} aria-hidden="true" /> Study method · Explain it back
        </span>
        <h1 id="hero-title">
          If you can't explain it simply,
          <em> you don't know it yet.</em>
        </h1>
        <p className="hero-lede">
          Teach It Back marks your own explanation of a concept like a patient tutor with a red pen: which ideas you
          actually hit, which common misconception slipped in, and exactly what to fix on the next pass.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#topics-title">
            Pick a topic <ArrowRight size={17} aria-hidden="true" />
          </a>
          <a className="btn btn-ghost" href="#custom-title">
            <NotebookPen size={17} aria-hidden="true" /> Paste your own notes
          </a>
        </div>
        <ul className="hero-facts" aria-label="At a glance">
          <li>
            <Check size={14} aria-hidden="true" /> Marked on your device
          </li>
          <li>
            <Check size={14} aria-hidden="true" /> No account needed
          </li>
          <li>
            <Check size={14} aria-hidden="true" /> Nothing you type is uploaded
          </li>
        </ul>
      </div>

      <figure className="hero-paper" aria-hidden="true">
        <div className="paper-sheet">
          <span className="paper-tape" />
          <div className="paper-meta">
            <span>BIOLOGY · PHOTOSYNTHESIS</span>
            <span>PASS 2 / 3</span>
          </div>
          <p className="paper-prompt">Explain photosynthesis in your own words.</p>
          <div className="paper-lines">
            <p className="is-marked-good">
              A plant makes its own food inside the chloroplasts of its leaf cells.
              <span className="pen-tick">✓</span>
            </p>
            <p className="is-marked-partial">
              It takes in carbon dioxide, water and sunlight.
              <span className="pen-note">inputs — half there</span>
            </p>
            <p className="is-marked-wrong">
              The oxygen it lets out comes from the carbon dioxide.
              <span className="pen-note">✗ no — it comes from splitting water</span>
            </p>
            <p className="is-marked-good">
              The sugar it builds stores energy that feeds the plant and the animals that eat it.
              <span className="pen-tick">✓</span>
            </p>
            <p className="paper-ghost">…the rest is still missing: where does the energy go?</p>
          </div>
        </div>
        <div className="hero-stamp">
          <span className="stamp-score">82</span>
          <span className="stamp-line" />
          <span className="stamp-band">Solid — one more pass</span>
        </div>
      </figure>
    </section>
  );
}

function TopicCard({ topic, onOpen }: { topic: Topic; onOpen: () => void }) {
  const Icon = TOPIC_ICONS[topic.id] ?? BookOpen;
  const ideas = topic.concepts.length;
  return (
    <article className={`topic-card tone-${tone(topic)}`}>
      <button type="button" className="topic-hit" onClick={onOpen} aria-label={`Explain ${topic.title} in your own words`}>
        <span className="topic-top">
          <span className="topic-icon">
            <Icon size={20} aria-hidden="true" />
          </span>
          <span className="topic-subject">{topic.subject}</span>
        </span>
        <span className="topic-title">{topic.title}</span>
        <span className="topic-tagline">{topic.tagline}</span>
        <span className="topic-foot">
          <span className="topic-count">
            <ListChecks size={14} aria-hidden="true" /> {ideas} ideas to hit
          </span>
          <span className="topic-go">
            Explain <ArrowRight size={15} aria-hidden="true" />
          </span>
        </span>
      </button>
    </article>
  );
}

interface CustomNotesProps {
  data: AppData;
  onSave: (notes: SavedCustomNotes) => void;
  onOpen: (topic: Topic) => void;
}

function CustomNotes({ data, onSave, onOpen }: CustomNotesProps) {
  const saved = data.customNotes;
  const [notes, setNotes] = useState(saved?.notes ?? "");
  const [keyPoints, setKeyPoints] = useState<string[]>(saved?.keyPoints ?? []);
  const [extractedFrom, setExtractedFrom] = useState(saved?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const model = useSyncExternalStore(localMarker.subscribe, localMarker.getSnapshot, localMarker.getSnapshot);

  const clean = normalizeEditorNotes(notes);
  const stale = keyPoints.length > 0 && extractedFrom !== clean;
  const customTopic = useMemo(() => buildCustomTopic(extractedFrom, keyPoints), [extractedFrom, keyPoints]);

  async function handleExtract(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      localMarker.warmUp();
      const result = await extractKeyPoints(clean, localEmbedder);
      if (result.error) {
        setError(result.error);
        setKeyPoints([]);
      } else {
        setKeyPoints(result.keyPoints);
        setExtractedFrom(clean);
        setNotes(clean);
        onSave({ notes: clean, keyPoints: result.keyPoints });
      }
    } catch {
      setError("Something went wrong while reading your notes. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="custom" id="custom-title" aria-labelledby="custom-heading">
      <div className="custom-copy">
        <span className="eyebrow">
          <NotebookPen size={13} aria-hidden="true" /> Your own material
        </span>
        <h2 id="custom-heading">Studying something else? Paste your notes.</h2>
        <p>
          Drop in a few sentences of notes from a textbook, lecture or video. On-device extraction picks out the key
          ideas, turns them into a checklist, and marks your explanation against them — no quiz needed.
        </p>
        <ul className="custom-points">
          <li>
            <Check size={15} aria-hidden="true" /> Paste at least two complete sentences (80+ characters).
          </li>
          <li>
            <Check size={15} aria-hidden="true" /> We pull out 2–5 of the most central ideas.
          </li>
          <li>
            <Check size={15} aria-hidden="true" /> Notes stay in your browser, saved only on this device.
          </li>
        </ul>
        <p className="custom-note">
          <InfoIcon /> Custom notes are marked on coverage and clarity. Curated topics also check for classic
          misconceptions.
        </p>
      </div>

      <div className="custom-workbench">
        <form onSubmit={handleExtract} className="custom-form">
          <label htmlFor="custom-notes" className="field-label">
            Your notes
          </label>
          <textarea
            id="custom-notes"
            className="notes-input"
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              if (error) setError(null);
            }}
            rows={7}
            placeholder="Paste your notes here. For example: “Photosynthesis happens in the chloroplasts of plant cells. Chlorophyll absorbs light energy. Plants take in carbon dioxide and water and make glucose…”"
            spellCheck={false}
          />
          <div className="custom-form-row">
            <span className="field-hint">
              {busy && model.status === "loading" && model.pct > 0
                ? `Warming up the on-device model… ${model.pct}%`
                : busy
                  ? "Reading your notes on-device…"
                  : `${clean.length} characters`}
            </span>
            <button type="submit" className="btn btn-dark" disabled={busy || clean.length < 80}>
              {busy ? (
                <>
                  <Loader2 size={16} className="spin" aria-hidden="true" /> Pulling out key ideas…
                </>
              ) : (
                <>
                  <Sparkles size={16} aria-hidden="true" /> Pull out the key ideas
                </>
              )}
            </button>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </form>

        {keyPoints.length > 0 && (
          <div className={`keypoints ${stale ? "is-stale" : ""}`}>
            <div className="keypoints-head">
              <h3>
                <Lightbulb size={16} aria-hidden="true" /> We found {keyPoints.length} key idea
                {keyPoints.length === 1 ? "" : "s"}
              </h3>
              <span className="keypoints-saved">{stale ? "Notes changed — extract again" : "Saved on this device"}</span>
            </div>
            <ol className="keypoints-list">
              {keyPoints.map((point, i) => (
                <li key={i}>{point}</li>
              ))}
            </ol>
            <button
              type="button"
              className="btn btn-primary"
              disabled={stale}
              onClick={() => onOpen(customTopic)}
            >
              Explain these {keyPoints.length} ideas <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function InfoIcon() {
  return (
    <span className="info-dot" aria-hidden="true">
      i
    </span>
  );
}

/** Compact preview used in the footer of the home page. */
export function HomeFooter() {
  return (
    <footer className="site-footer">
      <div>
        <span className="footer-mark">Teach It Back</span>
        <p>
          A Feynman-style marker that runs entirely in your browser. Built for ConstructEd 2026. Marks are study
          guidance, not grades.
        </p>
      </div>
      <div className="footer-meta">
        <span>
          <Cpu size={13} aria-hidden="true" /> all-MiniLM-L6-v2 · q8
        </span>
        <span>
          <Clock size={13} aria-hidden="true" /> ~1 s per mark after first load
        </span>
      </div>
    </footer>
  );
}
