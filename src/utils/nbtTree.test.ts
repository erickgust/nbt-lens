import { describe, expect, it } from "vitest";
import { createTestRoot } from "../test/fixtures";
import { createNbtTreeModel, getVisibleNodes } from "./nbtTree";

describe("createNbtTreeModel", () => {
  it("indexes paths, ancestors, and sibling metadata once", () => {
    const model = createNbtTreeModel(createTestRoot());
    const dottedName = model.rowById.get("1");
    const nestedCount = model.rowById.get("4");

    expect(model.rows).toHaveLength(7);
    expect(dottedName?.pathSegments).toEqual(["root", "player.name"]);
    expect(nestedCount).toMatchObject({
      depth: 3,
      ancestorIds: ["0", "2", "3"],
      positionInSet: 1,
      setSize: 1,
      normalizedName: "count",
      normalizedPath: "root.inventory.[0].count",
      normalizedValue: "3",
    });
  });

  it("returns only rows whose ancestors are expanded", () => {
    const model = createNbtTreeModel(createTestRoot());

    expect(
      getVisibleNodes(model, new Set(["0"])).map((row) => row.node.id),
    ).toEqual(["0", "1", "2"]);
    expect(
      getVisibleNodes(model, new Set(["0", "2"])).map((row) => row.node.id),
    ).toEqual(["0", "1", "2", "3", "5"]);
    expect(
      getVisibleNodes(model, new Set(["0", "2", "3"])).map(
        (row) => row.node.id,
      ),
    ).toEqual(["0", "1", "2", "3", "4", "5"]);
  });
});
