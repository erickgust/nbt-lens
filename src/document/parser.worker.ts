import { parseNbtFile } from "../nbt/normalize";
import type { ParseWorkerResponse } from "./parseInWorker";
import { getFlatNbtTransferables } from "./transferables";

type WorkerScope = {
  onmessage: ((event: MessageEvent<ArrayBuffer>) => void) | null;
  postMessage: (message: ParseWorkerResponse, transfer?: ArrayBuffer[]) => void;
};

const workerScope = globalThis as unknown as WorkerScope;

workerScope.onmessage = async (event) => {
  try {
    const nbt = await parseNbtFile(event.data);
    workerScope.postMessage(
      { type: "success", nbt },
      getFlatNbtTransferables(nbt),
    );
  } catch (error) {
    workerScope.postMessage({
      type: "failure",
      message: error instanceof Error ? error.message : "Unknown parser error",
    });
  }
};
