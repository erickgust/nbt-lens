import { useCallback, useMemo, useReducer } from "react";
import {
  getAncestors,
  getRowDetails,
  getVisibleNodes,
  isWithinSubtree,
  ROOT_INDEX,
  type NbtTreeModel,
} from "./tree";

type TreeState = {
  model: NbtTreeModel;
  selectedIndex: number;
  expandedIndexes: ReadonlySet<number>;
};

type TreeAction = {
  type: "nodeSelected" | "nodeToggled" | "nodeRevealed";
  nodeIndex: number;
};

function createInitialTreeState(model: NbtTreeModel): TreeState {
  return {
    model,
    selectedIndex: ROOT_INDEX,
    expandedIndexes: new Set([ROOT_INDEX]),
  };
}

function treeReducer(
  state: TreeState,
  { type, nodeIndex }: TreeAction,
): TreeState {
  switch (type) {
    case "nodeSelected":
      return { ...state, selectedIndex: nodeIndex };
    case "nodeToggled": {
      const expandedIndexes = new Set(state.expandedIndexes);
      if (!expandedIndexes.delete(nodeIndex)) {
        expandedIndexes.add(nodeIndex);
        return { ...state, expandedIndexes };
      }
      const hidesSelection = isWithinSubtree(
        state.model,
        nodeIndex,
        state.selectedIndex,
      );
      return {
        ...state,
        selectedIndex: hidesSelection ? nodeIndex : state.selectedIndex,
        expandedIndexes,
      };
    }
    case "nodeRevealed": {
      const ancestors = getAncestors(state.model, nodeIndex);
      const expandedIndexes = ancestors.every((ancestor) =>
        state.expandedIndexes.has(ancestor),
      )
        ? state.expandedIndexes
        : new Set([...state.expandedIndexes, ...ancestors]);
      return { ...state, selectedIndex: nodeIndex, expandedIndexes };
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
    () => getVisibleNodes(state.model, state.expandedIndexes),
    [state.model, state.expandedIndexes],
  );
  const selectedNode = useMemo(
    () => getRowDetails(state.model, state.selectedIndex),
    [state.model, state.selectedIndex],
  );

  const selectNode = useCallback((nodeIndex: number) => {
    dispatch({ type: "nodeSelected", nodeIndex });
  }, []);
  const toggleNode = useCallback((nodeIndex: number) => {
    dispatch({ type: "nodeToggled", nodeIndex });
  }, []);
  const revealNode = useCallback((nodeIndex: number) => {
    dispatch({ type: "nodeRevealed", nodeIndex });
  }, []);

  return {
    model: state.model,
    selectedNode,
    selectedIndex: state.selectedIndex,
    expandedIndexes: state.expandedIndexes,
    visibleNodes,
    selectNode,
    toggleNode,
    revealNode,
  };
}
