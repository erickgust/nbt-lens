import type { FlattenedNbtNode } from "../types/nbt";
import { isContainer } from "./isContainer";

export function matchesSearch(row: FlattenedNbtNode, query: string): boolean {
  const path = row.path.toLowerCase();
  const name = row.node.name.toLowerCase();

  if (path.includes(query) || name.includes(query)) return true;

  const arrayTypes = ["ByteArray", "IntArray", "LongArray"];

  if (arrayTypes.includes(row.node.nodeType)) return false;
  if (isContainer(row.node)) return false;

  const value = String(row.node.value).toLowerCase();

  return value.includes(query);
}

export function searchNodes(
  rows: FlattenedNbtNode[],
  query: string,
): FlattenedNbtNode[] {
  const matchingRows = rows.filter((row) => matchesSearch(row, query));
  const shownAncestors: FlattenedNbtNode[] = [];

  return matchingRows.map((row) => {
    while (
      shownAncestors.length > 0 &&
      (shownAncestors[shownAncestors.length - 1].depth >= row.depth ||
        !row.path.startsWith(
          `${shownAncestors[shownAncestors.length - 1].path}.`,
        ))
    ) {
      shownAncestors.pop();
    }

    const displayRow = { ...row, depth: shownAncestors.length };
    shownAncestors.push(row);
    return displayRow;
  });
}
