import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { memo, type MouseEvent } from "react";
import type { VisibleNbtRow } from "../types/browser";
import { getNodeDisplayValue } from "../utils/format";
import {
  nodeTypeColorClass,
  nodeTypeShortLabel,
} from "../utils/nodeTypeColors";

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
        "flex items-stretch w-full h-full border-l-2 select-none cursor-pointer",
        isSelected
          ? "border-accent bg-tint"
          : "border-transparent hover:bg-hover",
      )}
    >
      {Array.from({ length: depth }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="block w-3.5 shrink-0 border-r border-guide"
        />
      ))}
      {expanded === undefined ? (
        <span aria-hidden="true" className="w-[18px] shrink-0" />
      ) : (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`${expanded ? "Collapse" : "Expand"} ${name}`}
          title={`${expanded ? "Collapse" : "Expand"} ${name}`}
          onClick={handleToggle}
          className="relative w-[18px] shrink-0 grid place-items-center text-dim cursor-pointer before:absolute before:inset-y-0 before:-inset-x-[3px] hover:text-fg focus-visible:outline-1 focus-visible:outline-accent"
        >
          <ChevronDown
            strokeWidth={1.5}
            absoluteStrokeWidth
            aria-hidden="true"
            className={clsx("size-3", !expanded && "-rotate-90")}
          />
        </button>
      )}
      <span
        aria-hidden="true"
        title={nodeType}
        className={clsx(
          "w-7 h-4 shrink-0 self-center grid place-items-center mr-[9px] text-[10px] font-bold text-fg",
          nodeTypeColorClass[nodeType],
        )}
      >
        {nodeTypeShortLabel[nodeType]}
      </span>
      <span
        className={clsx(
          "self-center whitespace-nowrap text-xs",
          isSelected && "font-bold",
          isSearchMatch && "bg-accent text-accent-fg",
          isSearchMatch &&
            isSelected &&
            "outline-1 outline-offset-1 outline-accent",
        )}
        title={name}
      >
        {name}
      </span>
      <span
        className="flex-1 min-w-0 self-center ml-[11px] pr-3 truncate text-[11px] text-dim"
        title={value}
      >
        {value}
      </span>
    </div>
  );
}

export default memo(NodeTreeItem);
