import type { NbtContainerNode, NbtNode } from "../types/nbt";

export function isContainer(node: NbtNode): node is NbtContainerNode {
  return node.nodeType === "Compound" || node.nodeType === "List";
}
