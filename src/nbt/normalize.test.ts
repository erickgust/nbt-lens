import { describe, expect, it } from "vitest";
import { Float32, Int8, Int16, Int32, NBTData } from "nbtify";
import { getFlatNbtTransferables } from "../document/transferables";
import { flattenNbt, inflateNbt, normalizeNbt } from "./normalize";
import { isContainer } from "./node";

describe("normalizeNbt", () => {
  it("normalizes every supported scalar and array representation", () => {
    const root = normalizeNbt(
      new NBTData(
        {
          byte: new Int8(1),
          short: new Int16(2),
          int: new Int32(3),
          float: new Float32(4.5),
          double: 5.5,
          long: 6n,
          boolean: true,
          string: "value",
          signedBytes: new Int8Array([-1]),
          unsignedBytes: new Uint8Array([255]),
          signedInts: new Int32Array([-2]),
          unsignedInts: new Uint32Array([4_000_000_000]),
          signedLongs: new BigInt64Array([-3n]),
          unsignedLongs: new BigUint64Array([9n]),
          list: [new Int8(7)],
        },
        { rootName: "level" },
      ),
    );

    expect(root).toMatchObject({
      id: "0",
      name: "level",
      nodeType: "Compound",
    });
    if (!isContainer(root)) throw new Error("Expected compound root");

    expect(
      root.children.map(({ id, name, nodeType }) => ({ id, name, nodeType })),
    ).toMatchObject([
      { id: "1", name: "byte", nodeType: "Byte" },
      { id: "2", name: "short", nodeType: "Short" },
      { id: "3", name: "int", nodeType: "Int" },
      { id: "4", name: "float", nodeType: "Float" },
      { id: "5", name: "double", nodeType: "Double" },
      { id: "6", name: "long", nodeType: "Long" },
      { id: "7", name: "boolean", nodeType: "Byte" },
      { id: "8", name: "string", nodeType: "String" },
      { id: "9", name: "signedBytes", nodeType: "ByteArray" },
      { id: "10", name: "unsignedBytes", nodeType: "ByteArray" },
      { id: "11", name: "signedInts", nodeType: "IntArray" },
      { id: "12", name: "unsignedInts", nodeType: "IntArray" },
      { id: "13", name: "signedLongs", nodeType: "LongArray" },
      { id: "14", name: "unsignedLongs", nodeType: "LongArray" },
      { id: "15", name: "list", nodeType: "List" },
    ]);
  });

  it("shows floats without float32-to-double noise", () => {
    const root = normalizeNbt(
      new NBTData({
        a: new Float32(Math.fround(0.1)),
        b: new Float32(Math.fround(-123.456)),
        c: new Float32(NaN),
      }),
    );
    if (!isContainer(root)) throw new Error("Expected compound root");

    expect(
      root.children.map((child) => "value" in child && child.value),
    ).toEqual([0.1, -123.456, NaN]);
  });

  it("uses the root fallback and rejects unsupported values", () => {
    const root = normalizeNbt(new NBTData([], { rootName: null }));
    expect(root.name).toBe("(root)");

    expect(() =>
      normalizeNbt({
        rootName: "bad",
        data: { missing: undefined },
      } as unknown as NBTData),
    ).toThrow('Unsupported NBT value for tag "missing"');
  });
});

describe("flat NBT round trip", () => {
  it("keeps names, values, ids and list order through a structured clone", () => {
    const sharedBuffer = new ArrayBuffer(32);
    const nbt = new NBTData(
      {
        "İ.Σ": "Σ\uD800",
        "": [1n, { "dot.name": "value" }, []],
        bytes: new Int8Array(sharedBuffer, 0, 3).fill(-1),
        ints: new Uint32Array(sharedBuffer, 4, 3).fill(4_000_000_000),
        longs: new BigInt64Array(sharedBuffer, 16, 2).fill(-5n),
        empty: {},
        double: -0.5,
      },
      { rootName: "root" },
    );

    const flat = flattenNbt(nbt);
    const received = structuredClone(flat, {
      transfer: getFlatNbtTransferables(flat),
    });

    expect(flat.types.byteLength).toBe(0);
    expect(inflateNbt(received)).toEqual({
      id: "0",
      name: "root",
      nodeType: "Compound",
      children: [
        { id: "1", name: "İ.Σ", nodeType: "String", value: "Σ\uD800" },
        {
          id: "2",
          name: "",
          nodeType: "List",
          children: [
            { id: "3", name: "[0]", nodeType: "Long", value: 1n },
            {
              id: "4",
              name: "[1]",
              nodeType: "Compound",
              children: [
                {
                  id: "5",
                  name: "dot.name",
                  nodeType: "String",
                  value: "value",
                },
              ],
            },
            { id: "6", name: "[2]", nodeType: "List", children: [] },
          ],
        },
        {
          id: "7",
          name: "bytes",
          nodeType: "ByteArray",
          value: new Int8Array([-1, -1, -1]),
        },
        {
          id: "8",
          name: "ints",
          nodeType: "IntArray",
          value: new Uint32Array([4e9, 4e9, 4e9]),
        },
        {
          id: "9",
          name: "longs",
          nodeType: "LongArray",
          value: new BigInt64Array([-5n, -5n]),
        },
        { id: "10", name: "empty", nodeType: "Compound", children: [] },
        { id: "11", name: "double", nodeType: "Double", value: -0.5 },
      ],
    });
    expect(sharedBuffer.byteLength).toBe(32);
  });
});
