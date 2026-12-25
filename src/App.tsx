import { useCallback, useEffect, useState } from "react";
import { BookOpen, PenLine } from "lucide-react";
import { Home, HomeFooter } from "./components/Home";
import { ModelChip } from "./components/ModelChip";
import { Session } from "./components/Session";
import { topicById } from "./data/topics";
import { localMarker } from "./engine/embedder";
import { buildCustomTopic } from "./engine/notes";
import type { Evaluation, Topic } from "./types";
import {
  addEntry,
  clearHistory,
  loadData,
  makeEntry,
  saveData,
  type AppData,
  type HistoryEntry,
  type SavedCustomNotes,
} from "./lib/storage";

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [topic, setTopic] = useState<Topic | null>(null);

  // Start fetching the sentence model as soon as the app opens so it is often
  // ready before the student finishes writing.
  useEffect(() => {
    localMarker.warmUp();
  }, []);

  useEffect(() => {
    document.title = topic ? `${topic.title} · Teach It Back` : "Teach It Back — explain it to prove you know it";
  }, [topic]);

  const openTopic = useCallback((next: Topic) => {
    setTopic(next);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const exitToHome = useCallback(() => {
    setTopic(null);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const handleMarked = useCallback(
    (evaluation: Evaluation, explanation: string, passNumber: number) => {
      const entry = makeEntry(evaluation, explanation, passNumber);
      setData((prev) => {
        const next = addEntry(prev, entry);
        saveData(next);
        return next;
      });
    },
    [],
  );

  const handleSaveCustomNotes = useCallback(
    (notes: SavedCustomNotes) => {
      setData((prev) => {
        const next: AppData = { ...prev, customNotes: notes };
        saveData(next);
        return next;
      });
    },
    [],
  );

  const handleClearHistory = useCallback(() => {
    setData((prev) => {
      const next = clearHistory(prev);
      saveData(next);
      return next;
    });
  }, []);

  const handleOpenHistoryEntry = useCallback(
    (entry: HistoryEntry) => {
      if (entry.custom) {
        if (!data.customNotes) return;
        openTopic(buildCustomTopic(data.customNotes.notes, data.customNotes.keyPoints));
        return;
      }
      const found = topicById(entry.topicId);
      if (found) openTopic(found);
    },
    [data.customNotes, openTopic],
  );

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="header-inner">
          <button type="button" className="brand" onClick={exitToHome} aria-label="Teach It Back — home">
            <span className="brand-mark" aria-hidden="true">
              <PenLine size={17} strokeWidth={2.4} />
            </span>
            <span className="brand-name">
              Teach <em>It Back</em>
            </span>
          </button>

          <nav className="site-nav" aria-label="Primary">
            {topic ? (
              <span className="nav-context">
                <BookOpen size={15} aria-hidden="true" /> {topic.custom ? "Your notes" : topic.subject}
              </span>
            ) : (
              <>
                <a href="#how-title">Method</a>
                <a href="#topics-title">Topics</a>
                <a href="#custom-title">Your notes</a>
              </>
            )}
          </nav>

          <div className="header-chip">
            <ModelChip />
          </div>
        </div>
      </header>

      {topic ? (
        <Session
          key={`${topic.id}:${topic.notes?.length ?? 0}:${topic.concepts.length}`}
          topic={topic}
          onExit={exitToHome}
          onMarked={handleMarked}
        />
      ) : (
        <>
          <Home
            data={data}
            onOpenTopic={openTopic}
            onSaveCustomNotes={handleSaveCustomNotes}
            onClearHistory={handleClearHistory}
            onOpenHistoryEntry={handleOpenHistoryEntry}
          />
          <HomeFooter />
        </>
      )}
    </div>
  );
}
