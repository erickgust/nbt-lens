import type { IndexedNbtRow } from "../types/nbt";

function getSearchRank(row: IndexedNbtRow, query: string): 0 | 1 | 2 | null {
  if (row.normalizedName === query) return 0;
  if (row.normalizedName.includes(query)) return 1;
  if (row.normalizedPath.includes(query)) return 2;
  return row.normalizedValue?.includes(query) ? 2 : null;
}

export function searchNodes(
  rows: readonly IndexedNbtRow[],
  query: string,
): IndexedNbtRow[] {
  if (!query) return [];

  const buckets: [IndexedNbtRow[], IndexedNbtRow[], IndexedNbtRow[]] = [
    [],
    [],
    [],
  ];
  rows.forEach((row) => {
    const rank = getSearchRank(row, query);
    if (rank !== null) buckets[rank].push(row);
  });

  return buckets.flat();
}
