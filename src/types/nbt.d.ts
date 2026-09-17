type NbtContainerType = "List" | "Compound";

type NbtNodeBase = {
  id: string;
  name: string;
  sizeBytes: number | null;
};

type NbtContainerNode = NbtNodeBase & {
  nodeType: NbtContainerType;
  children: NbtNode[];
};

type NbtNumberType = "Byte" | "Short" | "Int" | "Float" | "Double";

type NbtValueNode =
  | (NbtNodeBase & {
      nodeType: NbtNumberType;
      value: number;
      children?: never;
    })
  | (NbtNodeBase & {
      nodeType: "Long";
      value: bigint;
      children?: never;
    })
  | (NbtNodeBase & {
      nodeType: "String";
      value: string;
      children?: never;
    })
  | (NbtNodeBase & {
      nodeType: "ByteArray";
      value: Int8Array;
      children?: never;
    })
  | (NbtNodeBase & {
      nodeType: "IntArray";
      value: Int32Array;
      children?: never;
    })
  | (NbtNodeBase & {
      nodeType: "LongArray";
      value: BigInt64Array;
      children?: never;
    });

export type NbtNode = NbtContainerNode | NbtValueNode;

export type FlattenedNbtNode = {
  node: NbtNode;
  depth: number;
  path: string;
  expanded?: boolean;
};
