import { Float32, Int8, Int16, Int32, read, type NBTData } from "nbtify";
import type { NbtNode } from "./node";

const NODE_TYPES = [
  "Byte",
  "Short",
  "Int",
  "Long",
  "Float",
  "Double",
  "String",
  "ByteArray",
  "IntArray",
  "LongArray",
  "List",
  "Compound",
] as const satisfies readonly NbtNode["nodeType"][];

const TYPE_CODE = Object.fromEntries(
  NODE_TYPES.map((nodeType, code) => [nodeType, code]),
) as Record<NbtNode["nodeType"], number>;

const ARRAY_TYPES = [
  Int8Array,
  Uint8Array,
  Int32Array,
  Uint32Array,
  BigInt64Array,
  BigUint64Array,
] as const;

type NbtArray =
  | Int8Array
  | Uint8Array
  | Int32Array
  | Uint32Array
  | BigInt64Array
  | BigUint64Array;

const UNNAMED = 0xffffffff;

export type FlatNbt = {
  types: Uint8Array;
  subtreeSizes: Uint32Array;
  textStarts: Uint32Array;
  nameEnds: Uint32Array;
  textEnds: Uint32Array;
  numbers: ArrayBuffer;
  text: string;
  arrayTypes: Uint8Array;
  arrayOffsets: Uint32Array;
  arrayLengths: Uint32Array;
  arrayBytes: ArrayBuffer;
};

export async function parseNbtFile(buffer: ArrayBuffer): Promise<FlatNbt> {
  return flattenNbt(await read(buffer));
}

export function normalizeNbt(nbt: NBTData): NbtNode {
  return inflateNbt(flattenNbt(nbt));
}

function shortestFloat32(value: number): number {
  for (let precision = 1; precision <= 9; precision++) {
    const candidate = Number(value.toPrecision(precision));
    if (Math.fround(candidate) === value) return candidate;
  }
  return value;
}

function isCompound(value: unknown): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !ArrayBuffer.isView(value) &&
    !(value instanceof Int8) &&
    !(value instanceof Int16) &&
    !(value instanceof Int32) &&
    !(value instanceof Float32)
  );
}

function countNodes(value: unknown): number {
  let count = 1;
  if (Array.isArray(value)) {
    for (const entry of value) count += countNodes(entry);
  } else if (isCompound(value)) {
    for (const key of Object.keys(value)) count += countNodes(value[key]);
  }
  return count;
}

export function flattenNbt(nbt: NBTData): FlatNbt {
  const nodeCount = countNodes(nbt.data);
  const types = new Uint8Array(nodeCount);
  const subtreeSizes = new Uint32Array(nodeCount);
  const textStarts = new Uint32Array(nodeCount);
  const nameEnds = new Uint32Array(nodeCount);
  const textEnds = new Uint32Array(nodeCount);
  const numbers = new ArrayBuffer(nodeCount * 8);
  const doubles = new Float64Array(numbers);
  const longs = new BigInt64Array(numbers);
  const textParts: string[] = [];
  const arrays: NbtArray[] = [];
  let textLength = 0;
  let nextIndex = 0;

  function appendText(value: string) {
    textParts.push(value);
    textLength += value.length;
  }

  function setNumber(
    index: number,
    nodeType: NbtNode["nodeType"],
    value: number,
  ) {
    types[index] = TYPE_CODE[nodeType];
    doubles[index] = value;
  }

  function setArray(
    index: number,
    nodeType: NbtNode["nodeType"],
    value: NbtArray,
  ) {
    types[index] = TYPE_CODE[nodeType];
    doubles[index] = arrays.push(value) - 1;
  }

  function visit(name: string | null, value: unknown): void {
    const index = nextIndex++;
    textStarts[index] = textLength;
    if (name !== null) appendText(name);
    nameEnds[index] = name === null ? UNNAMED : textLength;

    if (value instanceof Int8) setNumber(index, "Byte", value.valueOf());
    else if (value instanceof Int16) setNumber(index, "Short", value.valueOf());
    else if (value instanceof Int32) setNumber(index, "Int", value.valueOf());
    else if (value instanceof Float32) {
      setNumber(index, "Float", shortestFloat32(value.valueOf()));
    } else if (typeof value === "number") setNumber(index, "Double", value);
    else if (typeof value === "boolean")
      setNumber(index, "Byte", Number(value));
    else if (typeof value === "bigint") {
      types[index] = TYPE_CODE.Long;
      longs[index] = value;
    } else if (typeof value === "string") {
      types[index] = TYPE_CODE.String;
      appendText(value);
    } else if (value instanceof Int8Array || value instanceof Uint8Array) {
      setArray(index, "ByteArray", value);
    } else if (value instanceof Int32Array || value instanceof Uint32Array) {
      setArray(index, "IntArray", value);
    } else if (
      value instanceof BigInt64Array ||
      value instanceof BigUint64Array
    ) {
      setArray(index, "LongArray", value);
    } else if (Array.isArray(value)) {
      types[index] = TYPE_CODE.List;
      for (const entry of value) visit(null, entry);
    } else if (isCompound(value)) {
      types[index] = TYPE_CODE.Compound;
      for (const key of Object.keys(value)) visit(key, value[key]);
    } else {
      throw new TypeError(`Unsupported NBT value for tag "${name}"`);
    }

    textEnds[index] = textLength;
    subtreeSizes[index] = nextIndex - index;
  }

  visit(nbt.rootName || "(root)", nbt.data);

  const arrayTypes = new Uint8Array(arrays.length);
  const arrayOffsets = new Uint32Array(arrays.length);
  const arrayLengths = new Uint32Array(arrays.length);
  let arrayByteLength = 0;
  arrays.forEach((array, arrayIndex) => {
    arrayByteLength = Math.ceil(arrayByteLength / 8) * 8;
    arrayOffsets[arrayIndex] = arrayByteLength;
    arrayByteLength += array.byteLength;
  });
  const arrayBytes = new ArrayBuffer(arrayByteLength);
  const arrayByteView = new Uint8Array(arrayBytes);
  arrays.forEach((array, arrayIndex) => {
    arrayTypes[arrayIndex] = ARRAY_TYPES.findIndex(
      (ArrayType) => array instanceof ArrayType,
    );
    arrayLengths[arrayIndex] = array.length;
    arrayByteView.set(
      new Uint8Array(array.buffer, array.byteOffset, array.byteLength),
      arrayOffsets[arrayIndex],
    );
  });

  return {
    types,
    subtreeSizes,
    textStarts,
    nameEnds,
    textEnds,
    numbers,
    text: textParts.join(""),
    arrayTypes,
    arrayOffsets,
    arrayLengths,
    arrayBytes,
  };
}

export function inflateNbt(flat: FlatNbt): NbtNode {
  const { types, subtreeSizes, textStarts, nameEnds, textEnds, text } = flat;
  const doubles = new Float64Array(flat.numbers);
  const longs = new BigInt64Array(flat.numbers);

  function arrayAt(index: number) {
    const arrayIndex = doubles[index]!;
    const ArrayType = ARRAY_TYPES[flat.arrayTypes[arrayIndex]!]!;
    return new ArrayType(
      flat.arrayBytes,
      flat.arrayOffsets[arrayIndex],
      flat.arrayLengths[arrayIndex],
    );
  }

  function inflate(index: number, name: string): NbtNode {
    const id = String(index);
    const nodeType = NODE_TYPES[types[index]!]!;
    const nameEnd = nameEnds[index]!;
    const valueStart = nameEnd === UNNAMED ? textStarts[index] : nameEnd;

    switch (nodeType) {
      case "List":
      case "Compound": {
        const children: NbtNode[] = [];
        const end = index + subtreeSizes[index]!;
        for (
          let child = index + 1;
          child < end;
          child += subtreeSizes[child]!
        ) {
          const childNameEnd = nameEnds[child]!;
          const childName =
            childNameEnd === UNNAMED
              ? `[${children.length}]`
              : text.slice(textStarts[child], childNameEnd);
          children.push(inflate(child, childName));
        }
        return { id, name, nodeType, children };
      }
      case "String":
        return {
          id,
          name,
          nodeType,
          value: text.slice(valueStart, textEnds[index]),
        };
      case "Long":
        return { id, name, nodeType, value: longs[index]! };
      case "ByteArray":
        return {
          id,
          name,
          nodeType,
          value: arrayAt(index) as Int8Array | Uint8Array,
        };
      case "IntArray":
        return {
          id,
          name,
          nodeType,
          value: arrayAt(index) as Int32Array | Uint32Array,
        };
      case "LongArray":
        return {
          id,
          name,
          nodeType,
          value: arrayAt(index) as BigInt64Array | BigUint64Array,
        };
      default:
        return { id, name, nodeType, value: doubles[index]! };
    }
  }

  return inflate(0, text.slice(textStarts[0], nameEnds[0]));
}
