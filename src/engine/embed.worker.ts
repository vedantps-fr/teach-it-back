/// <reference lib="webworker" />
import { env, pipeline } from "@huggingface/transformers";

/**
 * Teach It Back's on-device marker: all-MiniLM-L6-v2 (quantized, ~23 MB) running
 * through transformers.js inside a dedicated Web Worker. Text never leaves the
 * browser; the weights are fetched once from Hugging Face and cached by the browser.
 */
const MODEL_ID = "Xenova/all-MiniLM-L6-v2";

env.allowLocalModels = false;
env.useBrowserCache = true;

const scope = self as unknown as DedicatedWorkerGlobalScope;

// transformers.js pipeline types are unwieldy; keep the worker boundary loose.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let extractor: any = null;
let ready = false;
let failed = false;
let loading: Promise<void> | null = null;

const fileProgress = new Map<string, { loaded: number; total: number }>();

function postProgress() {
  let loaded = 0;
  let total = 0;
  for (const f of fileProgress.values()) {
    loaded += f.loaded;
    total += f.total;
  }
  const pct = total > 0 ? Math.max(1, Math.min(99, Math.round((loaded / total) * 100))) : 0;
  scope.postMessage({ type: "status", status: "loading", loaded, total, pct });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function onProgress(e: any) {
  if (!e || typeof e.file !== "string") return;
  if (e.status === "progress" && typeof e.loaded === "number") {
    const prev = fileProgress.get(e.file);
    const total = typeof e.total === "number" && e.total > 0 ? e.total : prev?.total ?? 0;
    fileProgress.set(e.file, { loaded: e.loaded, total });
    postProgress();
  } else if (e.status === "done") {
    const prev = fileProgress.get(e.file);
    const total = prev?.total ?? 0;
    fileProgress.set(e.file, { loaded: total || prev?.loaded || 0, total });
    postProgress();
  }
}

async function load(): Promise<void> {
  if (ready) return;
  if (!loading) {
    loading = (async () => {
      scope.postMessage({ type: "status", status: "loading", loaded: 0, total: 0, pct: 0 });
      extractor = await pipeline("feature-extraction", MODEL_ID, {
        dtype: "q8",
        progress_callback: onProgress,
      });
      ready = true;
      scope.postMessage({ type: "status", status: "ready" });
    })();
  }
  await loading;
}

load().catch((err: unknown) => {
  failed = true;
  scope.postMessage({ type: "status", status: "error", message: String(err) });
});

interface EmbedRequest {
  type: "embed";
  id: number;
  texts: string[];
}

scope.onmessage = async (event: MessageEvent<EmbedRequest>) => {
  const msg = event.data;
  if (!msg || msg.type !== "embed") return;
  try {
    if (failed) throw new Error("model unavailable");
    await load();
    const output = await extractor(msg.texts, { pooling: "mean", normalize: true });
    const rows = output.tolist() as number[][];
    scope.postMessage({ type: "result", id: msg.id, vectors: rows });
  } catch (err) {
    scope.postMessage({ type: "error", id: msg.id, message: String(err) });
  }
};
