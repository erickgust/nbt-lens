import { bench, describe } from "vitest";
import type { NbtNode } from "../nbt/node";
import { createNbtTreeModel, getVisibleNodes } from "./tree";

function createWideTree(nodeCount: number): NbtNode {
  return {
    name: "root",
    nodeType: "Compound",
    children: Array.from({ length: nodeCount - 1 }, (_, index) => ({
      name: `node-${index + 1}`,
      nodeType: "Int" as const,
      value: index,
    })),
  };
}

describe.each([10_000, 100_000])("tree model with %i nodes", (nodeCount) => {
  const root = createWideTree(nodeCount);

  bench("index", () => {
    createNbtTreeModel(root);
  });

  const model = createNbtTreeModel(root);
  bench("derive visible rows", () => {
    getVisibleNodes(model, new Set([0]));
  });
});
