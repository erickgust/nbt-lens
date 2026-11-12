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
    <div className="shrink-0 flex justify-between items-center gap-x-4 min-h-[30px] px-3 py-1 border-b border-line bg-panel text-2xs tracking-[1.5px] uppercase tabular-nums text-dim">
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
        <div className="flex -my-1 -mr-1.5">
          <button
            type="button"
            aria-label="Previous match"
            title="Previous match (Shift+Enter)"
            disabled={isPending || matchCount === 0}
            onClick={search.selectPreviousMatch}
            className="p-1.5 text-fg cursor-pointer hover:text-accent hover:bg-hover disabled:opacity-35 disabled:cursor-not-allowed"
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
            className="p-1.5 text-fg cursor-pointer hover:text-accent hover:bg-hover disabled:opacity-35 disabled:cursor-not-allowed"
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
