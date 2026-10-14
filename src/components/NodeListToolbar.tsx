import { ArrowDown, ArrowUp } from "lucide-react";
import type { NbtFileState } from "../hooks/useNbtFile";
import { numberFormatter } from "../utils/format";

type NodeListToolbarProps = {
  totalNodeCount: number;
  isSearching: boolean;
  matchCount: number;
  activeMatchIndex: number;
  onSelectPreviousMatch: () => void;
  onSelectNextMatch: () => void;
  nbtFileState: NbtFileState;
};

export default function NodeListToolbar({
  totalNodeCount,
  isSearching,
  matchCount,
  activeMatchIndex,
  onSelectPreviousMatch,
  onSelectNextMatch,
  nbtFileState,
}: NodeListToolbarProps) {
  const formattedNodeCount = numberFormatter.format(totalNodeCount);
  const currentMatchNumber = numberFormatter.format(
    Math.min(activeMatchIndex + 1, matchCount),
  );
  const formattedMatchCount = numberFormatter.format(matchCount);
  const matchLabel = matchCount === 1 ? "match" : "matches";
  const matchSummary = `${currentMatchNumber} of ${formattedMatchCount} ${matchLabel} · ${formattedNodeCount} total nodes`;

  return (
    <div className="shrink-0 flex justify-between items-center text-[13px] border-b border-zinc-300 pb-2">
      <div className="flex items-center gap-2">
        <span>
          {isSearching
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
              disabled={matchCount === 0}
              onClick={onSelectPreviousMatch}
              className="rounded p-1 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next match"
              title="Next match (Enter)"
              disabled={matchCount === 0}
              onClick={onSelectNextMatch}
              className="rounded p-1 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowDown className="size-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <span>
        {nbtFileState.status === "reading" && "Loading and parsing…"}
        {nbtFileState.status === "success" &&
          `Parsed locally in ${numberFormatter.format(
            nbtFileState.parseDurationMs,
          )} ms`}
        {nbtFileState.status === "error" && nbtFileState.message}
      </span>
    </div>
  );
}
