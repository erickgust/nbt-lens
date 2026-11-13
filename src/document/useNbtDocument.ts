import { useCallback, useEffect, useReducer, useRef } from "react";
import { createNbtTreeModel, type NbtTreeModel } from "../tree/tree";
import { parseInWorker } from "./parseInWorker";

export type LoadedDocument = {
  id: string;
  file: File;
  tree: NbtTreeModel;
  parseDurationMs: number;
};

export type DocumentState =
  | { status: "idle"; current: null }
  | { status: "loading"; current: LoadedDocument | null; pendingFile: File }
  | { status: "ready"; current: LoadedDocument }
  | { status: "error"; current: LoadedDocument | null; failedFile: File };

type DocumentAction =
  | { type: "loadStarted"; file: File }
  | { type: "loadSucceeded"; document: LoadedDocument }
  | { type: "loadFailed"; file: File };

function documentReducer(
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
      };
  }
}

export function useNbtDocument() {
  const [documentState, dispatch] = useReducer(documentReducer, {
    status: "idle",
    current: null,
  });
  const activeLoadRef = useRef<AbortController | null>(null);

  useEffect(() => () => activeLoadRef.current?.abort(), []);

  const openFile = useCallback(async (file: File): Promise<void> => {
    activeLoadRef.current?.abort();
    const load = new AbortController();
    activeLoadRef.current = load;
    dispatch({ type: "loadStarted", file });

    try {
      const buffer = await file.arrayBuffer();

      const startedAt = performance.now();
      const tree = createNbtTreeModel(await parseInWorker(buffer, load.signal));
      const parseDurationMs = performance.now() - startedAt;

      dispatch({
        type: "loadSucceeded",
        document: { id: crypto.randomUUID(), file, tree, parseDurationMs },
      });
    } catch (error) {
      if (load.signal.aborted) return;
      if (import.meta.env.DEV) console.error(error);
      dispatch({ type: "loadFailed", file });
    }
  }, []);

  return { documentState, openFile };
}
