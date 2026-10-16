import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  documentReducer,
  initialDocumentState,
  type LoadedDocument,
} from "./useNbtDocument";
import {
  createInitialTreeState,
  treeReducer,
  useNodeTree,
} from "./useNodeTree";
import { createTestModel } from "../test/fixtures";

function createDocument(name: string): LoadedDocument {
  const tree = createTestModel(name);
  return {
    id: name,
    file: new File(["data"], name),
    tree,
    parseDurationMs: 4,
  };
}

describe("documentReducer", () => {
  it("retains the current document during and after a failed replacement", () => {
    const current = createDocument("current.nbt");
    const replacement = new File(["bad"], "replacement.nbt");
    const ready = documentReducer(initialDocumentState, {
      type: "loadSucceeded",
      document: current,
    });
    const loading = documentReducer(ready, {
      type: "loadStarted",
      file: replacement,
    });
    const failed = documentReducer(loading, {
      type: "loadFailed",
      file: replacement,
      message: "Failed",
    });

    expect(loading.current).toBe(current);
    expect(failed).toMatchObject({
      status: "error",
      current,
      failedFile: replacement,
    });
  });
});

describe("treeReducer", () => {
  it("keeps selection and expansion as independent transitions", () => {
    const model = createTestModel();
    const initial = createInitialTreeState("0");
    const selected = treeReducer(initial, {
      type: "nodeSelected",
      nodeId: "2",
    });
    const expanded = treeReducer(selected, {
      type: "nodeToggled",
      nodeId: "2",
      rowById: model.rowById,
    });
    const revealed = treeReducer(expanded, {
      type: "nodeRevealed",
      nodeId: "4",
      ancestorIds: ["0", "2", "3"],
    });

    expect(selected.expandedIds).toEqual(new Set(["0"]));
    expect(expanded.selectedNodeId).toBe("2");
    expect(expanded.expandedIds).toEqual(new Set(["0", "2"]));
    expect(revealed).toEqual({
      selectedNodeId: "4",
      expandedIds: new Set(["0", "2", "3"]),
    });
  });

  it("keeps the toggle callback stable while reading current tree state", () => {
    const model = createTestModel();
    const { result } = renderHook(() => useNodeTree(model));
    const toggleNode = result.current.toggleNode;

    act(() => result.current.revealNode("4", ["0", "2", "3"]));
    expect(result.current.toggleNode).toBe(toggleNode);

    act(() => result.current.toggleNode("2"));
    expect(result.current.toggleNode).toBe(toggleNode);
    expect(result.current.selectedNodeId).toBe("2");
  });
});
