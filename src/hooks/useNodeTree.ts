import { useCallback, useMemo, useReducer } from "react";
import type { NbtTreeModel } from "../types/nbt";
import { getVisibleNodes } from "../utils/nbtTree";

export type TreeState = {
  selectedNodeId: string;
  expandedIds: ReadonlySet<string>;
};

export type TreeAction =
  | { type: "nodeSelected"; nodeId: string }
  | {
      type: "nodeToggled";
      nodeId: string;
      selectedNodeId: string | null;
    }
  | { type: "nodeRevealed"; nodeId: string; ancestorIds: readonly string[] };

export function createInitialTreeState(rootId: string): TreeState {
  return {
    selectedNodeId: rootId,
    expandedIds: new Set([rootId]),
  };
}

function addIds(
  current: ReadonlySet<string>,
  ids: readonly string[],
): ReadonlySet<string> {
  if (ids.every((id) => current.has(id))) return current;
  return new Set([...current, ...ids]);
}

export function treeReducer(state: TreeState, action: TreeAction): TreeState {
  switch (action.type) {
    case "nodeSelected":
      return { ...state, selectedNodeId: action.nodeId };
    case "nodeToggled": {
      const expandedIds = new Set(state.expandedIds);
      if (expandedIds.has(action.nodeId)) expandedIds.delete(action.nodeId);
      else expandedIds.add(action.nodeId);
      return {
        selectedNodeId: action.selectedNodeId ?? state.selectedNodeId,
        expandedIds,
      };
    }
    case "nodeRevealed":
      return {
        selectedNodeId: action.nodeId,
        expandedIds: addIds(state.expandedIds, action.ancestorIds),
      };
  }
}

export function useNodeTree(model: NbtTreeModel) {
  const [state, dispatch] = useReducer(
    treeReducer,
    model.root.id,
    createInitialTreeState,
  );

  const visibleNodes = useMemo(
    () => getVisibleNodes(model, state.expandedIds),
    [model, state.expandedIds],
  );
  const visibleIndexById = useMemo(
    () =>
      new Map(visibleNodes.map((row, index) => [row.node.id, index] as const)),
    [visibleNodes],
  );
  const selectedNode = model.rowById.get(state.selectedNodeId) ?? null;

  const selectNode = useCallback((nodeId: string) => {
    dispatch({ type: "nodeSelected", nodeId });
  }, []);
  const toggleNode = useCallback(
    (nodeId: string) => {
      const selectedRow = model.rowById.get(state.selectedNodeId);
      const hidesSelection =
        state.expandedIds.has(nodeId) &&
        selectedRow?.ancestorIds.includes(nodeId);
      dispatch({
        type: "nodeToggled",
        nodeId,
        selectedNodeId: hidesSelection ? nodeId : null,
      });
    },
    [model.rowById, state.expandedIds, state.selectedNodeId],
  );
  const revealNode = useCallback(
    (nodeId: string, ancestorIds: readonly string[]) => {
      dispatch({ type: "nodeRevealed", nodeId, ancestorIds });
    },
    [],
  );

  return {
    selectedNode,
    selectedNodeId: state.selectedNodeId,
    visibleNodes,
    visibleIndexById,
    selectNode,
    toggleNode,
    revealNode,
  };
}
