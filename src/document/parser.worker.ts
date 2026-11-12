import { parseNbtFile } from "../nbt/normalize";
import type { ParseWorkerResponse } from "./parseInWorker";
import { getNbtTransferables } from "./transferables";

type WorkerScope = {
  onmessage: ((event: MessageEvent<ArrayBuffer>) => void) | null;
  postMessage: (message: ParseWorkerResponse, transfer?: ArrayBuffer[]) => void;
};

const workerScope = globalThis as unknown as WorkerScope;

workerScope.onmessage = async (event) => {
  try {
    const root = await parseNbtFile(event.data);
    workerScope.postMessage(
      { type: "success", root },
      getNbtTransferables(root),
    );
  } catch (error) {
    workerScope.postMessage({
      type: "failure",
      message: error instanceof Error ? error.message : "Unknown parser error",
    });
  }
};
