import type { IndexedNbtRow } from "../types/nbt";

function getSearchRank(row: IndexedNbtRow, query: string): 0 | 1 | 2 | null {
  if (row.normalizedName === query) return 0;
  if (row.normalizedName.includes(query)) return 1;
  if (row.normalizedPath.includes(query)) return 2;
  return row.normalizedValue?.includes(query) ? 2 : null;
}

export type SearchMatch = {
  row: IndexedNbtRow;
  index: number;
};

export function searchNodes(
  rows: readonly IndexedNbtRow[],
  query: string,
): SearchMatch[] {
  if (!query) return [];

  const buckets: [SearchMatch[], SearchMatch[], SearchMatch[]] = [[], [], []];
  rows.forEach((row, index) => {
    const rank = getSearchRank(row, query);
    if (rank !== null) buckets[rank].push({ row, index });
  });

  return buckets.flat();
}
