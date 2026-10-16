import {
  defaultRangeExtractor,
  useVirtualizer,
  type Range,
} from "@tanstack/react-virtual";
import {
  memo,
  useCallback,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
} from "react";
import type { ScrollRequest } from "../types/browser";
import type { VisibleNbtRow } from "../types/nbt";
import { getNodeDisplayValue } from "../utils/format";
import NodeTreeItem from "./NodeTreeItem";

type NodeListProps = {
  documentId: string;
  rows: readonly VisibleNbtRow[];
  visibleIndexById: ReadonlyMap<string, number>;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  onToggleNode: (nodeId: string) => void;
  matchedIds: ReadonlySet<string>;
  scrollRequest: ScrollRequest | null;
  isBusy: boolean;
};

type NodeRowProps = {
  row: VisibleNbtRow;
  isSelected: boolean;
  isSearchMatch: boolean;
  onToggleNode: NodeListProps["onToggleNode"];
};

function getTreeItemDomId(documentId: string, nodeId: string): string {
  return `nbt-tree-${documentId}-${nodeId}`;
}

const NodeRow = memo(function NodeRow({
  row,
  isSelected,
  isSearchMatch,
  onToggleNode,
}: NodeRowProps) {
  const handleToggle = () => onToggleNode(row.node.id);

  return (
    <NodeTreeItem
      name={row.node.name}
      nodeType={row.node.nodeType}
      value={getNodeDisplayValue(row.node)}
      depth={row.depth}
      isSelected={isSelected}
      isSearchMatch={isSearchMatch}
      expanded={row.expanded}
      onToggle={handleToggle}
    />
  );
});

function NodeList({
  documentId,
  rows,
  visibleIndexById,
  selectedNodeId,
  onSelectNode,
  onToggleNode,
  matchedIds,
  scrollRequest,
  isBusy,
}: NodeListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const handledRequestId = useRef<number | null>(null);
  const getItemKey = useCallback(
    (index: number) => rows[index]?.node.id ?? `missing-${index}`,
    [rows],
  );
  const rangeExtractor = useCallback(
    (range: Range) => {
      const indexes = defaultRangeExtractor(range);
      const selectedIndex = visibleIndexById.get(selectedNodeId);
      if (selectedIndex === undefined || indexes.includes(selectedIndex)) {
        return indexes;
      }
      return [...indexes, selectedIndex].sort((left, right) => left - right);
    },
    [selectedNodeId, visibleIndexById],
  );
  // TanStack Virtual manages its own mutable instance.
  // oxlint-disable-next-line react/incompatible-library
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 40,
    getItemKey,
    rangeExtractor,
    overscan: 5,
  });

  const moveSelection = useCallback(
    (index: number) => {
      const row = rows[index];
      if (!row) return;
      virtualizer.scrollToIndex(index, { align: "auto" });
      onSelectNode(row.node.id);
    },
    [onSelectNode, rows, virtualizer],
  );

  useLayoutEffect(() => {
    if (!scrollRequest || handledRequestId.current === scrollRequest.requestId)
      return;

    const index = visibleIndexById.get(scrollRequest.nodeId);
    if (index === undefined) return;

    virtualizer.scrollToIndex(index, { align: "center" });
    handledRequestId.current = scrollRequest.requestId;
  }, [scrollRequest, virtualizer, visibleIndexById]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = visibleIndexById.get(selectedNodeId);
    if (currentIndex === undefined) return;
    const currentRow = rows[currentIndex];
    if (!currentRow) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveSelection(Math.min(currentIndex + 1, rows.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        moveSelection(Math.max(currentIndex - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        moveSelection(0);
        break;
      case "End":
        event.preventDefault();
        moveSelection(rows.length - 1);
        break;
      case "ArrowRight": {
        event.preventDefault();
        if (currentRow.expanded === false) {
          onToggleNode(currentRow.node.id);
        } else if (currentRow.expanded === true) {
          const child = rows[currentIndex + 1];
          if (child?.depth === currentRow.depth + 1) {
            moveSelection(currentIndex + 1);
          }
        }
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        if (currentRow.expanded === true) {
          onToggleNode(currentRow.node.id);
        } else {
          const parentId = currentRow.ancestorIds.at(-1);
          const parentIndex = parentId
            ? visibleIndexById.get(parentId)
            : undefined;
          if (parentIndex !== undefined) moveSelection(parentIndex);
        }
        break;
      }
      case "Enter":
      case " ":
        event.preventDefault();
        onSelectNode(currentRow.node.id);
        break;
    }
  }

  const handleSelectNode = useCallback(
    (nodeId: string) => {
      scrollRef.current?.focus({ preventScroll: true });
      onSelectNode(nodeId);
    },
    [onSelectNode],
  );
  const handleToggleNode = useCallback(
    (nodeId: string) => {
      scrollRef.current?.focus({ preventScroll: true });
      onToggleNode(nodeId);
    },
    [onToggleNode],
  );

  return (
    <div
      ref={scrollRef}
      role="tree"
      tabIndex={0}
      aria-labelledby="nodes-heading"
      aria-activedescendant={getTreeItemDomId(documentId, selectedNodeId)}
      aria-busy={isBusy}
      onKeyDown={handleKeyDown}
      className="min-h-0 flex-1 overflow-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500"
    >
      <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((item) => {
          const row = rows[item.index];
          if (!row) return null;

          return (
            <div
              key={item.key}
              id={getTreeItemDomId(documentId, row.node.id)}
              role="treeitem"
              aria-level={row.depth + 1}
              aria-posinset={row.positionInSet}
              aria-setsize={row.setSize}
              aria-selected={row.node.id === selectedNodeId}
              aria-expanded={row.expanded}
              aria-label={`${row.node.name}, ${row.node.nodeType}, ${getNodeDisplayValue(row.node)}`}
              onClick={() => handleSelectNode(row.node.id)}
              className="absolute top-0 left-0 w-full"
              style={{
                height: item.size,
                transform: `translateY(${item.start}px)`,
              }}
            >
              <NodeRow
                row={row}
                isSelected={row.node.id === selectedNodeId}
                isSearchMatch={matchedIds.has(row.node.id)}
                onToggleNode={handleToggleNode}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default memo(NodeList);
