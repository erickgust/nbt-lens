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
  const matches = formatCount(matchCount, "match", "matches");
  const matchSummary =
    activeMatchIndex === null
      ? `${matches} · ${nodeCount} total`
      : `${numberFormatter.format(activeMatchIndex + 1)} of ${matches} · ${nodeCount} total`;

  return (
    <div className="flex min-h-[30px] shrink-0 items-center justify-between gap-x-4 border-b border-line bg-panel px-3 py-1 text-2xs tracking-[1.5px] text-dim uppercase tabular-nums">
      <span
        className={isSearching ? "text-accent" : undefined}
        aria-live="polite"
      >
        {isPending
          ? "Searching…"
          : isSearching
            ? matchCount === 0
              ? "No matching nodes"
              : matchSummary
            : nodeCount}
      </span>
      <span className="ml-auto text-right" aria-live="polite">
        {!isSearching &&
          `Parsed locally in ${numberFormatter.format(parseDurationMs)} ms`}
      </span>
      {isSearching && (
        <div className="-my-1 -mr-1.5 flex">
          <button
            type="button"
            aria-label="Previous match"
            title="Previous match (Shift+Enter)"
            disabled={isPending || matchCount === 0}
            onClick={search.selectPreviousMatch}
            className="cursor-pointer p-1.5 text-fg hover:bg-hover hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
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
            className="cursor-pointer p-1.5 text-fg hover:bg-hover hover:text-accent disabled:cursor-not-allowed disabled:opacity-35"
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
