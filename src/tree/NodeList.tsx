import {
  defaultRangeExtractor,
  useVirtualizer,
  type Range,
} from "@tanstack/react-virtual";
import {
  memo,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  type KeyboardEvent,
} from "react";
import { copyText } from "../clipboard";
import { isShortcut } from "../shortcuts";
import NodeTreeItem from "./NodeTreeItem";
import { formatNodePath, type ScrollRequest } from "./tree";
import type { NodeTree } from "./useNodeTree";

const ROW_HEIGHT_PX = 28;

type NodeListProps = {
  tree: NodeTree;
  labelledBy: string;
  matchedIds: ReadonlySet<string>;
  scrollRequest: ScrollRequest | null;
  isBusy: boolean;
};

function NodeList({
  tree,
  labelledBy,
  matchedIds,
  scrollRequest,
  isBusy,
}: NodeListProps) {
  const {
    visibleNodes: rows,
    visibleIndexById,
    selectedNodeId,
    selectNode,
    toggleNode,
  } = tree;
  const itemIdPrefix = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const handledRequest = useRef<ScrollRequest | null>(null);
  const followedSelection = useRef(selectedNodeId);
  const selectedRow = rows[visibleIndexById.get(selectedNodeId) ?? -1];
  const guideDepth = selectedRow
    ? selectedRow.depth - (selectedRow.expanded ? 0 : 1)
    : -1;
  const guideId = selectedRow?.expanded
    ? selectedRow.node.id
    : selectedRow?.ancestorIds[guideDepth];
  const getItemKey = useCallback(
    (index: number) => rows[index]!.node.id,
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
    estimateSize: () => ROW_HEIGHT_PX,
    getItemKey,
    rangeExtractor,
    overscan: 5,
  });

  useLayoutEffect(() => {
    if (followedSelection.current === selectedNodeId) return;

    const index = visibleIndexById.get(selectedNodeId);
    if (index === undefined) return;

    virtualizer.scrollToIndex(index, { align: "auto" });
    followedSelection.current = selectedNodeId;
  }, [selectedNodeId, virtualizer, visibleIndexById]);

  useLayoutEffect(() => {
    if (!scrollRequest || handledRequest.current === scrollRequest) return;

    const index = visibleIndexById.get(scrollRequest.nodeId);
    if (index === undefined) return;

    virtualizer.scrollToIndex(index, { align: "center" });
    handledRequest.current = scrollRequest;
  }, [scrollRequest, virtualizer, visibleIndexById]);

  function itemId(nodeId: string) {
    return `${itemIdPrefix}${nodeId}`;
  }

  function moveSelection(index: number) {
    const row = rows[index];
    if (row) selectNode(row.node.id);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = visibleIndexById.get(selectedNodeId);
    const currentRow =
      currentIndex === undefined ? undefined : rows[currentIndex];
    if (currentIndex === undefined || !currentRow) return;

    if (isShortcut(event.nativeEvent, "c")) {
      if (window.getSelection()?.isCollapsed !== false) {
        void copyText(formatNodePath(currentRow.pathSegments));
      }
      return;
    }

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
      case "ArrowRight":
        event.preventDefault();
        if (currentRow.expanded === false) {
          toggleNode(currentRow.node.id);
        } else if (
          currentRow.expanded &&
          rows[currentIndex + 1]?.depth === currentRow.depth + 1
        ) {
          moveSelection(currentIndex + 1);
        }
        break;
      case "ArrowLeft": {
        event.preventDefault();
        if (currentRow.expanded) {
          toggleNode(currentRow.node.id);
          break;
        }
        const parentId = currentRow.ancestorIds.at(-1);
        const parentIndex = parentId
          ? visibleIndexById.get(parentId)
          : undefined;
        if (parentIndex !== undefined) moveSelection(parentIndex);
        break;
      }
      case "Enter":
      case " ":
        event.preventDefault();
        selectNode(currentRow.node.id);
        break;
    }
  }

  const handleSelectNode = useCallback(
    (nodeId: string) => {
      scrollRef.current?.focus({ preventScroll: true });
      selectNode(nodeId);
    },
    [selectNode],
  );
  const handleToggleNode = useCallback(
    (nodeId: string) => {
      scrollRef.current?.focus({ preventScroll: true });
      toggleNode(nodeId);
    },
    [toggleNode],
  );

  return (
    <div
      ref={scrollRef}
      role="tree"
      tabIndex={0}
      aria-labelledby={labelledBy}
      aria-activedescendant={itemId(selectedNodeId)}
      aria-busy={isBusy}
      onKeyDown={handleKeyDown}
      className="min-h-0 flex-1 overflow-auto focus-visible:-outline-offset-1"
    >
      <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((item) => {
          const row = rows[item.index];
          return (
            row && (
              <NodeTreeItem
                key={item.key}
                id={itemId(row.node.id)}
                row={row}
                start={item.start}
                size={item.size}
                isSelected={row.node.id === selectedNodeId}
                isSearchMatch={matchedIds.has(row.node.id)}
                activeGuide={
                  guideId !== undefined &&
                  row.ancestorIds[guideDepth] === guideId
                    ? guideDepth
                    : -1
                }
                onSelectNode={handleSelectNode}
                onToggleNode={handleToggleNode}
              />
            )
          );
        })}
      </div>
    </div>
  );
}

export default memo(NodeList);
