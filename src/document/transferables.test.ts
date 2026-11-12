// @vitest-environment node
import { describe, expect, it } from "vitest";
import { NBTData } from "nbtify";
import { isContainer, type NbtNode } from "../nbt/node";
import { normalizeNbt } from "../nbt/normalize";
import { getNbtTransferables } from "./transferables";

function createRootWithSharedArrays() {
  const sharedBuffer = new ArrayBuffer(32);
  const bytes = new Int8Array(sharedBuffer);
  bytes.set([-1, 2, 3, 4]);

  const root = normalizeNbt(
    new NBTData(
      {
        bytes,
        ints: new Int32Array(sharedBuffer, 4, 3),
        longs: new BigUint64Array(sharedBuffer, 8, 2),
        "İ.Σ": "Σ",
        "": [1n, { "dot.name": "value" }],
      },
      { rootName: "root" },
    ),
  );

  return { root, sharedBuffer };
}

function getArrayNamed(root: NbtNode, name: string) {
  if (!isContainer(root)) {
    throw new Error("The test fixture must have a compound root");
  }

  const node = root.children.find((child) => child.name === name);
  if (!node || !("value" in node) || !ArrayBuffer.isView(node.value)) {
    throw new Error(`The test fixture must contain an array named "${name}"`);
  }

  return node.value;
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
    expect(receivedRoot).toEqual(createRootWithSharedArrays().root);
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
