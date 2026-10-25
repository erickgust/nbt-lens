import { Float32, Int8, Int16, Int32, read, type NBTData } from "nbtify";
import type { NbtNode } from "./types/nbt";

export async function parseNbtFile(buffer: ArrayBuffer): Promise<NbtNode> {
  const rawNbt = await read(buffer);
  return normalizeNbt(rawNbt);
}

function shortestFloat32(value: number): number {
  for (let precision = 1; precision <= 9; precision++) {
    const candidate = Number(value.toPrecision(precision));
    if (Math.fround(candidate) === value) return candidate;
  }
  return value;
}

export function normalizeNbt(nbt: NBTData): NbtNode {
  let nextNodeId = 0;

  function normalizeTag(name: string, value: unknown): NbtNode {
    const base = { id: String(nextNodeId++), name };

    if (value instanceof Int8) {
      return { ...base, nodeType: "Byte", value: value.valueOf() };
    }
    if (value instanceof Int16) {
      return { ...base, nodeType: "Short", value: value.valueOf() };
    }
    if (value instanceof Int32) {
      return { ...base, nodeType: "Int", value: value.valueOf() };
    }
    if (value instanceof Float32) {
      return {
        ...base,
        nodeType: "Float",
        value: shortestFloat32(value.valueOf()),
      };
    }

    if (typeof value === "number") {
      return { ...base, nodeType: "Double", value };
    }
    if (typeof value === "bigint") {
      return { ...base, nodeType: "Long", value };
    }
    if (typeof value === "boolean") {
      return { ...base, nodeType: "Byte", value: Number(value) };
    }
    if (typeof value === "string") {
      return { ...base, nodeType: "String", value };
    }
    if (value instanceof Int8Array || value instanceof Uint8Array) {
      return { ...base, nodeType: "ByteArray", value };
    }
    if (value instanceof Int32Array || value instanceof Uint32Array) {
      return { ...base, nodeType: "IntArray", value };
    }
    if (value instanceof BigInt64Array || value instanceof BigUint64Array) {
      return { ...base, nodeType: "LongArray", value };
    }
    if (Array.isArray(value)) {
      return {
        ...base,
        nodeType: "List",
        children: value.map((entry, index) =>
          normalizeTag(`[${index}]`, entry),
        ),
      };
    }
    if (value !== null && typeof value === "object") {
      return {
        ...base,
        nodeType: "Compound",
        children: Object.entries(value).map(([key, entry]) =>
          normalizeTag(key, entry),
        ),
      };
    }

    throw new TypeError(`Unsupported NBT value for tag "${name}"`);
  }

  return normalizeTag(nbt.rootName || "(root)", nbt.data);
}
