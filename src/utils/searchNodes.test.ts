import { describe, expect, it } from "vitest";
import { createTestModel } from "../test/fixtures";
import { createNbtTreeModel } from "./nbtTree";
import { searchNodes } from "./searchNodes";

describe("searchNodes", () => {
  it("matches names, scalar values, and paths", () => {
    const model = createTestModel();
    const { results } = searchNodes(model.rows, "count");
    expect(results.map((row) => row.node.name)).toEqual(["Count"]);

    const { results: valueResults } = searchNodes(model.rows, "stone");
    expect(valueResults.map((row) => row.node.id)).toEqual(["6"]);

    const { results: pathResults } = searchNodes(model.rows, "inventory.[0]");
    expect(pathResults.map((row) => row.node.id)).toEqual(["3", "4"]);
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

    const { results, matchedIds } = searchNodes(model.rows, "count");

    expect(results.map((row) => row.node.id)).toEqual([
      "exact",
      "partial",
      "path",
      "value",
    ]);
    expect([...matchedIds]).toEqual(["value", "partial", "exact", "path"]);

    const { results: pathResults } = searchNodes(model.rows, "counts.total");
    expect(pathResults.map((row) => row.node.id)).toEqual(["child"]);
  });

  it("returns no results for an empty query", () => {
    expect(searchNodes(createTestModel().rows, "")).toEqual({
      results: [],
      matchedIds: new Set(),
    });
  });
});
