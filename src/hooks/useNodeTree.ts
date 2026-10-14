import { useCallback, useMemo, useReducer } from "react";
import type { FlattenedNbtNode, NbtNode } from "../types/nbt";
import { flattenNodes, getVisibleNodes } from "../utils/nbtTree";

type TreeState = {
  root: NbtNode | null;
  selectedNodeId: string | null;
  expandedIds: Set<string>;
};

type TreeAction =
  | { type: "rootLoaded"; root: NbtNode }
  | { type: "nodeSelected"; row: FlattenedNbtNode }
  | { type: "nodeRevealed"; nodeId: string; ancestorIds: string[] };

const initialState: TreeState = {
  root: null,
  selectedNodeId: null,
  expandedIds: new Set(),
};

function addIds(current: Set<string>, ids: string[]) {
  if (ids.every((id) => current.has(id))) return current;
  return new Set([...current, ...ids]);
}

function treeReducer(state: TreeState, action: TreeAction): TreeState {
  switch (action.type) {
    case "rootLoaded":
      return {
        root: action.root,
        selectedNodeId: action.root.id,
        expandedIds: new Set([action.root.id]),
      };
    case "nodeSelected": {
      const nodeId = action.row.node.id;

      if (action.row.expanded === undefined) {
        return { ...state, selectedNodeId: nodeId };
      }

      const expandedIds = new Set(state.expandedIds);
      if (expandedIds.has(nodeId)) {
        expandedIds.delete(nodeId);
      } else {
        expandedIds.add(nodeId);
      }

      return {
        ...state,
        selectedNodeId: nodeId,
        expandedIds,
      };
    }
    case "nodeRevealed":
      return {
        ...state,
        selectedNodeId: action.nodeId,
        expandedIds: addIds(state.expandedIds, action.ancestorIds),
      };
  }
}

export function useNodeTree() {
  const [state, dispatch] = useReducer(treeReducer, initialState);

  const allNodes = useMemo(
    () => (state.root ? flattenNodes(state.root) : []),
    [state.root],
  );
  const visibleNodes = useMemo(
    () => (state.root ? getVisibleNodes(state.root, state.expandedIds) : []),
    [state.root, state.expandedIds],
  );
  const selectedNode = useMemo(
    () => allNodes.find((row) => row.node.id === state.selectedNodeId) ?? null,
    [allNodes, state.selectedNodeId],
  );

  const loadRoot = useCallback((root: NbtNode) => {
    dispatch({ type: "rootLoaded", root });
  }, []);

  const selectNode = useCallback((row: FlattenedNbtNode) => {
    dispatch({ type: "nodeSelected", row });
  }, []);

  const revealNode = useCallback((nodeId: string, ancestorIds: string[]) => {
    dispatch({ type: "nodeRevealed", nodeId, ancestorIds });
  }, []);

  return {
    root: state.root,
    selectedNode,
    allNodes,
    visibleNodes,
    loadRoot,
    selectNode,
    revealNode,
  };
}
