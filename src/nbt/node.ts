type NbtContainerType = "List" | "Compound";

type NbtNodeBase = {
  id: string;
  name: string;
};

type NbtContainerNode = NbtNodeBase & {
  nodeType: NbtContainerType;
  children: NbtNode[];
};

type NbtNumberType = "Byte" | "Short" | "Int" | "Float" | "Double";

type NbtValueNode = NbtNodeBase &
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

export function isContainer(node: NbtNode): node is NbtContainerNode {
  return node.nodeType === "Compound" || node.nodeType === "List";
}
