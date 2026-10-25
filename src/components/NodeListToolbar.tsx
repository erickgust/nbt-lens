import { ArrowDown, ArrowUp } from "lucide-react";
import type { DocumentState } from "../hooks/useNbtDocument";
import { numberFormatter } from "../utils/format";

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
  const formattedNodeCount = numberFormatter.format(totalNodeCount);
  const formattedMatchCount = numberFormatter.format(matchCount);
  const matchLabel = matchCount === 1 ? "match" : "matches";
  const matchSummary =
    activeMatchIndex === null
      ? `${formattedMatchCount} ${matchLabel} · ${formattedNodeCount} total nodes`
      : `${numberFormatter.format(activeMatchIndex + 1)} of ${formattedMatchCount} ${matchLabel} · ${formattedNodeCount} total nodes`;

  return (
    <div className="shrink-0 flex justify-between items-center gap-4 h-[30px] px-3 border-b border-line bg-panel text-[10px] tracking-[1.5px] uppercase text-dim">
      <div className="flex items-center gap-2" aria-live="polite">
        <span className={isSearching ? "text-accent" : undefined}>
          {isSearchPending
            ? "Searching…"
            : isSearching
              ? matchCount === 0
                ? "No matching nodes"
                : matchSummary
              : `${formattedNodeCount} nodes`}
        </span>
        {isSearching && (
          <div className="flex">
            <button
              type="button"
              aria-label="Previous match"
              title="Previous match (Shift+Enter)"
              disabled={isSearchPending || matchCount === 0}
              onClick={onSelectPreviousMatch}
              className="p-0.5 text-fg cursor-pointer hover:text-accent hover:bg-hover disabled:opacity-35 disabled:cursor-not-allowed"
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
              className="p-0.5 text-fg cursor-pointer hover:text-accent hover:bg-hover disabled:opacity-35 disabled:cursor-not-allowed"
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
      <span className="truncate text-right" aria-live="polite">
        {documentState.status === "loading" &&
          `Opening ${documentState.pendingFile.name}…`}
        {documentState.status === "ready" &&
          `Parsed locally in ${numberFormatter.format(
            documentState.current.parseDurationMs,
          )} ms`}
        {documentState.status === "error" && documentState.message}
      </span>
    </div>
  );
}
