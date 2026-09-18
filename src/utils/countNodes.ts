import type { NbtNode } from "../types/nbt";
import { isContainer } from "./isContainer";

export function countNodes(node: NbtNode): number {
  return isContainer(node)
    ? 1 + node.children.reduce((total, child) => total + countNodes(child), 0)
    : 1;
}
