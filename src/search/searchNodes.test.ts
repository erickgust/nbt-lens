import { afterEach, describe, expect, it, vi } from "vitest";
import { createTestModel } from "../test/fixtures";
import { createNbtTreeModel, type NbtTreeModel } from "../tree/tree";
import {
  buildPathsWhenIdle,
  createSearchIndex,
  searchNodes,
} from "./searchNodes";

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

  it("never matches across neighbouring names or values", () => {
    const model = createNbtTreeModel({
      name: "root",
      nodeType: "Compound",
      children: [
        { name: "ab", nodeType: "String", value: "x" },
        { name: "", nodeType: "Compound", children: [] },
        { name: "cd", nodeType: "String", value: "y" },
        { name: "abab", nodeType: "Byte", value: 1 },
      ],
    });

    expect(results(model, "tab")).toEqual([]);
    expect(results(model, "bc")).toEqual([]);
    expect(results(model, "xy")).toEqual([]);
    expect(results(model, "ab")).toEqual([1, 4]);
    expect(results(model, "bab")).toEqual([4]);
  });

  it("builds the searchable text only when a search needs it", () => {
    const index = createSearchIndex(createTestModel());
    expect(index).not.toHaveProperty("names");

    searchNodes(index, "count");
    expect(index.names?.text).toContain("count");
    expect(index.paths).toBeUndefined();

    searchNodes(index, "inventory.[0]");
    expect(index.paths?.text).toContain("root.inventory.[0].count");
  });
});

describe("key=value search", () => {
  const model = createNbtTreeModel({
    name: "root",
    nodeType: "Compound",
    children: [
      {
        name: "Items",
        nodeType: "List",
        children: [
          {
            name: "[0]",
            nodeType: "Compound",
            children: [
              { name: "id", nodeType: "String", value: "minecraft:stone" },
              { name: "Count", nodeType: "Byte", value: 64 },
            ],
          },
          {
            name: "[1]",
            nodeType: "Compound",
            children: [
              { name: "id", nodeType: "String", value: "minecraft:dirt" },
              { name: "Count", nodeType: "Byte", value: 64 },
            ],
          },
          {
            name: "[2]",
            nodeType: "Compound",
            children: [
              { name: "id", nodeType: "String", value: "minecraft:stone" },
              { name: "Count", nodeType: "Byte", value: 1 },
              {
                name: "tag",
                nodeType: "Compound",
                children: [{ name: "Count", nodeType: "Byte", value: 64 }],
              },
            ],
          },
        ],
      },
      { name: "ItemCount", nodeType: "Int", value: 64 },
      { name: "note", nodeType: "String", value: "a=b and Item 5" },
    ],
  });

  it("matches a tag by name and value, putting exact names first", () => {
    expect(results(model, "count=64")).toEqual([4, 7, 12, 13]);
    expect(results(model, "Count=6")).toEqual([4, 7, 12, 13]);
    expect(results(model, "id=stone")).toEqual([3, 9]);
    expect(results(model, "count=99")).toEqual([]);
  });

  it("matches by name alone or value alone when one side is empty", () => {
    expect(results(model, "itemcount=")).toEqual([13]);
    expect(results(model, "=minecraft:dirt")).toEqual([6]);
    expect(results(model, "note=a=b")).toEqual([14]);
  });

  it("matches compounds whose direct children satisfy every part", () => {
    expect(results(model, "id=stone count=64")).toEqual([2]);
    expect(results(model, "  ID=minecraft  Count=64 ")).toEqual([2, 5]);
    expect(results(model, "id=stone count=1")).toEqual([8]);
    expect(results(model, "id=dirt count=1")).toEqual([]);

    const { isMatch } = search(model, "id=stone count=64");
    expect([2, 3, 4, 8].map(isMatch)).toEqual([true, false, false, false]);
  });

  it("counts each part once, however many children match it", () => {
    const counts = createNbtTreeModel({
      name: "root",
      nodeType: "Compound",
      children: [
        { name: "Count", nodeType: "Byte", value: 1 },
        { name: "MaxCount", nodeType: "Byte", value: 1 },
      ],
    });

    expect(results(counts, "count=1 id=1")).toEqual([]);
    expect(results(counts, "count=1 max=1")).toEqual([0]);
  });

  it("never matches lists, even when their items satisfy every part", () => {
    expect(results(model, "[0]= [1]=")).toEqual([]);
  });

  it("groups quoted text into one key or value, still matching substrings", () => {
    expect(results(model, 'note="item 5"')).toEqual([14]);
    expect(results(model, '"note"="a=b and"')).toEqual([14]);
    expect(results(model, 'note="item 5')).toEqual([14]);
    expect(results(model, 'id="minecraft:stone" count=64')).toEqual([2]);
    expect(results(model, 'note="item 6"')).toEqual([]);
  });

  it("keeps plain queries as one substring, spaces included", () => {
    expect(results(model, "item 5")).toEqual([14]);
    expect(results(model, "id=stone extra")).toEqual([]);
    expect(results(model, 'note="item 5" extra')).toEqual([]);
    expect(results(model, '"item 5"')).toEqual([]);
    expect(results(model, "=")).toEqual([14]);
  });
});

describe("UUID and quoted-key search", () => {
  const model = createNbtTreeModel({
    name: "root",
    nodeType: "Compound",
    children: [
      { name: "display name", nodeType: "String", value: "Stone Block" },
      {
        name: "Owner",
        nodeType: "IntArray",
        value: new Int32Array([1, 2, 3, 4]),
      },
      {
        name: "legacy",
        nodeType: "String",
        value: "00000001000000020000000300000004",
      },
      { name: "Pos", nodeType: "IntArray", value: new Int32Array([1, 2, 3]) },
      {
        name: "Badge",
        nodeType: "IntArray",
        value: new Int32Array([0x00bed000, 0, 0, 0]),
      },
    ],
  });

  it("matches keys containing spaces when quoted", () => {
    expect(results(model, '"display name"="stone block"')).toEqual([1]);
    expect(results(model, '"display name"=stone')).toEqual([1]);
  });

  it("finds four-int UUID arrays by their dashed UUID, whole or in part", () => {
    expect(results(model, "00000001-0000-0002-0000-000300000004")).toEqual([2]);
    expect(results(model, "0000-0002")).toEqual([2]);
    expect(results(model, "owner=00000001-")).toEqual([2]);
  });

  it("keeps short words from matching UUIDs unless a key narrows the search", () => {
    expect(results(model, "bed")).toEqual([]);
    expect(results(model, "=bed")).toEqual([]);
    expect(results(model, "badge=bed")).toEqual([5]);
    expect(results(model, "00bed000")).toEqual([5]);
    expect(results(model, "00bed000000000000000000000000000")).toEqual([5]);
  });

  it("accepts a full UUID without dashes, also matching undashed strings", () => {
    expect(results(model, "00000001000000020000000300000004")).toEqual([2, 3]);
    expect(results(model, "owner=00000001000000020000000300000004")).toEqual([
      2,
    ]);
  });
});

function createWideModel(itemCount: number) {
  return createNbtTreeModel({
    name: "root",
    nodeType: "Compound",
    children: Array.from({ length: itemCount }, (_, index) => ({
      name: `Item${index}`,
      nodeType: "Compound" as const,
      children: [{ name: "Σum", nodeType: "Int" as const, value: index }],
    })),
  });
}

function stubIdleCallbacks() {
  const queue = new Map<number, IdleRequestCallback>();
  let nextHandle = 0;
  vi.stubGlobal("requestIdleCallback", (callback: IdleRequestCallback) => {
    queue.set(++nextHandle, callback);
    return nextHandle;
  });
  vi.stubGlobal("cancelIdleCallback", (handle: number) => queue.delete(handle));

  function runIdlePeriod(timeRemainingMs: number) {
    const [handle, callback] = [...queue][0] ?? [];
    if (handle === undefined || !callback) return false;
    queue.delete(handle);
    let remaining = timeRemainingMs;
    callback({ didTimeout: false, timeRemaining: () => remaining-- });
    return true;
  }

  return { runIdlePeriod, pending: () => queue.size };
}

describe("buildPathsWhenIdle", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("builds paths across idle periods, matching a build done in one go", () => {
    const model = createWideModel(1500);
    const idle = stubIdleCallbacks();
    const index = createSearchIndex(model);

    buildPathsWhenIdle(index);
    let periods = 0;
    while (idle.runIdlePeriod(1)) periods++;

    const builtAtOnce = createSearchIndex(model);
    searchNodes(builtAtOnce, "item1.");
    expect(periods).toBeGreaterThan(1);
    expect(index.paths).toEqual(builtAtOnce.paths);
    expect(index.pathProgress).toBeUndefined();
  });

  it("stops when cancelled", () => {
    const idle = stubIdleCallbacks();
    const index = createSearchIndex(createWideModel(1500));

    const cancel = buildPathsWhenIdle(index);
    idle.runIdlePeriod(1);
    cancel();

    expect(idle.pending()).toBe(0);
    expect(index.paths).toBeUndefined();
  });

  it("finishes the remaining work when a dotted search arrives mid-build", () => {
    const idle = stubIdleCallbacks();
    const index = createSearchIndex(createWideModel(1500));

    buildPathsWhenIdle(index);
    idle.runIdlePeriod(1);
    expect(index.pathProgress?.nextNode).toBeGreaterThan(0);

    expect(searchNodes(index, "item1499.σum").results).toEqual([3000]);
    expect(index.pathProgress).toBeUndefined();
    idle.runIdlePeriod(50);
    expect(idle.pending()).toBe(0);
  });

  it("falls back to timers where idle callbacks are unavailable", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("requestIdleCallback", undefined);
    const index = createSearchIndex(createWideModel(1500));

    buildPathsWhenIdle(index);
    await vi.runAllTimersAsync();

    expect(index.paths?.text).toContain("root.item1499.σum");
  });
});
