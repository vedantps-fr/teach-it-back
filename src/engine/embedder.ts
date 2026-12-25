import type { Embedder, EmbedMode } from "../types";
import { lexicalEmbedder } from "./lexical";

export type LocalModelStatus = "idle" | "loading" | "ready" | "fallback";

export interface LocalModelState {
  status: LocalModelStatus;
  pct: number;
}

type Listener = () => void;

interface Pending {
  resolve: (vectors: Float32Array[]) => void;
  reject: (err: Error) => void;
  texts: string[];
}

const LOAD_TIMEOUT_MS = 90_000;

/**
 * Keeps one embedding worker alive for the page. If the model cannot load
 * (no network on the first visit, no WebAssembly, etc.) every request quietly
 * falls back to vocabulary matching so the app still marks explanations.
 */
class LocalMarker {
  private state: LocalModelState = { status: "idle", pct: 0 };
  private listeners = new Set<Listener>();
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, Pending>();
  private loadTimer: ReturnType<typeof setTimeout> | null = null;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (): LocalModelState => this.state;

  get mode(): EmbedMode {
    return this.state.status === "fallback" ? "lexical" : "semantic";
  }

  private setState(next: LocalModelState) {
    this.state = next;
    for (const listener of [...this.listeners]) listener();
  }

  /** Start downloading the model in the background. Safe to call repeatedly. */
  warmUp() {
    if (this.worker || this.state.status === "fallback" || this.state.status === "ready") return;
    if (typeof Worker === "undefined") {
      this.fallback();
      return;
    }
    this.setState({ status: "loading", pct: 0 });
    try {
      this.worker = new Worker(new URL("./embed.worker.ts", import.meta.url), { type: "module" });
    } catch {
      this.fallback();
      return;
    }
    this.worker.onmessage = (event: MessageEvent) => this.handle(event.data);
    this.worker.onerror = () => this.fallback();
    this.loadTimer = setTimeout(() => {
      if (this.state.status !== "ready") this.fallback();
    }, LOAD_TIMEOUT_MS);
  }

  embed(texts: string[]): Promise<Float32Array[]> {
    if (texts.length === 0) return Promise.resolve([]);
    this.warmUp();
    if (!this.worker || this.state.status === "fallback") return lexicalEmbedder().embed(texts);
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject, texts });
      this.worker?.postMessage({ type: "embed", id, texts });
    });
  }

  private handle(msg: unknown) {
    if (!msg || typeof msg !== "object") return;
    const data = msg as {
      type?: string;
      status?: string;
      pct?: number;
      id?: number;
      vectors?: number[][];
      message?: string;
    };
    if (data.type === "status") {
      if (data.status === "loading") {
        this.setState({ status: "loading", pct: Math.max(0, Math.min(99, data.pct ?? 0)) });
      } else if (data.status === "ready") {
        if (this.loadTimer) clearTimeout(this.loadTimer);
        this.loadTimer = null;
        this.setState({ status: "ready", pct: 100 });
      } else if (data.status === "error") {
        this.fallback();
      }
      return;
    }
    if (data.type === "result" && typeof data.id === "number") {
      const job = this.pending.get(data.id);
      if (!job) return;
      this.pending.delete(data.id);
      job.resolve((data.vectors ?? []).map((row) => Float32Array.from(row)));
      return;
    }
    if (data.type === "error" && typeof data.id === "number") {
      const job = this.pending.get(data.id);
      if (!job) return;
      this.pending.delete(data.id);
      job.reject(new Error(data.message ?? "Embedding failed"));
    }
  }

  private fallback() {
    if (this.loadTimer) clearTimeout(this.loadTimer);
    this.loadTimer = null;
    try {
      this.worker?.terminate();
    } catch {
      /* ignore */
    }
    this.worker = null;
    const jobs = [...this.pending.values()];
    this.pending.clear();
    this.setState({ status: "fallback", pct: 0 });
    for (const job of jobs) lexicalEmbedder().embed(job.texts).then(job.resolve, job.reject);
  }
}

export const localMarker = new LocalMarker();

/** The embedder the whole app shares. `mode` can flip to lexical at any time. */
export const localEmbedder: Embedder = {
  get mode() {
    return localMarker.mode;
  },
  embed: (texts: string[]) => localMarker.embed(texts),
};
