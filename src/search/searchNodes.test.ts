import { describe, expect, it } from "vitest";
import { createTestModel } from "../test/fixtures";
import { createNbtTreeModel, type NbtTreeModel } from "../tree/tree";
import { createSearchIndex, searchNodes } from "./searchNodes";

function search(model: NbtTreeModel, query: string) {
  return searchNodes(createSearchIndex(model.rows), query);
}

function resultIds(model: NbtTreeModel, query: string) {
  return search(model, query).results.map((row) => row.node.id);
}

describe("searchNodes", () => {
  it("matches names, scalar values, and paths", () => {
    const model = createTestModel();
    expect(resultIds(model, "count")).toEqual(["4"]);
    expect(resultIds(model, "stone")).toEqual(["6"]);
    expect(resultIds(model, "inventory.[0]")).toEqual(["3", "4"]);
  });

  it("ranks competing matches and preserves tree order within each rank", () => {
    const model = createNbtTreeModel({
      id: "root",
      name: "root",
      nodeType: "Compound",
      children: [
        { id: "value", name: "item", nodeType: "String", value: "count" },
        { id: "partial", name: "ItemCount", nodeType: "Int", value: 2 },
        { id: "exact", name: "Count", nodeType: "Int", value: 3 },
        {
          id: "path",
          name: "counts",
          nodeType: "Compound",
          children: [
            { id: "child", name: "total", nodeType: "Int", value: 4 },
          ],
        },
      ],
    });

    const { results, matchedIds } = search(model, "count");

    expect(results.map((row) => row.node.id)).toEqual([
      "exact",
      "partial",
      "path",
      "value",
    ]);
    expect([...matchedIds]).toEqual(["value", "partial", "exact", "path"]);
    expect(resultIds(model, "counts.total")).toEqual(["child"]);
  });

  it("ignores case and surrounding whitespace, and returns nothing for a blank query", () => {
    const model = createTestModel();
    expect(resultIds(model, "  STONE ")).toEqual(["6"]);
    expect(search(model, "   ")).toEqual({ results: [], matchedIds: new Set() });
  });
});
