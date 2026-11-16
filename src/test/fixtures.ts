import type { NbtNode } from "../nbt/node";
import { createNbtTreeModel, type NbtTreeModel } from "../tree/tree";

export function createTestRoot(): NbtNode {
  return {
    name: "root",
    nodeType: "Compound",
    children: [
      {
        name: "player.name",
        nodeType: "String",
        value: "Alex",
      },
      {
        name: "inventory",
        nodeType: "List",
        children: [
          {
            name: "[0]",
            nodeType: "Compound",
            children: [
              {
                name: "Count",
                nodeType: "Byte",
                value: 3,
              },
            ],
          },
          {
            name: "[1]",
            nodeType: "Compound",
            children: [
              {
                name: "item",
                nodeType: "String",
                value: "Stone",
              },
            ],
          },
        ],
      },
    ],
  };
}

export function createTestModel(): NbtTreeModel {
  return createNbtTreeModel(createTestRoot());
}
