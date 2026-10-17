import type { NbtNode, NbtTreeModel } from "../types/nbt";
import { createNbtTreeModel } from "../utils/nbtTree";

export function createTestRoot(prefix = ""): NbtNode {
  return {
    id: `${prefix}0`,
    name: "root",
    nodeType: "Compound",
    children: [
      {
        id: `${prefix}1`,
        name: "player.name",
        nodeType: "String",
        value: "Alex",
      },
      {
        id: `${prefix}2`,
        name: "inventory",
        nodeType: "List",
        children: [
          {
            id: `${prefix}3`,
            name: "[0]",
            nodeType: "Compound",
            children: [
              {
                id: `${prefix}4`,
                name: "Count",
                nodeType: "Byte",
                value: 3,
              },
            ],
          },
          {
            id: `${prefix}5`,
            name: "[1]",
            nodeType: "Compound",
            children: [
              {
                id: `${prefix}6`,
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

export function createTestModel(prefix = ""): NbtTreeModel {
  return createNbtTreeModel(createTestRoot(prefix));
}
