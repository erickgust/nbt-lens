import { useCallback, useRef, useState } from "react";
import type { ScrollRequest } from "../types/browser";
import type { IndexedNbtRow } from "../types/nbt";

type SearchNavigationState = {
  activeMatchIndex: number | null;
  scrollRequest: ScrollRequest | null;
};

const initialState: SearchNavigationState = {
  activeMatchIndex: null,
  scrollRequest: null,
};

type UseSearchNavigationOptions = {
  matches: readonly IndexedNbtRow[];
  revealNode: (nodeId: string, ancestorIds: readonly string[]) => void;
};

export function useSearchNavigation({
  matches,
  revealNode,
}: UseSearchNavigationOptions) {
  const [state, setState] = useState(initialState);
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

      revealNode(match.node.id, match.ancestorIds);
      setState({
        activeMatchIndex: index,
        scrollRequest: {
          nodeId: match.node.id,
          requestId: ++requestIdRef.current,
        },
      });
    },
    [matches, revealNode, state.activeMatchIndex],
  );

  const resetNavigation = useCallback(() => {
    setState(initialState);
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
