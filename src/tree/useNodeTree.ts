import { useCallback, useMemo, useReducer } from "react";
import { getVisibleNodes, type NbtTreeModel } from "./tree";

type TreeState = {
  model: NbtTreeModel;
  selectedNodeId: string;
  expandedIds: ReadonlySet<string>;
};

type TreeAction = {
  type: "nodeSelected" | "nodeToggled" | "nodeRevealed";
  nodeId: string;
};

function createInitialTreeState(model: NbtTreeModel): TreeState {
  return {
    model,
    selectedNodeId: model.root.id,
    expandedIds: new Set([model.root.id]),
  };
}

function treeReducer(
  state: TreeState,
  { type, nodeId }: TreeAction,
): TreeState {
  switch (type) {
    case "nodeSelected":
      return { ...state, selectedNodeId: nodeId };
    case "nodeToggled": {
      const expandedIds = new Set(state.expandedIds);
      if (!expandedIds.delete(nodeId)) {
        expandedIds.add(nodeId);
        return { ...state, expandedIds };
      }
      const selectedRow = state.model.rowById.get(state.selectedNodeId);
      const hidesSelection = selectedRow?.ancestorIds.includes(nodeId);
      return {
        ...state,
        selectedNodeId: hidesSelection ? nodeId : state.selectedNodeId,
        expandedIds,
      };
    }
    case "nodeRevealed": {
      const ancestorIds = state.model.rowById.get(nodeId)?.ancestorIds ?? [];
      const expandedIds = ancestorIds.every((id) => state.expandedIds.has(id))
        ? state.expandedIds
        : new Set([...state.expandedIds, ...ancestorIds]);
      return { ...state, selectedNodeId: nodeId, expandedIds };
    }
  }
}

export type NodeTree = ReturnType<typeof useNodeTree>;

export function useNodeTree(model: NbtTreeModel) {
  const [state, dispatch] = useReducer(
    treeReducer,
    model,
    createInitialTreeState,
  );

  const visibleNodes = useMemo(
    () => getVisibleNodes(state.model, state.expandedIds),
    [state.model, state.expandedIds],
  );
  const visibleIndexById = useMemo(
    () => new Map(visibleNodes.map((row, index) => [row.node.id, index])),
    [visibleNodes],
  );

  const selectNode = useCallback((nodeId: string) => {
    dispatch({ type: "nodeSelected", nodeId });
  }, []);
  const toggleNode = useCallback((nodeId: string) => {
    dispatch({ type: "nodeToggled", nodeId });
  }, []);
  const revealNode = useCallback((nodeId: string) => {
    dispatch({ type: "nodeRevealed", nodeId });
  }, []);

  return {
    model: state.model,
    selectedNode: state.model.rowById.get(state.selectedNodeId) ?? null,
    selectedNodeId: state.selectedNodeId,
    visibleNodes,
    visibleIndexById,
    selectNode,
    toggleNode,
    revealNode,
  };
}
