import { parseNbtFile } from "../adapter";
import type { ParseWorkerRequest, ParseWorkerResponse } from "../types/worker";
import { getNbtTransferables } from "./nbtTransfer";

type WorkerScope = {
  onmessage: ((event: MessageEvent<ParseWorkerRequest>) => void) | null;
  postMessage: (message: ParseWorkerResponse, transfer?: ArrayBuffer[]) => void;
};

const workerScope = globalThis as unknown as WorkerScope;

workerScope.onmessage = async (event) => {
  const request = event.data;
  if (request.type !== "parse") return;

  try {
    const root = await parseNbtFile(request.buffer);
    workerScope.postMessage(
      { type: "success", requestId: request.requestId, root },
      getNbtTransferables(root),
    );
  } catch (error) {
    workerScope.postMessage({
      type: "failure",
      requestId: request.requestId,
      message: error instanceof Error ? error.message : "Unknown parser error",
    });
  }
};
