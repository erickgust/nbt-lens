import type { NbtNode } from "../types/nbt";

export const sampleNbt: NbtNode = {
  id: crypto.randomUUID(),
  name: "Data",
  nodeType: "Compound",
  sizeBytes: 2.1 * 1024 * 1024, // 2.1 MB
  children: [
    {
      id: crypto.randomUUID(),
      name: "Player",
      nodeType: "Compound",
      sizeBytes: 768 * 1024, // 768 KB
      children: [
        {
          id: crypto.randomUUID(),
          name: "Pos",
          nodeType: "List",
          sizeBytes: 24,
          children: [],
        },
        {
          id: crypto.randomUUID(),
          name: "Inventory",
          nodeType: "List",
          sizeBytes: 512 * 1024, // 512 KB
          children: [],
        },
        {
          id: crypto.randomUUID(),
          name: "Health",
          nodeType: "Float",
          value: 20.0,
          sizeBytes: 4,
        },
      ],
    },
    {
      id: crypto.randomUUID(),
      name: "WorldGenSettings",
      nodeType: "Compound",
      sizeBytes: 1.2 * 1024 * 1024, // 1.2 MB
      children: [],
    },
    {
      id: crypto.randomUUID(),
      name: "LevelName",
      nodeType: "String",
      value: "New World",
      sizeBytes: 11,
    },
    {
      id: crypto.randomUUID(),
      name: "GameType",
      nodeType: "Int",
      value: 1,
      sizeBytes: 4,
    },
  ],
};
