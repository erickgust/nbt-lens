export type NbtContainerType = "List" | "Compound";

export type NbtNodeBase = {
  id: string;
  name: string;
};

export type NbtContainerNode = NbtNodeBase & {
  nodeType: NbtContainerType;
  children: NbtNode[];
};

export type NbtNumberType = "Byte" | "Short" | "Int" | "Float" | "Double";

export type NbtValueNode = NbtNodeBase &
  (
    | { nodeType: NbtNumberType; value: number }
    | { nodeType: "Long"; value: bigint }
    | { nodeType: "String"; value: string }
    | {
        nodeType: "ByteArray";
        value: Int8Array | Uint8Array;
      }
    | {
        nodeType: "IntArray";
        value: Int32Array | Uint32Array;
      }
    | {
        nodeType: "LongArray";
        value: BigInt64Array | BigUint64Array;
      }
  );

export type NbtNode = NbtContainerNode | NbtValueNode;

export type IndexedNbtRow = {
  node: NbtNode;
  depth: number;
  ancestorIds: readonly string[];
  pathSegments: readonly string[];
  positionInSet: number;
  setSize: number;
  normalizedName: string;
  normalizedPath: string;
  normalizedValue: string | null;
};

export type NbtTreeModel = {
  root: NbtNode;
  rows: readonly IndexedNbtRow[];
  rowById: ReadonlyMap<string, IndexedNbtRow>;
};
