import { ArrowDown, ArrowUp } from "lucide-react";
import { formatCount, numberFormatter } from "../nbt/format";
import type { NodeSearch } from "./useNodeSearch";

type NodeListToolbarProps = {
  search: NodeSearch;
  totalNodeCount: number;
  parseDurationMs: number;
};

export default function NodeListToolbar({
  search,
  totalNodeCount,
  parseDurationMs,
}: NodeListToolbarProps) {
  const { isSearching, isPending, activeMatchIndex } = search;
  const matchCount = search.results.length;
  const nodeCount = formatCount(totalNodeCount, "node", "nodes");
  const [nodeCountValue, nodeCountLabel] = nodeCount.split(" ");
  const matches = formatCount(matchCount, "match", "matches");
  const matchSummary =
    activeMatchIndex === null
      ? `${matches} · ${nodeCount} total`
      : `${numberFormatter.format(activeMatchIndex + 1)} of ${matches} · ${nodeCount} total`;

  return (
    <div className="flex min-h-7 shrink-0 items-center justify-between gap-x-4 border-b border-line px-3 text-label text-fg-3 uppercase">
      <span
        className={isSearching ? "text-fg-2" : undefined}
        aria-live="polite"
      >
        {isPending ? (
          "Searching…"
        ) : isSearching ? (
          matchCount === 0 ? (
            "No matching nodes"
          ) : (
            matchSummary
          )
        ) : (
          <>
            <span className="text-fg-2">{nodeCountValue}</span> {nodeCountLabel}
          </>
        )}
      </span>
      <span className="ml-auto text-right" aria-live="polite">
        {!isSearching && (
          <>
            Parsed locally in{" "}
            <span className="text-fg-2">
              {numberFormatter.format(parseDurationMs)}
            </span>{" "}
            ms
          </>
        )}
      </span>
      {isSearching && (
        <div className="-mr-2 flex">
          <button
            type="button"
            aria-label="Previous match"
            title="Previous match (Shift+Enter)"
            disabled={isPending || matchCount === 0}
            onClick={search.selectPreviousMatch}
            className="cursor-pointer rounded-xs p-2 text-fg-2 hover:bg-hover hover:text-fg disabled:cursor-not-allowed disabled:text-fg-4"
          >
            <ArrowUp
              className="size-3"
              strokeWidth={1.5}
              absoluteStrokeWidth
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            aria-label="Next match"
            title="Next match (Enter)"
            disabled={isPending || matchCount === 0}
            onClick={search.selectNextMatch}
            className="cursor-pointer rounded-xs p-2 text-fg-2 hover:bg-hover hover:text-fg disabled:cursor-not-allowed disabled:text-fg-4"
          >
            <ArrowDown
              className="size-3"
              strokeWidth={1.5}
              absoluteStrokeWidth
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </div>
  );
}
