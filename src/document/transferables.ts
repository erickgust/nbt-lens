import { isContainer, type NbtNode } from "../nbt/node";

/** Only for a tree whose buffers the caller can relinquish after sending. */
export function getNbtTransferables(root: NbtNode): ArrayBuffer[] {
  const buffers = new Set<ArrayBuffer>();

  function visit(node: NbtNode): void {
    if (isContainer(node)) {
      node.children.forEach(visit);
      return;
    }
    if (!ArrayBuffer.isView(node.value)) return;

    const { buffer, byteOffset, byteLength } = node.value;
    // nbtify creates dedicated arrays. For other views, conservatively clone:
    // never transfer unseen bytes or change offsets/sharing by slicing views.
    if (
      buffer instanceof ArrayBuffer &&
      byteOffset === 0 &&
      byteLength === buffer.byteLength
    ) {
      buffers.add(buffer);
    }
  }

  visit(root);
  return [...buffers];
}
