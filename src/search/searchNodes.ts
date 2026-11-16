import { isContainer, type NbtNode } from "../nbt/node";
import type { NbtTreeModel } from "../tree/tree";

type JoinedText = { text: string; starts: Uint32Array };

export type SearchIndex = {
  model: NbtTreeModel;
  names?: JoinedText;
  values?: JoinedText;
  paths?: JoinedText;
};

type SearchNodeResult = {
  results: readonly number[];
  isMatch: (nodeIndex: number) => boolean;
};

const NO_MATCH = 0;
const EXACT_NAME = 1;
const PARTIAL_NAME = 2;
const PATH_OR_VALUE = 3;

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function createSearchIndex(model: NbtTreeModel): SearchIndex {
  return { model };
}

function getSearchableValue(node: NbtNode): string | null {
  if (isContainer(node) || ArrayBuffer.isView(node.value)) return null;
  return String(node.value).toLowerCase();
}

function joinText(
  count: number,
  textOf: (nodeIndex: number) => string | null,
): JoinedText {
  const parts: string[] = [];
  const starts = new Uint32Array(count + 1);
  let length = 0;
  for (let nodeIndex = 0; nodeIndex < count; nodeIndex++) {
    starts[nodeIndex] = length;
    const text = textOf(nodeIndex);
    if (text) {
      parts.push(text);
      length += text.length;
    }
  }
  starts[count] = length;
  return { text: parts.join(""), starts };
}

function getNames(index: SearchIndex): JoinedText {
  const { nodes } = index.model;
  return (index.names ??= joinText(nodes.length, (nodeIndex) =>
    nodes[nodeIndex]!.name.toLowerCase(),
  ));
}

function getValues(index: SearchIndex): JoinedText {
  const { nodes } = index.model;
  return (index.values ??= joinText(nodes.length, (nodeIndex) =>
    getSearchableValue(nodes[nodeIndex]!),
  ));
}

function getPaths(index: SearchIndex): JoinedText {
  const { nodes, parents } = index.model;
  const paths: string[] = [];
  return (index.paths ??= joinText(nodes.length, (nodeIndex) => {
    const { name } = nodes[nodeIndex]!;
    const parent = parents[nodeIndex]!;
    const path = parent === -1 ? name : `${paths[parent]}.${name}`;
    paths[nodeIndex] = path;
    return path.toLowerCase();
  }));
}

function findNodeAt(starts: Uint32Array, offset: number): number {
  let low = 0;
  let high = starts.length - 2;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (starts[middle]! <= offset) low = middle;
    else high = middle - 1;
  }
  return low;
}

function forEachMatch(
  { text, starts }: JoinedText,
  query: string,
  onMatch: (nodeIndex: number, offset: number) => void,
): void {
  let offset = text.indexOf(query);
  while (offset !== -1) {
    const nodeIndex = findNodeAt(starts, offset);
    const end = starts[nodeIndex + 1]!;
    const fitsInNode = offset + query.length <= end;
    if (fitsInNode) onMatch(nodeIndex, offset);
    offset = text.indexOf(query, fitsInNode ? end : offset + 1);
  }
}

const noMatches: SearchNodeResult = { results: [], isMatch: () => false };

export function searchNodes(
  index: SearchIndex,
  query: string,
): SearchNodeResult {
  const normalizedQuery = normalizeQuery(query);
  if (!normalizedQuery) return noMatches;

  const ranks = new Uint8Array(index.model.nodes.length);
  const names = getNames(index);
  forEachMatch(names, normalizedQuery, (nodeIndex, offset) => {
    const isWholeName =
      offset === names.starts[nodeIndex] &&
      names.starts[nodeIndex + 1]! - offset === normalizedQuery.length;
    ranks[nodeIndex] = isWholeName ? EXACT_NAME : PARTIAL_NAME;
  });

  function markPathOrValue(nodeIndex: number) {
    if (ranks[nodeIndex] === NO_MATCH) ranks[nodeIndex] = PATH_OR_VALUE;
  }
  if (normalizedQuery.includes(".")) {
    forEachMatch(getPaths(index), normalizedQuery, markPathOrValue);
  }
  forEachMatch(getValues(index), normalizedQuery, markPathOrValue);

  const buckets: [number[], number[], number[]] = [[], [], []];
  for (let nodeIndex = 0; nodeIndex < ranks.length; nodeIndex++) {
    const rank = ranks[nodeIndex]!;
    if (rank !== NO_MATCH) buckets[rank - 1]!.push(nodeIndex);
  }

  return {
    results: buckets[0].concat(buckets[1], buckets[2]),
    isMatch: (nodeIndex) => ranks[nodeIndex] !== NO_MATCH,
  };
}
