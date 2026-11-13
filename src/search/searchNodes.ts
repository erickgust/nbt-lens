import { isContainer, type NbtNode } from "../nbt/node";
import { formatNodePath, type IndexedNbtRow } from "../tree/tree";

type SearchEntry = {
  row: IndexedNbtRow;
  name: string;
  path: string;
  value: string | null;
};

type SearchIndex = readonly SearchEntry[];

type SearchNodeResult = {
  results: IndexedNbtRow[];
  matchedIds: ReadonlySet<string>;
};

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

function getSearchableValue(node: NbtNode): string | null {
  if (isContainer(node) || ArrayBuffer.isView(node.value)) return null;
  return String(node.value).toLowerCase();
}

export function createSearchIndex(rows: readonly IndexedNbtRow[]): SearchIndex {
  return rows.map((row) => ({
    row,
    name: row.node.name.toLowerCase(),
    path: formatNodePath(row.pathSegments).toLowerCase(),
    value: getSearchableValue(row.node),
  }));
}

function getSearchRank(entry: SearchEntry, query: string): 0 | 1 | 2 | null {
  if (entry.name === query) return 0;
  if (entry.name.includes(query)) return 1;
  if (query.includes(".") && entry.path.includes(query)) return 2;
  return entry.value?.includes(query) ? 2 : null;
}

export function searchNodes(
  index: SearchIndex,
  query: string,
): SearchNodeResult {
  const normalizedQuery = normalizeQuery(query);
  const matchedIds = new Set<string>();

  if (!normalizedQuery) return { results: [], matchedIds };

  const buckets: [IndexedNbtRow[], IndexedNbtRow[], IndexedNbtRow[]] = [
    [],
    [],
    [],
  ];
  for (const entry of index) {
    const rank = getSearchRank(entry, normalizedQuery);
    if (rank !== null) {
      buckets[rank].push(entry.row);
      matchedIds.add(entry.row.node.id);
    }
  }

  return { results: buckets[0].concat(buckets[1], buckets[2]), matchedIds };
}
