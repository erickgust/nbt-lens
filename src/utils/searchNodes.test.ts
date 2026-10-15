import { describe, expect, it } from "vitest";
import { createTestModel } from "../test/fixtures";
import { searchNodes } from "./searchNodes";

describe("searchNodes", () => {
  it("ranks exact names, partial names, then paths and values", () => {
    const model = createTestModel();
    const results = searchNodes(model.rows, "count");
    expect(results.map(({ row }) => row.node.name)).toEqual(["Count"]);

    const valueResults = searchNodes(model.rows, "stone");
    expect(valueResults.map(({ row }) => row.node.id)).toEqual(["5"]);

    const pathResults = searchNodes(model.rows, "inventory.[0]");
    expect(pathResults.map(({ row }) => row.node.id)).toEqual(["3", "4"]);
  });

  it("returns no results for an empty query", () => {
    expect(searchNodes(createTestModel().rows, "")).toEqual([]);
  });
});
