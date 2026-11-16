import type { NbtNode } from "../nbt/node";
import { inflateNbt, type FlatNbt } from "../nbt/normalize";

export type ParseWorkerResponse =
  | { type: "success"; nbt: FlatNbt }
  | { type: "failure"; message: string };

export function parseInWorker(
  buffer: ArrayBuffer,
  signal: AbortSignal,
): Promise<NbtNode> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const worker = new Worker(new URL("./parser.worker.ts", import.meta.url), {
      type: "module",
    });
    let settled = false;

    function settle(finish: () => void) {
      if (settled) return;
      settled = true;
      signal.removeEventListener("abort", abort);
      worker.onmessage = null;
      worker.onerror = null;
      worker.onmessageerror = null;
      worker.terminate();
      finish();
    }
    function fail(reason: unknown) {
      settle(() => reject(reason));
    }
    function abort() {
      fail(signal.reason);
    }

    signal.addEventListener("abort", abort);
    worker.onmessage = ({ data }: MessageEvent<ParseWorkerResponse>) => {
      if (data.type === "failure") return fail(new Error(data.message));
      try {
        const root = inflateNbt(data.nbt);
        settle(() => resolve(root));
      } catch (error) {
        fail(error);
      }
    };
    worker.onerror = (event) => {
      fail(new Error(event.message || "Parser worker failed"));
    };
    worker.onmessageerror = () => {
      fail(new Error("Parser worker returned an unreadable response"));
    };

    try {
      worker.postMessage(buffer, [buffer]);
    } catch (error) {
      fail(error);
    }
  });
}
