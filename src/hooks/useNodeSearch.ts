import { useDeferredValue, useMemo, useState } from "react";
import type { FlattenedNbtNode } from "../types/nbt";
import { searchNodes } from "../utils/searchNodes";

export function useNodeSearch(rows: FlattenedNbtNode[]) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = query.trim()
    ? deferredQuery.trim().toLowerCase()
    : "";

  const results = useMemo(
    () => searchNodes(rows, normalizedQuery),
    [rows, normalizedQuery],
  );
  const matchedIds = useMemo(
    () => new Set(results.map(({ row }) => row.node.id)),
    [results],
  );

  return {
    query,
    normalizedQuery,
    results,
    matchedIds,
    setQuery,
  };
}
