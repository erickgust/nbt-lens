import { isContainer, type NbtNode } from "../nbt/node";
import type { NbtTreeModel } from "../tree/tree";

type SearchEntry = {
  name: string;
  path: string;
  value: string | null;
};

type SearchIndex = readonly SearchEntry[];

type SearchNodeResult = {
  results: readonly number[];
  isMatch: (nodeIndex: number) => boolean;
};

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

function getSearchableValue(node: NbtNode): string | null {
  if (isContainer(node) || ArrayBuffer.isView(node.value)) return null;
  return String(node.value).toLowerCase();
}

export function createSearchIndex(model: NbtTreeModel): SearchIndex {
  const paths: string[] = [];
  return model.nodes.map((node, nodeIndex) => {
    const parent = model.parents[nodeIndex]!;
    paths[nodeIndex] =
      parent === -1 ? node.name : `${paths[parent]}.${node.name}`;
    return {
      name: node.name.toLowerCase(),
      path: paths[nodeIndex]!.toLowerCase(),
      value: getSearchableValue(node),
    };
  });
}

function getSearchRank(entry: SearchEntry, query: string): 0 | 1 | 2 | null {
  if (entry.name === query) return 0;
  if (entry.name.includes(query)) return 1;
  if (query.includes(".") && entry.path.includes(query)) return 2;
  return entry.value?.includes(query) ? 2 : null;
}

const noMatches: SearchNodeResult = { results: [], isMatch: () => false };

export function searchNodes(
  index: SearchIndex,
  query: string,
): SearchNodeResult {
  const normalizedQuery = normalizeQuery(query);
  if (!normalizedQuery) return noMatches;

  const matched = new Set<number>();
  const buckets: [number[], number[], number[]] = [[], [], []];
  index.forEach((entry, nodeIndex) => {
    const rank = getSearchRank(entry, normalizedQuery);
    if (rank !== null) {
      buckets[rank].push(nodeIndex);
      matched.add(nodeIndex);
    }
  });

  return {
    results: buckets[0].concat(buckets[1], buckets[2]),
    isMatch: (nodeIndex) => matched.has(nodeIndex),
  };
}
