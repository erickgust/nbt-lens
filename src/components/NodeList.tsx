import { memo } from "react";
import type { FlattenedNbtNode } from "../types/nbt";
import { getNodeDisplayValue } from "../utils/format";
import NodeButton from "./NodeButton";

type NodeListProps = {
  rows: FlattenedNbtNode[];
  selectedNode: FlattenedNbtNode | null;
  onSelectNode: (row: FlattenedNbtNode) => void;
};

type NodeRowProps = {
  row: FlattenedNbtNode;
  isSelected: boolean;
  onSelectNode: NodeListProps["onSelectNode"];
};

const NodeRow = memo(function NodeRow({
  row,
  isSelected,
  onSelectNode,
}: NodeRowProps) {
  const handleClick = () => {
    onSelectNode(row);
  };

  return (
    <li>
      <NodeButton
        name={row.node.name}
        nodeType={row.node.nodeType}
        value={getNodeDisplayValue(row.node)}
        depth={row.depth}
        isSelected={isSelected}
        expanded={row.expanded}
        onClick={handleClick}
      />
    </li>
  );
});

function NodeList({ rows, selectedNode, onSelectNode }: NodeListProps) {
  return (
    <ul aria-labelledby="nodes-heading">
      {rows.map((row) => (
        <NodeRow
          key={row.node.id}
          row={row}
          isSelected={row.node.id === selectedNode?.node.id}
          onSelectNode={onSelectNode}
        />
      ))}
    </ul>
  );
}

export default memo(NodeList);
