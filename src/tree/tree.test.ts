import { describe, expect, it } from "vitest";
import { createTestModel } from "../test/fixtures";
import {
  findVisiblePosition,
  getRowDetails,
  getVisibleNodes,
  isExpandable,
  isWithinSubtree,
} from "./tree";

describe("createNbtTreeModel", () => {
  it("addresses nodes by depth-first position and derives row details on demand", () => {
    const model = createTestModel();

    expect(model.nodes.map((node) => node.name)).toEqual([
      "root",
      "player.name",
      "inventory",
      "[0]",
      "Count",
      "[1]",
      "item",
    ]);
    expect(getRowDetails(model, 1).pathSegments).toEqual([
      "root",
      "player.name",
    ]);
    expect(getRowDetails(model, 4)).toMatchObject({
      depth: 3,
      ancestors: [0, 2, 3],
      pathSegments: ["root", "inventory", "[0]", "Count"],
      positionInSet: 1,
      setSize: 1,
    });
    expect(getRowDetails(model, 2)).toMatchObject({
      positionInSet: 2,
      setSize: 2,
    });
  });

  it("knows which nodes have children and which subtree a node belongs to", () => {
    const model = createTestModel();

    expect([0, 1, 2, 3, 4].map((index) => isExpandable(model, index))).toEqual([
      true,
      false,
      true,
      true,
      false,
    ]);
    expect(isWithinSubtree(model, 2, 6)).toBe(true);
    expect(isWithinSubtree(model, 3, 5)).toBe(false);
    expect(isWithinSubtree(model, 2, 2)).toBe(false);
  });

  it("returns only nodes whose ancestors are expanded", () => {
    const model = createTestModel();

    expect(getVisibleNodes(model, new Set([0]))).toEqual([0, 1, 2]);
    expect(getVisibleNodes(model, new Set([0, 2]))).toEqual([0, 1, 2, 3, 5]);
    expect(getVisibleNodes(model, new Set([0, 2, 3]))).toEqual([
      0, 1, 2, 3, 4, 5,
    ]);
    expect(getVisibleNodes(model, new Set([2]))).toEqual([0]);
  });

  it("finds a node's position among the visible nodes", () => {
    const visibleNodes = [0, 1, 2, 3, 5];

    expect(findVisiblePosition(visibleNodes, 0)).toBe(0);
    expect(findVisiblePosition(visibleNodes, 5)).toBe(4);
    expect(findVisiblePosition(visibleNodes, 4)).toBe(-1);
    expect(findVisiblePosition([], 0)).toBe(-1);
  });
});
