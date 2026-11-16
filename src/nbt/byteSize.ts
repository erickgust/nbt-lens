import type { NbtNode } from "./node";

const containerSizes = new WeakMap<NbtNode, number>();

function modifiedUtf8Length(text: string): number {
  let length = 0;
  for (let index = 0; index < text.length; index++) {
    const unit = text.charCodeAt(index);
    length += unit >= 0x01 && unit <= 0x7f ? 1 : unit <= 0x7ff ? 2 : 3;
  }
  return length;
}

function sumContainer(node: NbtNode, sum: () => number): number {
  const cached = containerSizes.get(node);
  if (cached !== undefined) return cached;

  const size = sum();
  containerSizes.set(node, size);
  return size;
}

export function getPayloadByteSize(node: NbtNode): number {
  switch (node.nodeType) {
    case "Byte":
      return 1;
    case "Short":
      return 2;
    case "Int":
    case "Float":
      return 4;
    case "Long":
    case "Double":
      return 8;
    case "String":
      return 2 + modifiedUtf8Length(node.value);
    case "ByteArray":
    case "IntArray":
    case "LongArray":
      return 4 + node.value.byteLength;
    case "List":
      return sumContainer(node, () =>
        node.children.reduce(
          (total, child) => total + getPayloadByteSize(child),
          5,
        ),
      );
    case "Compound":
      return sumContainer(node, () =>
        node.children.reduce(
          (total, child) =>
            total +
            3 +
            modifiedUtf8Length(child.name) +
            getPayloadByteSize(child),
          1,
        ),
      );
  }
}
