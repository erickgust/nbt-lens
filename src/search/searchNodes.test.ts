import { describe, expect, it } from "vitest";
import { createTestModel } from "../test/fixtures";
import { createNbtTreeModel, type NbtTreeModel } from "../tree/tree";
import { createSearchIndex, searchNodes } from "./searchNodes";

function search(model: NbtTreeModel, query: string) {
  return searchNodes(createSearchIndex(model), query);
}

function results(model: NbtTreeModel, query: string) {
  return search(model, query).results;
}

describe("searchNodes", () => {
  it("matches names, scalar values, and paths", () => {
    const model = createTestModel();
    expect(results(model, "count")).toEqual([4]);
    expect(results(model, "stone")).toEqual([6]);
    expect(results(model, "inventory.[0]")).toEqual([3, 4]);
  });

  it("ranks competing matches and preserves tree order within each rank", () => {
    const model = createNbtTreeModel({
      name: "root",
      nodeType: "Compound",
      children: [
        { name: "item", nodeType: "String", value: "count" },
        { name: "ItemCount", nodeType: "Int", value: 2 },
        { name: "Count", nodeType: "Int", value: 3 },
        {
          name: "counts",
          nodeType: "Compound",
          children: [{ name: "total", nodeType: "Int", value: 4 }],
        },
      ],
    });

    const { results: matches, isMatch } = search(model, "count");

    expect(matches).toEqual([3, 2, 4, 1]);
    expect([0, 1, 2, 3, 4, 5].map(isMatch)).toEqual([
      false,
      true,
      true,
      true,
      true,
      false,
    ]);
    expect(results(model, "counts.total")).toEqual([5]);
  });

  it("ignores case and surrounding whitespace, and returns nothing for a blank query", () => {
    const model = createTestModel();
    expect(results(model, "  STONE ")).toEqual([6]);

    const blank = search(model, "   ");
    expect(blank.results).toEqual([]);
    expect(blank.isMatch(0)).toBe(false);
  });

  it("lowercases a path as a whole, as the displayed path reads", () => {
    const model = createNbtTreeModel({
      name: "root",
      nodeType: "Compound",
      children: [
        {
          name: "AΣ",
          nodeType: "Compound",
          children: [{ name: "b", nodeType: "Byte", value: 1 }],
        },
      ],
    });

    expect(results(model, "aσ.b")).toEqual([2]);
  });
});
