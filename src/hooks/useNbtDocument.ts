import { useCallback, useEffect, useReducer, useRef } from "react";
import type { NbtTreeModel } from "../types/nbt";
import type { ParseWorkerRequest, ParseWorkerResponse } from "../types/worker";
import { createNbtTreeModel } from "../utils/nbtTree";

export type LoadedDocument = {
  id: string;
  file: File;
  tree: NbtTreeModel;
  parseDurationMs: number;
};

export type DocumentState =
  | { status: "idle"; current: null }
  | {
      status: "loading";
      current: LoadedDocument | null;
      pendingFile: File;
    }
  | { status: "ready"; current: LoadedDocument }
  | {
      status: "error";
      current: LoadedDocument | null;
      failedFile: File;
      message: string;
    };

export type DocumentAction =
  | { type: "loadStarted"; file: File }
  | { type: "loadSucceeded"; document: LoadedDocument }
  | { type: "loadFailed"; file: File; message: string };

export const initialDocumentState: DocumentState = {
  status: "idle",
  current: null,
};

export function documentReducer(
  state: DocumentState,
  action: DocumentAction,
): DocumentState {
  switch (action.type) {
    case "loadStarted":
      return {
        status: "loading",
        current: state.current,
        pendingFile: action.file,
      };
    case "loadSucceeded":
      return { status: "ready", current: action.document };
    case "loadFailed":
      return {
        status: "error",
        current: state.current,
        failedFile: action.file,
        message: action.message,
      };
  }
}

type WorkerFactory = () => Worker;

type ActiveWorkerJob = {
  cancel: () => void;
};

const createParserWorker: WorkerFactory = () =>
  new Worker(new URL("../workers/nbtParser.worker.ts", import.meta.url), {
    type: "module",
  });

export function useNbtDocument(workerFactory = createParserWorker) {
  const [documentState, dispatch] = useReducer(
    documentReducer,
    initialDocumentState,
  );
  const requestIdRef = useRef(0);
  const activeWorkerRef = useRef<ActiveWorkerJob | null>(null);

  const cancelActiveWorker = useCallback(() => {
    activeWorkerRef.current?.cancel();
  }, []);

  useEffect(
    () => () => {
      requestIdRef.current += 1;
      cancelActiveWorker();
    },
    [cancelActiveWorker],
  );

  const parseInWorker = useCallback(
    (buffer: ArrayBuffer, requestId: number): Promise<NbtTreeModel> => {
      const worker = workerFactory();

      return new Promise((resolve, reject) => {
        const finish = (settle: () => void) => {
          if (activeWorkerRef.current !== job) return;

          activeWorkerRef.current = null;
          worker.onmessage = null;
          worker.onerror = null;
          worker.onmessageerror = null;
          worker.terminate();
          settle();
        };
        const fail = (reason: unknown) => finish(() => reject(reason));
        const job: ActiveWorkerJob = {
          cancel: () => fail(new Error("Request superseded")),
        };
        activeWorkerRef.current = job;

        worker.onmessage = (event: MessageEvent<ParseWorkerResponse>) => {
          if (event.data.requestId !== requestId) return;

          const response = event.data;
          if (response.type === "success") {
            finish(() => {
              try {
                resolve(createNbtTreeModel(response.root));
              } catch (error) {
                reject(error);
              }
            });
          } else {
            fail(new Error(response.message));
          }
        };
        worker.onerror = (event) => {
          fail(new Error(event.message || "Parser worker failed"));
        };
        worker.onmessageerror = () => {
          fail(new Error("Parser worker returned an unreadable response"));
        };

        const request: ParseWorkerRequest = {
          type: "parse",
          requestId,
          buffer,
        };
        try {
          worker.postMessage(request, [buffer]);
        } catch (error) {
          fail(error);
        }
      });
    },
    [workerFactory],
  );

  const openFile = useCallback(
    async (file: File): Promise<void> => {
      const requestId = ++requestIdRef.current;
      cancelActiveWorker();
      dispatch({ type: "loadStarted", file });

      try {
        const buffer = await file.arrayBuffer();
        if (requestId !== requestIdRef.current) return;

        if (buffer.byteLength !== file.size) {
          throw new Error(
            `File read incomplete: expected ${file.size} bytes, got ${buffer.byteLength} bytes`,
          );
        }

        const startedAt = performance.now();
        const tree = await parseInWorker(buffer, requestId);
        const parseDurationMs = performance.now() - startedAt;
        if (requestId !== requestIdRef.current) return;

        dispatch({
          type: "loadSucceeded",
          document: {
            id: crypto.randomUUID(),
            file,
            tree,
            parseDurationMs,
          },
        });
      } catch (error) {
        if (requestId !== requestIdRef.current) return;

        if (import.meta.env.DEV) console.error(error);
        dispatch({
          type: "loadFailed",
          file,
          message: "Failed to read or parse the file.",
        });
      }
    },
    [cancelActiveWorker, parseInWorker],
  );

  return { documentState, openFile };
}
