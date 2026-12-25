import { useSyncExternalStore } from "react";
import { Cpu, Loader2, WifiOff } from "lucide-react";
import { localMarker } from "../engine/embedder";

function ChipText({ short, long }: { short: string; long: string }) {
  return (
    <>
      <span className="chip-long">{long}</span>
      <span className="chip-short">{short}</span>
    </>
  );
}

/**
 * Honest little status pill: tells the student whether the on-device model is
 * ready, still downloading once, or whether marking has fallen back to plain
 * vocabulary matching (e.g. offline on a first visit).
 */
export function ModelChip({ compact = false }: { compact?: boolean }) {
  const state = useSyncExternalStore(localMarker.subscribe, localMarker.getSnapshot, localMarker.getSnapshot);

  if (state.status === "ready") {
    return (
      <span
        className="model-chip is-ready"
        title="all-MiniLM-L6-v2 runs in a Web Worker on this device. Your writing never leaves the browser."
      >
        <Cpu size={13} aria-hidden="true" />
        {compact ? "On-device AI ready" : <ChipText short="AI ready" long="On-device AI ready · 23 MB cached" />}
      </span>
    );
  }
  if (state.status === "fallback") {
    return (
      <span
        className="model-chip is-fallback"
        title="The sentence model couldn't load, so marking uses vocabulary matching instead. Reload when you're online for paraphrase-aware marks."
      >
        <WifiOff size={13} aria-hidden="true" />
        {compact ? "Vocabulary fallback" : <ChipText short="Fallback mode" long="Offline: vocabulary fallback" />}
      </span>
    );
  }
  const pct = state.status === "loading" ? Math.max(1, state.pct) : 0;
  return (
    <span
      className="model-chip is-loading"
      title="The sentence model is downloaded once and cached by your browser. Marking waits for it."
    >
      <Loader2 size={13} className="spin" aria-hidden="true" />
      {state.status === "loading" ? (
        compact ? (
          `Loading on-device AI · ${pct}%`
        ) : (
          <ChipText short={`Loading · ${pct}%`} long={`Loading on-device AI · ${pct}%`} />
        )
      ) : compact ? (
        "On-device AI warming up"
      ) : (
        <ChipText short="Warming up" long="On-device AI warming up" />
      )}
    </span>
  );
}
