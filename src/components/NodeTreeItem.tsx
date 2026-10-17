import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { memo, type CSSProperties, type MouseEvent } from "react";
import type { VisibleNbtRow } from "../types/browser";
import { getNodeDisplayValue } from "../utils/format";

type NodeTreeItemProps = {
  row: VisibleNbtRow;
  isSelected: boolean;
  isSearchMatch: boolean;
  onToggleNode: (nodeId: string) => void;
};

function NodeTreeItem({
  row,
  isSelected,
  isSearchMatch,
  onToggleNode,
}: NodeTreeItemProps) {
  const { node, depth, expanded } = row;
  const { name, nodeType } = node;
  const value = getNodeDisplayValue(node);

  function handleToggle(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    onToggleNode(node.id);
  }

  return (
    <div
      className={clsx(
        "grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 pl-[calc(0.5rem+var(--depth)*1rem)] cursor-default",
        isSelected
          ? "bg-gray-100"
          : isSearchMatch
            ? "bg-amber-100/60 hover:bg-amber-100"
            : "hover:bg-zinc-100",
      )}
      style={{ "--depth": depth } as CSSProperties}
    >
      <span className="min-w-0 text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_minmax(0,1fr)] gap-2 items-center">
        {expanded === undefined ? (
          <span aria-hidden="true" />
        ) : (
          <button
            type="button"
            tabIndex={-1}
            aria-label={`${expanded ? "Collapse" : "Expand"} ${name}`}
            title={`${expanded ? "Collapse" : "Expand"} ${name}`}
            onClick={handleToggle}
            className="rounded hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-zinc-700"
          >
            <ChevronDown
              aria-hidden="true"
              className={clsx("size-4", !expanded && "-rotate-90")}
            />
          </button>
        )}
        <span className="col-start-2 truncate" title={name}>
          {name}
        </span>
      </span>
      <span className="font-mono text-xs mt-1">{nodeType}</span>
      <span className="truncate font-mono text-xs mt-1" title={value}>
        {value}
      </span>
    </div>
  );
}

export default memo(NodeTreeItem);
