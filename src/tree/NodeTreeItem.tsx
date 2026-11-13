import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { memo, type MouseEvent } from "react";
import { getNodeDisplayValue } from "../nbt/format";
import { nodeTypeColorClass, nodeTypeShortLabel } from "../nbt/nodeTypeStyle";
import type { VisibleNbtRow } from "./tree";

type NodeTreeItemProps = {
  id: string;
  row: VisibleNbtRow;
  start: number;
  size: number;
  isSelected: boolean;
  isSearchMatch: boolean;
  onSelectNode: (nodeId: string) => void;
  onToggleNode: (nodeId: string) => void;
};

function NodeTreeItem({
  id,
  row,
  start,
  size,
  isSelected,
  isSearchMatch,
  onSelectNode,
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
      id={id}
      role="treeitem"
      aria-level={depth + 1}
      aria-posinset={row.positionInSet}
      aria-setsize={row.setSize}
      aria-selected={isSelected}
      aria-expanded={expanded}
      aria-label={`${name}, ${nodeType}, ${value}`}
      onClick={() => onSelectNode(node.id)}
      className={clsx(
        "absolute top-0 left-0 flex w-full cursor-pointer items-stretch border-l-2",
        isSelected
          ? "border-accent bg-tint"
          : "border-transparent hover:bg-hover",
      )}
      style={{ height: size, transform: `translateY(${start}px)` }}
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
          className="relative grid w-[18px] shrink-0 cursor-pointer place-items-center text-dim before:absolute before:-inset-x-[3px] before:inset-y-0 hover:text-fg focus-visible:outline-1 focus-visible:outline-accent"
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
          "mr-[9px] grid h-4 w-7 shrink-0 place-items-center self-center text-2xs font-bold text-fg",
          nodeTypeColorClass[nodeType],
        )}
      >
        {nodeTypeShortLabel[nodeType]}
      </span>
      <span
        className={clsx(
          "self-center text-xs whitespace-nowrap",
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
        className="ml-[11px] min-w-0 flex-1 self-center truncate pr-3 text-2xs text-dim"
        title={value}
      >
        {value}
      </span>
    </div>
  );
}

export default memo(NodeTreeItem);
