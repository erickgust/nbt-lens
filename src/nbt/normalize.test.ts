import { describe, expect, it } from "vitest";
import {
  byte,
  byteArray,
  compound,
  double,
  float,
  int,
  intArray,
  list,
  long,
  longArray,
  short,
  string,
  type Codec,
  type MixedListCodec,
} from "lectern-nbt";
import { getFlatNbtTransferables } from "../document/transferables";
import { flattenNbt, inflateNbt, normalizeNbt } from "./normalize";
import { isContainer } from "./node";

const tree = (name: string, root: unknown, codec: Codec) => ({
  name,
  root: root as never,
  codec,
});

describe("normalizeNbt", () => {
  it("takes every node type from the codec", () => {
    const root = normalizeNbt(
      tree(
        "level",
        {
          byte: byte(1),
          short: short(2),
          int: int(3),
          float: float(4.5),
          double: double(5.5),
          long: long(6n),
          string: "value",
          bytes: byteArray(-1),
          ints: intArray(-2),
          longs: longArray(-3n),
          list: byte.of(7),
        },
        compound({
          byte,
          short,
          int,
          float,
          double,
          long,
          string,
          bytes: byteArray,
          ints: intArray,
          longs: longArray,
          list: list(byte),
        }),
      ),
    );

    expect(root).toMatchObject({ name: "level", nodeType: "Compound" });
    if (!isContainer(root)) throw new Error("Expected compound root");

    expect(
      root.children.map(({ name, nodeType }) => ({ name, nodeType })),
    ).toEqual([
      { name: "byte", nodeType: "Byte" },
      { name: "short", nodeType: "Short" },
      { name: "int", nodeType: "Int" },
      { name: "float", nodeType: "Float" },
      { name: "double", nodeType: "Double" },
      { name: "long", nodeType: "Long" },
      { name: "string", nodeType: "String" },
      { name: "bytes", nodeType: "ByteArray" },
      { name: "ints", nodeType: "IntArray" },
      { name: "longs", nodeType: "LongArray" },
      { name: "list", nodeType: "List" },
    ]);
  });

  it("shows floats without float32-to-double noise", () => {
    const root = normalizeNbt(
      tree(
        "",
        { a: float(0.1), b: float(-123.456), c: float(NaN) },
        compound({ a: float, b: float, c: float }),
      ),
    );
    if (!isContainer(root)) throw new Error("Expected compound root");

    expect(
      root.children.map((child) => "value" in child && child.value),
    ).toEqual([0.1, -123.456, NaN]);
  });

  it("lists compound keys in codec order and skips absent optional keys", () => {
    const codec: Codec = {
      tag: 10,
      keys: ["1", "0", "slot"],
      codecs: [string, string, byte],
      optionals: [false, false, true],
      strict: false,
    };
    const root = normalizeNbt(tree("", { 0: "zero", 1: "one" }, codec));
    if (!isContainer(root)) throw new Error("Expected compound root");

    expect(root.children.map(({ name }) => name)).toEqual(["1", "0"]);
  });

  it("uses the root fallback and rejects unsupported values", () => {
    const root = normalizeNbt(tree("", [], list(byte)));
    expect(root.name).toBe("(root)");

    expect(() =>
      normalizeNbt(tree("bad", { missing: null }, compound({ missing: byte }))),
    ).toThrow('Unsupported NBT value for tag "missing"');
  });
});

describe("flat NBT round trip", () => {
  it("keeps names, values, ids and list order through a structured clone", () => {
    const sharedBuffer = new ArrayBuffer(32);
    const mixed: MixedListCodec = {
      tag: 9,
      items: [long, compound({ "dot.name": string }), list(byte)],
    };
    const nbt = tree(
      "root",
      {
        "İ.Σ": "Σ\uD800",
        "": [1n, { "dot.name": "value" }, []],
        bytes: new Int8Array(sharedBuffer, 0, 3).fill(-1),
        ints: new Int32Array(sharedBuffer, 4, 3).fill(-400_000_000),
        longs: new BigInt64Array(sharedBuffer, 16, 2).fill(-5n),
        empty: {},
        double: -0.5,
      },
      compound({
        "İ.Σ": string,
        "": mixed,
        bytes: byteArray,
        ints: intArray,
        longs: longArray,
        empty: compound({}),
        double,
      }),
    );

    const flat = flattenNbt(nbt);
    const received = structuredClone(flat, {
      transfer: getFlatNbtTransferables(flat),
    });

    expect(flat.types.byteLength).toBe(0);
    expect(inflateNbt(received)).toEqual({
      name: "root",
      nodeType: "Compound",
      children: [
        { name: "İ.Σ", nodeType: "String", value: "Σ\uD800" },
        {
          name: "",
          nodeType: "List",
          children: [
            { name: "[0]", nodeType: "Long", value: 1n },
            {
              name: "[1]",
              nodeType: "Compound",
              children: [
                {
                  name: "dot.name",
                  nodeType: "String",
                  value: "value",
                },
              ],
            },
            { name: "[2]", nodeType: "List", children: [] },
          ],
        },
        {
          name: "bytes",
          nodeType: "ByteArray",
          value: new Int8Array([-1, -1, -1]),
        },
        {
          name: "ints",
          nodeType: "IntArray",
          value: new Int32Array([-4e8, -4e8, -4e8]),
        },
        {
          name: "longs",
          nodeType: "LongArray",
          value: new BigInt64Array([-5n, -5n]),
        },
        { name: "empty", nodeType: "Compound", children: [] },
        { name: "double", nodeType: "Double", value: -0.5 },
      ],
    });
    expect(sharedBuffer.byteLength).toBe(32);
  });
});
