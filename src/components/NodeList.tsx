import { useVirtualizer } from "@tanstack/react-virtual";
import { memo, useCallback, useLayoutEffect, useRef } from "react";
import type { ScrollRequest } from "../types/browser";
import type { FlattenedNbtNode } from "../types/nbt";
import { getNodeDisplayValue } from "../utils/format";
import NodeButton from "./NodeButton";

type NodeListProps = {
  rows: FlattenedNbtNode[];
  selectedNode: FlattenedNbtNode | null;
  onSelectNode: (row: FlattenedNbtNode) => void;
  matchedIds: ReadonlySet<string>;
  scrollRequest: ScrollRequest | null;
};

type NodeRowProps = {
  row: FlattenedNbtNode;
  isSelected: boolean;
  isSearchMatch: boolean;
  onSelectNode: NodeListProps["onSelectNode"];
};

const NodeRow = memo(function NodeRow({
  row,
  isSelected,
  isSearchMatch,
  onSelectNode,
}: NodeRowProps) {
  const handleClick = () => {
    onSelectNode(row);
  };

  return (
    <NodeButton
      name={row.node.name}
      nodeType={row.node.nodeType}
      value={getNodeDisplayValue(row.node)}
      depth={row.depth}
      isSelected={isSelected}
      isSearchMatch={isSearchMatch}
      expanded={row.expanded}
      onClick={handleClick}
    />
  );
});

function NodeList({
  rows,
  selectedNode,
  onSelectNode,
  matchedIds,
  scrollRequest,
}: NodeListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const handledRequestId = useRef<number | null>(null);
  const getItemKey = useCallback(
    (index: number) => rows[index].node.id,
    [rows],
  );
  // TanStack Virtual manages its own mutable instance.
  // oxlint-disable-next-line react/incompatible-library
  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => 40,
    getItemKey,
    overscan: 5,
  });

  useLayoutEffect(() => {
    if (!scrollRequest || handledRequestId.current === scrollRequest.requestId)
      return;
    const index = rows.findIndex(
      (row) => row.node.id === scrollRequest.nodeId,
    );
    if (index < 0) return;

    virtualizer.scrollToIndex(index, { align: "center" });
    handledRequestId.current = scrollRequest.requestId;
  }, [rows, scrollRequest, virtualizer]);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
      <ul
        aria-labelledby="nodes-heading"
        className="relative"
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map((item) => {
          const row = rows[item.index];
          return (
            <li
              key={item.key}
              aria-posinset={item.index + 1}
              aria-setsize={rows.length}
              className="absolute top-0 left-0 w-full"
              style={{
                height: item.size,
                transform: `translateY(${item.start}px)`,
              }}
            >
              <NodeRow
                row={row}
                isSelected={row.node.id === selectedNode?.node.id}
                isSearchMatch={matchedIds.has(row.node.id)}
                onSelectNode={onSelectNode}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default memo(NodeList);
