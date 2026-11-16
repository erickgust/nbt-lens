import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import { memo, type CSSProperties, type MouseEvent } from "react";
import { getNodeDisplayValue, getNodePreview } from "../nbt/format";
import { nodeTypeShortLabel } from "../nbt/nodeTypeStyle";
import type { NbtRow } from "./tree";

type NodeTreeItemProps = NbtRow & {
  id: string;
  expanded: boolean | undefined;
  start: number;
  size: number;
  isSelected: boolean;
  isSearchMatch: boolean;
  activeGuide: number;
  onSelectNode: (nodeIndex: number) => void;
  onToggleNode: (nodeIndex: number) => void;
};

function NodeTreeItem({
  id,
  nodeIndex,
  node,
  depth,
  positionInSet,
  setSize,
  expanded,
  start,
  size,
  isSelected,
  isSearchMatch,
  activeGuide,
  onSelectNode,
  onToggleNode,
}: NodeTreeItemProps) {
  const { name, nodeType } = node;
  const value = getNodeDisplayValue(node);
  const preview = expanded ? value : getNodePreview(node);

  function handleToggle(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    onToggleNode(nodeIndex);
  }

  return (
    <div
      id={id}
      role="treeitem"
      aria-level={depth + 1}
      aria-posinset={positionInSet}
      aria-setsize={setSize}
      aria-selected={isSelected}
      aria-expanded={expanded}
      aria-label={`${name}, ${nodeType}, ${value}`}
      onClick={() => onSelectNode(nodeIndex)}
      className={clsx(
        "absolute top-0 left-0 flex w-full cursor-pointer items-center border-l-2 pr-3",
        isSelected
          ? "border-accent bg-accent-tint"
          : "border-transparent hover:bg-hover",
      )}
      style={{ height: size, transform: `translateY(${start}px)` }}
    >
      {depth > 0 && (
        <span
          aria-hidden="true"
          className="tree-guides shrink-0 self-stretch"
          style={
            { "--depth": depth, "--active-guide": activeGuide } as CSSProperties
          }
        />
      )}
      {expanded === undefined ? (
        <span aria-hidden="true" className="w-4 shrink-0" />
      ) : (
        <button
          type="button"
          tabIndex={-1}
          aria-label={`${expanded ? "Collapse" : "Expand"} ${name}`}
          title={`${expanded ? "Collapse" : "Expand"} ${name}`}
          onClick={handleToggle}
          className="relative grid w-4 shrink-0 cursor-pointer place-items-center self-stretch text-fg-3 before:absolute before:-inset-x-1 before:inset-y-0 hover:text-fg"
        >
          <ChevronRight
            strokeWidth={1.5}
            absoluteStrokeWidth
            aria-hidden="true"
            className={clsx("size-2.5", expanded && "rotate-90")}
          />
        </button>
      )}
      <span
        aria-hidden="true"
        title={nodeType}
        className="ml-1 w-8 shrink-0 text-label text-fg-3"
      >
        {nodeTypeShortLabel[nodeType]}
      </span>
      <span
        className={clsx(
          "whitespace-nowrap",
          isSearchMatch && "bg-accent-tint text-accent",
        )}
        title={name}
      >
        {name}
      </span>
      <span
        className="ml-3 min-w-0 flex-1 truncate text-meta text-fg-3"
        title={preview}
      >
        {preview}
      </span>
    </div>
  );
}

export default memo(NodeTreeItem);
