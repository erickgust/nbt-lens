import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { NbtTreeModel, ScrollRequest } from "../tree/tree";
import {
  buildPathsWhenIdle,
  createSearchIndex,
  normalizeQuery,
  searchNodes,
} from "./searchNodes";

type NavigationState = {
  activeMatchIndex: number | null;
  scrollRequest: ScrollRequest | null;
};

const initialNavigation: NavigationState = {
  activeMatchIndex: null,
  scrollRequest: null,
};

export type NodeSearch = ReturnType<typeof useNodeSearch>;

export function useNodeSearch(
  model: NbtTreeModel,
  revealNode: (nodeIndex: number) => void,
) {
  const [query, setQueryState] = useState("");
  const [navigation, setNavigation] = useState(initialNavigation);
  const deferredQuery = useDeferredValue(query);
  const searchedQuery = normalizeQuery(deferredQuery);
  const isPending = normalizeQuery(query) !== searchedQuery;

  const index = useMemo(() => createSearchIndex(model), [model]);
  useEffect(() => buildPathsWhenIdle(index), [index]);
  const { results, isMatch } = useMemo(
    () => searchNodes(index, searchedQuery),
    [index, searchedQuery],
  );

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
    setNavigation(initialNavigation);
  }, []);

  const selectRelativeMatch = useCallback(
    (offset: -1 | 1) => {
      if (isPending || results.length === 0) return;

      const { activeMatchIndex } = navigation;
      const matchIndex =
        activeMatchIndex === null
          ? offset === 1
            ? 0
            : results.length - 1
          : (activeMatchIndex + offset + results.length) % results.length;
      const match = results[matchIndex];
      if (match === undefined) return;

      revealNode(match);
      setNavigation({
        activeMatchIndex: matchIndex,
        scrollRequest: { nodeIndex: match },
      });
    },
    [isPending, navigation, results, revealNode],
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
    query,
    isSearching: searchedQuery !== "",
    isPending,
    results,
    isMatch,
    activeMatchIndex: navigation.activeMatchIndex,
    scrollRequest: navigation.scrollRequest,
    setQuery,
    selectPreviousMatch,
    selectNextMatch,
  };
}
