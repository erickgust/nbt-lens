import type { FlattenedNbtNode, NbtNode } from "../types/nbt";
import { isContainer } from "./isContainer";

export function flattenNodes(
  node: NbtNode,
  depth = 0,
  parentPath = "root",
): FlattenedNbtNode[] {
  const rows: FlattenedNbtNode[] = [];

  function visit(node: NbtNode, depth: number, parentPath: string): void {
    const path = `${parentPath}.${node.name}`;

    rows.push({ node, depth, path });

    if (isContainer(node)) {
      node.children.forEach((child) => visit(child, depth + 1, path));
    }
  }

  visit(node, depth, parentPath);
  return rows;
}

export function getVisibleNodes(
  node: NbtNode,
  expandedIds: Set<string>,
  depth = 0,
  parentPath = "root",
): FlattenedNbtNode[] {
  const rows: FlattenedNbtNode[] = [];

  function visit(node: NbtNode, depth: number, parentPath: string): void {
    const path = `${parentPath}.${node.name}`;
    const hasChildren = isContainer(node) && node.children.length > 0;
    const expanded = hasChildren && expandedIds.has(node.id);

    rows.push({
      node,
      depth,
      path,
      expanded: hasChildren ? expanded : undefined,
    });

    if (!expanded || !isContainer(node)) return;

    node.children.forEach((child) => visit(child, depth + 1, path));
  }

  visit(node, depth, parentPath);
  return rows;
}
