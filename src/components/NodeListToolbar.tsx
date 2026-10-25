import { ArrowDown, ArrowUp } from "lucide-react";
import type { DocumentState } from "../hooks/useNbtDocument";
import { formatCount, numberFormatter } from "../utils/format";

type NodeListToolbarProps = {
  totalNodeCount: number;
  isSearching: boolean;
  isSearchPending: boolean;
  matchCount: number;
  activeMatchIndex: number | null;
  onSelectPreviousMatch: () => void;
  onSelectNextMatch: () => void;
  documentState: DocumentState;
};

export default function NodeListToolbar({
  totalNodeCount,
  isSearching,
  isSearchPending,
  matchCount,
  activeMatchIndex,
  onSelectPreviousMatch,
  onSelectNextMatch,
  documentState,
}: NodeListToolbarProps) {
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
        {isSearchPending
          ? "Searching…"
          : isSearching
            ? matchCount === 0
              ? "No matching nodes"
              : matchSummary
            : nodeCount}
      </span>
      <span className="ml-auto text-right" aria-live="polite">
        {documentState.status === "ready" &&
          !isSearching &&
          `Parsed locally in ${numberFormatter.format(
            documentState.current.parseDurationMs,
          )} ms`}
      </span>
      {isSearching && (
        <div className="flex -my-1 -mr-1.5">
          <button
            type="button"
            aria-label="Previous match"
            title="Previous match (Shift+Enter)"
            disabled={isSearchPending || matchCount === 0}
            onClick={onSelectPreviousMatch}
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
            disabled={isSearchPending || matchCount === 0}
            onClick={onSelectNextMatch}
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
