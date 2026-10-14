import type { FlattenedNbtNode } from "../types/nbt";
import { isContainer } from "./isContainer";

function getSearchRank(row: FlattenedNbtNode, query: string): 0 | 1 | 2 | null {
  const name = row.node.name.toLowerCase();
  if (name === query) return 0;
  if (name.includes(query)) return 1;
  if (row.path.toLowerCase().includes(query)) return 2;

  if (isContainer(row.node) || ArrayBuffer.isView(row.node.value)) return null;
  return String(row.node.value).toLowerCase().includes(query) ? 2 : null;
}

export function matchesSearch(row: FlattenedNbtNode, query: string): boolean {
  return getSearchRank(row, query) !== null;
}

export type SearchMatch = {
  row: FlattenedNbtNode;
  index: number;
};

export function searchNodes(
  rows: FlattenedNbtNode[],
  query: string,
): SearchMatch[] {
  if (!query) return [];

  const buckets: SearchMatch[][] = [[], [], []];
  rows.forEach((row, index) => {
    const rank = getSearchRank(row, query);
    if (rank !== null) buckets[rank].push({ row, index });
  });

  // Preserve tree order among matches with the same rank.
  return buckets.flat();
}

export function getAncestorIds(
  rows: FlattenedNbtNode[],
  index: number,
): string[] {
  const ids: string[] = [];
  let depth = rows[index].depth;

  // Depth identifies real parents even when node names contain dots.
  for (let i = index - 1; i >= 0 && depth > 0; i--) {
    if (rows[i].depth < depth) {
      ids.push(rows[i].node.id);
      depth = rows[i].depth;
    }
  }

  return ids;
}
