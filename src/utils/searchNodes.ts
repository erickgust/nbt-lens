import type { IndexedNbtRow } from "../types/nbt";

type SearchNodeResult = {
  results: IndexedNbtRow[];
  matchedIds: ReadonlySet<string>;
};

function getSearchRank(row: IndexedNbtRow, query: string): 0 | 1 | 2 | null {
  if (row.normalizedName === query) return 0;
  if (row.normalizedName.includes(query)) return 1;
  if (query.includes(".") && row.normalizedPath.includes(query)) return 2;
  return row.normalizedValue?.includes(query) ? 2 : null;
}

export function searchNodes(
  rows: readonly IndexedNbtRow[],
  query: string,
): SearchNodeResult {
  const matchedIds = new Set<string>();

  if (!query) return { results: [], matchedIds };

  const buckets: [IndexedNbtRow[], IndexedNbtRow[], IndexedNbtRow[]] = [
    [],
    [],
    [],
  ];
  rows.forEach((row) => {
    const rank = getSearchRank(row, query);
    if (rank !== null) {
      buckets[rank].push(row);
      matchedIds.add(row.node.id);
    }
  });

  return { results: buckets[0].concat(buckets[1], buckets[2]), matchedIds };
}
