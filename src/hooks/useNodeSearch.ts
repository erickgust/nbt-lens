import { useDeferredValue, useMemo, useState } from "react";
import type { IndexedNbtRow } from "../types/nbt";
import { searchNodes } from "../utils/searchNodes";

export function useNodeSearch(rows: readonly IndexedNbtRow[]) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = deferredQuery.trim().toLowerCase();
  const isPending = query.trim().toLowerCase() !== normalizedQuery;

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
    isPending,
    results,
    matchedIds,
    setQuery,
  };
}
