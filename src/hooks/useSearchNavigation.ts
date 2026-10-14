import { useCallback, useLayoutEffect, useReducer, useRef } from "react";
import type { ScrollRequest } from "../types/browser";
import type { FlattenedNbtNode } from "../types/nbt";
import { getAncestorIds, type SearchMatch } from "../utils/searchNodes";

type SearchNavigationState = {
  activeMatchIndex: number;
  scrollRequest: ScrollRequest | null;
};

type SearchNavigationAction =
  | { type: "matchesCleared" }
  | {
      type: "matchSelected";
      index: number;
      nodeId: string;
      requestId: number;
    };

const initialState: SearchNavigationState = {
  activeMatchIndex: 0,
  scrollRequest: null,
};

function navigationReducer(
  _state: SearchNavigationState,
  action: SearchNavigationAction,
): SearchNavigationState {
  switch (action.type) {
    case "matchesCleared":
      return initialState;
    case "matchSelected":
      return {
        activeMatchIndex: action.index,
        scrollRequest: {
          nodeId: action.nodeId,
          requestId: action.requestId,
        },
      };
  }
}

type UseSearchNavigationOptions = {
  rows: FlattenedNbtNode[];
  matches: SearchMatch[];
  revealNode: (nodeId: string, ancestorIds: string[]) => void;
};

export function useSearchNavigation({
  rows,
  matches,
  revealNode,
}: UseSearchNavigationOptions) {
  const [state, dispatch] = useReducer(navigationReducer, initialState);
  const requestIdRef = useRef(0);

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
    const firstMatch = matches[0];
    if (firstMatch) selectMatch(firstMatch, 0);
    else dispatch({ type: "matchesCleared" });
  }, [matches, selectMatch]);

  const selectRelativeMatch = useCallback(
    (offset: -1 | 1) => {
      if (matches.length === 0) return;
      const index =
        (state.activeMatchIndex + offset + matches.length) % matches.length;
      selectMatch(matches[index], index);
    },
    [matches, selectMatch, state.activeMatchIndex],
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
    activeMatchIndex: state.activeMatchIndex,
    scrollRequest: state.scrollRequest,
    selectPreviousMatch,
    selectNextMatch,
  };
}
