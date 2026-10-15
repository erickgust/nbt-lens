import { useCallback, useReducer, useRef } from "react";
import type { ScrollRequest } from "../types/browser";
import type { SearchMatch } from "../utils/searchNodes";

type SearchNavigationState = {
  activeMatchIndex: number | null;
  scrollRequest: ScrollRequest | null;
};

type SearchNavigationAction =
  | { type: "reset" }
  | { type: "matchSelected"; index: number; request: ScrollRequest };

const initialState: SearchNavigationState = {
  activeMatchIndex: null,
  scrollRequest: null,
};

export function navigationReducer(
  _state: SearchNavigationState,
  action: SearchNavigationAction,
): SearchNavigationState {
  switch (action.type) {
    case "reset":
      return initialState;
    case "matchSelected":
      return {
        activeMatchIndex: action.index,
        scrollRequest: action.request,
      };
  }
}

type UseSearchNavigationOptions = {
  matches: readonly SearchMatch[];
  revealNode: (nodeId: string, ancestorIds: readonly string[]) => void;
};

export function useSearchNavigation({
  matches,
  revealNode,
}: UseSearchNavigationOptions) {
  const [state, dispatch] = useReducer(navigationReducer, initialState);
  const requestIdRef = useRef(0);

  const selectRelativeMatch = useCallback(
    (offset: -1 | 1) => {
      if (matches.length === 0) return;

      const index =
        state.activeMatchIndex === null
          ? offset === 1
            ? 0
            : matches.length - 1
          : (state.activeMatchIndex + offset + matches.length) % matches.length;
      const match = matches[index];
      if (!match) return;

      revealNode(match.row.node.id, match.row.ancestorIds);
      dispatch({
        type: "matchSelected",
        index,
        request: {
          nodeId: match.row.node.id,
          requestId: ++requestIdRef.current,
        },
      });
    },
    [matches, revealNode, state.activeMatchIndex],
  );

  const resetNavigation = useCallback(() => {
    dispatch({ type: "reset" });
  }, []);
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
    resetNavigation,
    selectPreviousMatch,
    selectNextMatch,
  };
}
