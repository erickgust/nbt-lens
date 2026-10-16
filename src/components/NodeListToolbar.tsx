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
    <div className="shrink-0 flex justify-between items-center gap-4 text-[13px] border-b border-zinc-300 pb-2">
      <div className="flex items-center gap-2" aria-live="polite">
        <span>
          {isSearchPending
            ? "Searching…"
            : isSearching
              ? matchCount === 0
                ? "No matching nodes"
                : matchSummary
              : `${formattedNodeCount} nodes`}
        </span>
        {isSearching && (
          <div className="flex gap-1">
            <button
              type="button"
              aria-label="Previous match"
              title="Previous match (Shift+Enter)"
              disabled={isSearchPending || matchCount === 0}
              onClick={onSelectPreviousMatch}
              className="rounded p-1 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next match"
              title="Next match (Enter)"
              disabled={isSearchPending || matchCount === 0}
              onClick={onSelectNextMatch}
              className="rounded p-1 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowDown className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <span className="text-right" aria-live="polite">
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
