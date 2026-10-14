import {
  useCallback,
  useDeferredValue,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import type { ScrollRequest } from "../types/browser";
import type { FlattenedNbtNode } from "../types/nbt";
import {
  getAncestorIds,
  searchNodes,
  type SearchMatch,
} from "../utils/searchNodes";

type SearchState = {
  query: string;
  activeMatchIndex: number;
  scrollRequest: ScrollRequest | null;
};

type SearchAction =
  | { type: "reset" }
  | { type: "queryChanged"; query: string }
  | { type: "searchCompletedWithoutMatches" }
  | {
      type: "matchSelected";
      index: number;
      nodeId: string;
      requestId: number;
    };

const initialState: SearchState = {
  query: "",
  activeMatchIndex: 0,
  scrollRequest: null,
};

function searchReducer(state: SearchState, action: SearchAction): SearchState {
  switch (action.type) {
    case "reset":
      return initialState;
    case "queryChanged":
      return { ...state, query: action.query };
    case "searchCompletedWithoutMatches":
      return { ...state, activeMatchIndex: 0, scrollRequest: null };
    case "matchSelected":
      return {
        ...state,
        activeMatchIndex: action.index,
        scrollRequest: {
          nodeId: action.nodeId,
          requestId: action.requestId,
        },
      };
  }
}

type UseNodeSearchOptions = {
  rows: FlattenedNbtNode[];
  revealNode: (nodeId: string, ancestorIds: string[]) => void;
};

export function useNodeSearch({ rows, revealNode }: UseNodeSearchOptions) {
  const [state, dispatch] = useReducer(searchReducer, initialState);
  const requestIdRef = useRef(0);
  const deferredQuery = useDeferredValue(state.query);
  const normalizedQuery = state.query.trim()
    ? deferredQuery.trim().toLowerCase()
    : "";

  const results = useMemo(
    () => searchNodes(rows, normalizedQuery),
    [rows, normalizedQuery],
  );
  const matchedIds = useMemo(
    () => new Set(results.map(({ row }) => row.node.id)),
    [results],
  );

  const selectMatch = useCallback(
    (match: SearchMatch, index: number) => {
      revealNode(match.row.node.id, getAncestorIds(rows, match.index));
      dispatch({
        type: "matchSelected",
        index,
        nodeId: match.row.node.id,
        requestId: ++requestIdRef.current,
      });
    },
    [revealNode, rows],
  );

  useLayoutEffect(() => {
    const firstMatch = results[0];
    if (firstMatch) selectMatch(firstMatch, 0);
    else dispatch({ type: "searchCompletedWithoutMatches" });
  }, [results, selectMatch]);

  const setQuery = useCallback((query: string) => {
    dispatch({ type: "queryChanged", query });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: "reset" });
  }, []);

  const selectRelativeMatch = useCallback(
    (offset: -1 | 1) => {
      if (results.length === 0) return;
      const index =
        (state.activeMatchIndex + offset + results.length) % results.length;
      selectMatch(results[index], index);
    },
    [results, selectMatch, state.activeMatchIndex],
  );

  const selectPreviousMatch = useCallback(
    () => selectRelativeMatch(-1),
    [selectRelativeMatch],
  );
  const selectNextMatch = useCallback(
    () => selectRelativeMatch(1),
    [selectRelativeMatch],
  );

  return {
    query: state.query,
    normalizedQuery,
    results,
    matchedIds,
    activeMatchIndex: state.activeMatchIndex,
    scrollRequest: state.scrollRequest,
    setQuery,
    reset,
    selectPreviousMatch,
    selectNextMatch,
  };
}
