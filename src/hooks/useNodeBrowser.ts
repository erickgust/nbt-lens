import {
  useCallback,
  useDeferredValue,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import type { FlattenedNbtNode, NbtNode } from "../types/nbt";
import type { ScrollRequest } from "../types/browser";
import { flattenNodes, getVisibleNodes } from "../utils/nbtTree";
import {
  getAncestorIds,
  searchNodes,
  type SearchMatch,
} from "../utils/searchNodes";

type BrowserState = {
  selectedNode: FlattenedNbtNode | null;
  expandedIds: Set<string>;
  searchQuery: string;
  activeMatchIndex: number;
  scrollRequest: ScrollRequest | null;
};

type BrowserAction =
  | { type: "fileLoaded"; rootRow: FlattenedNbtNode }
  | { type: "fileCleared" }
  | { type: "searchChanged"; query: string }
  | {
      type: "matchSelected";
      index: number;
      match: SearchMatch;
      ancestorIds: string[];
      requestId: number;
    }
  | { type: "searchCompletedWithoutMatches" }
  | { type: "nodeSelected"; row: FlattenedNbtNode };

const initialState: BrowserState = {
  selectedNode: null,
  expandedIds: new Set(),
  searchQuery: "",
  activeMatchIndex: 0,
  scrollRequest: null,
};

function addIds(current: Set<string>, ids: string[]) {
  if (ids.every((id) => current.has(id))) return current;
  return new Set([...current, ...ids]);
}

function browserReducer(
  state: BrowserState,
  action: BrowserAction,
): BrowserState {
  switch (action.type) {
    case "fileLoaded":
      return {
        ...initialState,
        selectedNode: action.rootRow,
        expandedIds: new Set([action.rootRow.node.id]),
      };
    case "fileCleared":
      return initialState;
    case "searchChanged":
      return { ...state, searchQuery: action.query };
    case "matchSelected":
      return {
        ...state,
        selectedNode: action.match.row,
        expandedIds: addIds(state.expandedIds, action.ancestorIds),
        activeMatchIndex: action.index,
        scrollRequest: {
          nodeId: action.match.row.node.id,
          requestId: action.requestId,
        },
      };
    case "searchCompletedWithoutMatches":
      return { ...state, activeMatchIndex: 0, scrollRequest: null };
    case "nodeSelected": {
      if (action.row.expanded === undefined) {
        return { ...state, selectedNode: action.row };
      }

      const expandedIds = new Set(state.expandedIds);
      if (expandedIds.has(action.row.node.id)) {
        expandedIds.delete(action.row.node.id);
      } else {
        expandedIds.add(action.row.node.id);
      }
      return { ...state, selectedNode: action.row, expandedIds };
    }
  }
}

export function useNodeBrowser(root: NbtNode | null) {
  const [state, dispatch] = useReducer(browserReducer, initialState);
  const deferredSearchQuery = useDeferredValue(state.searchQuery);
  const normalizedQuery = state.searchQuery.trim()
    ? deferredSearchQuery.trim().toLowerCase()
    : "";
  const requestIdRef = useRef(0);
  const previousRootRef = useRef(root);

  const allNodes = useMemo(() => (root ? flattenNodes(root) : []), [root]);
  const searchResults = useMemo(
    () => searchNodes(allNodes, normalizedQuery),
    [allNodes, normalizedQuery],
  );
  const previousSearchResultsRef = useRef(searchResults);

  const selectMatch = useCallback(
    (match: SearchMatch, index: number) => {
      dispatch({
        type: "matchSelected",
        index,
        match,
        ancestorIds: getAncestorIds(allNodes, match.index),
        requestId: ++requestIdRef.current,
      });
    },
    [allNodes],
  );

  useLayoutEffect(() => {
    if (previousRootRef.current !== root) {
      previousRootRef.current = root;
      previousSearchResultsRef.current = searchResults;

      if (!root) {
        dispatch({ type: "fileCleared" });
        return;
      }

      const [rootRow] = getVisibleNodes(root, new Set([root.id]));
      dispatch({ type: "fileLoaded", rootRow });
      return;
    }

    if (previousSearchResultsRef.current === searchResults) return;
    previousSearchResultsRef.current = searchResults;

    const firstMatch = searchResults[0];
    if (firstMatch) selectMatch(firstMatch, 0);
    else dispatch({ type: "searchCompletedWithoutMatches" });
  }, [root, searchResults, selectMatch]);

  const visibleNodes = useMemo(
    () => (root ? getVisibleNodes(root, state.expandedIds) : []),
    [root, state.expandedIds],
  );
  const matchedIds = useMemo(
    () => new Set(searchResults.map(({ row }) => row.node.id)),
    [searchResults],
  );

  const selectNode = useCallback((row: FlattenedNbtNode) => {
    dispatch({ type: "nodeSelected", row });
  }, []);

  const setSearchQuery = useCallback((query: string) => {
    dispatch({ type: "searchChanged", query });
  }, []);

  const selectRelativeMatch = useCallback(
    (offset: -1 | 1) => {
      if (searchResults.length === 0) return;
      const index =
        (state.activeMatchIndex + offset + searchResults.length) %
        searchResults.length;
      selectMatch(searchResults[index], index);
    },
    [searchResults, selectMatch, state.activeMatchIndex],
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
    selectedNode: state.selectedNode,
    searchQuery: state.searchQuery,
    normalizedQuery,
    activeMatchIndex: state.activeMatchIndex,
    scrollRequest: state.scrollRequest,
    visibleNodes,
    allNodes,
    searchResults,
    matchedIds,
    setSearchQuery,
    selectNode,
    selectPreviousMatch,
    selectNextMatch,
  };
}
