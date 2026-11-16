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
import {
  findVisiblePosition,
  formatNodePath,
  getRow,
  getRowDetails,
  isExpandable,
  isWithinSubtree,
  type ScrollRequest,
} from "./tree";
import type { NodeTree } from "./useNodeTree";

const ROW_HEIGHT_PX = 28;

type NodeListProps = {
  tree: NodeTree;
  labelledBy: string;
  isSearchMatch: (nodeIndex: number) => boolean;
  scrollRequest: ScrollRequest | null;
  isBusy: boolean;
};

function NodeList({
  tree,
  labelledBy,
  isSearchMatch,
  scrollRequest,
  isBusy,
}: NodeListProps) {
  const {
    model,
    visibleNodes,
    expandedIndexes,
    selectedIndex,
    selectNode,
    toggleNode,
  } = tree;
  const itemIdPrefix = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const handledRequest = useRef<ScrollRequest | null>(null);
  const followedSelection = useRef(selectedIndex);
  const selectedPosition = findVisiblePosition(visibleNodes, selectedIndex);

  function isExpanded(nodeIndex: number): boolean | undefined {
    return isExpandable(model, nodeIndex)
      ? expandedIndexes.has(nodeIndex)
      : undefined;
  }

  const guideIndex =
    selectedPosition === -1
      ? -1
      : isExpanded(selectedIndex)
        ? selectedIndex
        : model.parents[selectedIndex]!;
  const guideDepth = guideIndex === -1 ? -1 : model.depths[guideIndex]!;
  const getItemKey = useCallback(
    (position: number) => visibleNodes[position]!,
    [visibleNodes],
  );
  const rangeExtractor = useCallback(
    (range: Range) => {
      const positions = defaultRangeExtractor(range);
      if (selectedPosition === -1 || positions.includes(selectedPosition)) {
        return positions;
      }
      return [...positions, selectedPosition].sort(
        (left, right) => left - right,
      );
    },
    [selectedPosition],
  );
  // TanStack Virtual manages its own mutable instance.
  // oxlint-disable-next-line react/incompatible-library
  const virtualizer = useVirtualizer({
    count: visibleNodes.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT_PX,
    getItemKey,
    rangeExtractor,
    overscan: 5,
  });

  useLayoutEffect(() => {
    if (followedSelection.current === selectedIndex) return;
    if (selectedPosition === -1) return;

    virtualizer.scrollToIndex(selectedPosition, { align: "auto" });
    followedSelection.current = selectedIndex;
  }, [selectedIndex, selectedPosition, virtualizer]);

  useLayoutEffect(() => {
    if (!scrollRequest || handledRequest.current === scrollRequest) return;

    const position = findVisiblePosition(visibleNodes, scrollRequest.nodeIndex);
    if (position === -1) return;

    virtualizer.scrollToIndex(position, { align: "center" });
    handledRequest.current = scrollRequest;
  }, [scrollRequest, virtualizer, visibleNodes]);

  function itemId(nodeIndex: number) {
    return `${itemIdPrefix}${nodeIndex}`;
  }

  function moveSelection(position: number) {
    const nodeIndex = visibleNodes[position];
    if (nodeIndex !== undefined) selectNode(nodeIndex);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (selectedPosition === -1) return;
    const expanded = isExpanded(selectedIndex);

    if (isShortcut(event.nativeEvent, "c")) {
      if (window.getSelection()?.isCollapsed !== false) {
        void copyText(
          formatNodePath(getRowDetails(model, selectedIndex).pathSegments),
        );
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveSelection(Math.min(selectedPosition + 1, visibleNodes.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        moveSelection(Math.max(selectedPosition - 1, 0));
        break;
      case "Home":
        event.preventDefault();
        moveSelection(0);
        break;
      case "End":
        event.preventDefault();
        moveSelection(visibleNodes.length - 1);
        break;
      case "ArrowRight":
        event.preventDefault();
        if (expanded === false) {
          toggleNode(selectedIndex);
        } else if (expanded) {
          moveSelection(selectedPosition + 1);
        }
        break;
      case "ArrowLeft": {
        event.preventDefault();
        if (expanded) {
          toggleNode(selectedIndex);
          break;
        }
        const parentPosition = findVisiblePosition(
          visibleNodes,
          model.parents[selectedIndex]!,
        );
        if (parentPosition !== -1) moveSelection(parentPosition);
        break;
      }
      case "Enter":
      case " ":
        event.preventDefault();
        selectNode(selectedIndex);
        break;
    }
  }

  const handleSelectNode = useCallback(
    (nodeIndex: number) => {
      scrollRef.current?.focus({ preventScroll: true });
      selectNode(nodeIndex);
    },
    [selectNode],
  );
  const handleToggleNode = useCallback(
    (nodeIndex: number) => {
      scrollRef.current?.focus({ preventScroll: true });
      toggleNode(nodeIndex);
    },
    [toggleNode],
  );

  return (
    <div
      ref={scrollRef}
      role="tree"
      tabIndex={0}
      aria-labelledby={labelledBy}
      aria-activedescendant={itemId(selectedIndex)}
      aria-busy={isBusy}
      onKeyDown={handleKeyDown}
      className="min-h-0 flex-1 overflow-auto focus-visible:-outline-offset-1"
    >
      <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((item) => {
          const nodeIndex = visibleNodes[item.index];
          return (
            nodeIndex !== undefined && (
              <NodeTreeItem
                key={item.key}
                id={itemId(nodeIndex)}
                {...getRow(model, nodeIndex)}
                expanded={isExpanded(nodeIndex)}
                start={item.start}
                size={item.size}
                isSelected={nodeIndex === selectedIndex}
                isSearchMatch={isSearchMatch(nodeIndex)}
                activeGuide={
                  guideIndex !== -1 &&
                  isWithinSubtree(model, guideIndex, nodeIndex)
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
