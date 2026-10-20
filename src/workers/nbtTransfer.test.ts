// @vitest-environment node
import { describe, expect, it } from "vitest";
import { NBTData } from "nbtify";
import { normalizeNbt } from "../adapter";
import type { NbtNode } from "../types/nbt";
import { createNbtTreeModel, getVisibleNodes } from "../utils/nbtTree";
import { searchNodes } from "../utils/searchNodes";
import { getNbtTransferables } from "./nbtTransfer";

function createRootWithSharedArrays() {
  // All three arrays look at the same memory, starting at different positions.
  const sharedBuffer = new ArrayBuffer(32);
  const bytes = new Int8Array(sharedBuffer);
  bytes.set([-1, 2, 3, 4]);

  const root = normalizeNbt(
    new NBTData(
      {
        bytes,
        ints: new Int32Array(sharedBuffer, 4, 3),
        longs: new BigUint64Array(sharedBuffer, 8, 2),
        // Keep unusual names and values in the document-equivalence checks.
        "İ.Σ": "Σ",
        "": [1n, { "dot.name": "value" }],
      },
      { rootName: "root" },
    ),
  );

  return { root, sharedBuffer };
}

function getArrayNamed(root: NbtNode, name: string) {
  if (!("children" in root)) {
    throw new Error("The test fixture must have a compound root");
  }

  const node = root.children.find((child) => child.name === name);
  if (!node || !("value" in node) || !ArrayBuffer.isView(node.value)) {
    throw new Error(`The test fixture must contain an array named "${name}"`);
  }

  return node.value;
}

function createModelsBeforeAndAfterTransfer() {
  const { root } = createRootWithSharedArrays();

  // Before: the worker builds the index, then sends the entire model by copy.
  const originalModel = structuredClone(createNbtTreeModel(root));

  // After: the worker sends only the root; the receiver builds the same index.
  const receivedRoot = structuredClone(root, {
    transfer: getNbtTransferables(root),
  });
  const rebuiltModel = createNbtTreeModel(receivedRoot);

  return { originalModel, rebuiltModel };
}

describe("getNbtTransferables", () => {
  it("lists a shared buffer once, without detaching it yet", () => {
    const { root, sharedBuffer } = createRootWithSharedArrays();

    const buffersToTransfer = getNbtTransferables(root);

    expect(buffersToTransfer).toEqual([sharedBuffer]);
    expect(sharedBuffer.byteLength).toBe(32);
  });

  it("hands over ownership when sent, preserving shared memory and array offsets", () => {
    const { root, sharedBuffer } = createRootWithSharedArrays();

    const receivedRoot = structuredClone(root, {
      transfer: getNbtTransferables(root),
    });

    expect(sharedBuffer.byteLength).toBe(0);

    const receivedBytes = getArrayNamed(receivedRoot, "bytes");
    const receivedInts = getArrayNamed(receivedRoot, "ints");
    const receivedLongs = getArrayNamed(receivedRoot, "longs");

    expect(receivedBytes.buffer.byteLength).toBe(32);
    expect(receivedInts.buffer).toBe(receivedBytes.buffer);
    expect(receivedLongs.buffer).toBe(receivedBytes.buffer);
    expect(receivedBytes.byteOffset).toBe(0);
    expect(receivedInts.byteOffset).toBe(4);
    expect(receivedLongs.byteOffset).toBe(8);
  });

  it("copies partial views instead of transferring unrelated backing bytes", () => {
    const backingBuffer = new ArrayBuffer(64);
    new Uint8Array(backingBuffer).fill(99);
    const root = normalizeNbt(
      new NBTData({
        bytes: new Uint8Array(backingBuffer, 8, 8),
        ints: new Uint32Array(backingBuffer, 16, 2),
      }),
    );

    const buffersToTransfer = getNbtTransferables(root);
    expect(buffersToTransfer).toEqual([]);

    const receivedRoot = structuredClone(root, { transfer: buffersToTransfer });
    const receivedBytes = getArrayNamed(receivedRoot, "bytes");
    const receivedInts = getArrayNamed(receivedRoot, "ints");

    expect(backingBuffer.byteLength).toBe(64);
    expect(receivedBytes.buffer).not.toBe(backingBuffer);
    expect(receivedInts.buffer).toBe(receivedBytes.buffer);
    expect(receivedBytes.byteOffset).toBe(8);
    expect(receivedInts.byteOffset).toBe(16);
    expect(receivedRoot).toEqual(root);
  });

  it("leaves SharedArrayBuffers out because they cannot be transferred", () => {
    const sharedMemory = new SharedArrayBuffer(8);
    const root = normalizeNbt(
      new NBTData({ bytes: new Uint8Array(sharedMemory) }),
    );

    expect(getNbtTransferables(root)).toEqual([]);
  });
});

describe("rebuilding the tree after transferring its root", () => {
  it("keeps every tree field and makes the ID map point to the actual rows", () => {
    const { originalModel, rebuiltModel } =
      createModelsBeforeAndAfterTransfer();

    expect(rebuiltModel).toEqual(originalModel);
    expect(rebuiltModel.root).toBe(rebuiltModel.rows[0]!.node);

    for (const row of rebuiltModel.rows) {
      expect(rebuiltModel.rowById.get(row.node.id)).toBe(row);
    }
  });

  it.each(["collapsed", "root expanded", "fully expanded"] as const)(
    "shows the same rows when the tree is %s",
    (expansion) => {
      const { originalModel, rebuiltModel } =
        createModelsBeforeAndAfterTransfer();
      const expandedIds = new Set<string>();

      if (expansion === "root expanded") {
        expandedIds.add(originalModel.root.id);
      } else if (expansion === "fully expanded") {
        for (const row of originalModel.rows) expandedIds.add(row.node.id);
      }

      expect(getVisibleNodes(rebuiltModel, expandedIds)).toEqual(
        getVisibleNodes(originalModel, expandedIds),
      );
    },
  );

  it.each(["", "root", "σ", "dot.name", "value", "1", "absent"])(
    'keeps search results and match order for query "%s"',
    (query) => {
      const { originalModel, rebuiltModel } =
        createModelsBeforeAndAfterTransfer();

      const originalSearch = searchNodes(originalModel.rows, query);
      const rebuiltSearch = searchNodes(rebuiltModel.rows, query);

      expect(rebuiltSearch.results).toEqual(originalSearch.results);
      expect([...rebuiltSearch.matchedIds]).toEqual([
        ...originalSearch.matchedIds,
      ]);
    },
  );
});
