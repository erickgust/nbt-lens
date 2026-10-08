import type { FlattenedNbtNode, NbtNode } from "../types/nbt";
import { isContainer } from "./isContainer";

export function flattenNodes(
  node: NbtNode,
  depth = 0,
  parentPath = "root",
): FlattenedNbtNode[] {
  const path = `${parentPath}.${node.name}`;
  const row: FlattenedNbtNode = { depth, path, node };

  if (!isContainer(node)) {
    return [row];
  }

  return [
    row,
    ...node.children.flatMap((child) => flattenNodes(child, depth + 1, path)),
  ];
}

export function getVisibleNodes(
  node: NbtNode,
  expandedIds: Set<string>,
  depth = 0,
  parentPath = "root",
): FlattenedNbtNode[] {
  const path = `${parentPath}.${node.name}`;
  const hasChildren = isContainer(node) && node.children.length > 0;
  const expanded = hasChildren && expandedIds.has(node.id);

  const current: FlattenedNbtNode = {
    node,
    depth,
    path,
    expanded: hasChildren ? expanded : undefined,
  };

  if (!expanded || !isContainer(node)) {
    return [current];
  }

  return [
    current,
    ...node.children.flatMap((child) =>
      getVisibleNodes(child, expandedIds, depth + 1, path),
    ),
  ];
}
