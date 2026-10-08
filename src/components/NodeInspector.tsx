import type { FlattenedNbtNode } from "../types/nbt";
import { formatSize, getNodeDisplayValue } from "../utils/format";

type NodeInspectorProps = {
  selectedNode: FlattenedNbtNode;
};

export default function NodeInspector({ selectedNode }: NodeInspectorProps) {
  return (
    <aside
      aria-labelledby="details-heading"
      className="min-w-0 flex-3 p-5 bg-zinc-300/50"
    >
      <h2
        id="details-heading"
        className="font-medium mb-1 text-base text-zinc-900 wrap-anywhere"
      >
        {selectedNode.node.name}
      </h2>
      <p className="text-zinc-600 text-xs font-mono wrap-anywhere">
        {selectedNode.path}
      </p>

      <dl className="mt-6 grid grid-cols-[80px_minmax(0,1fr)] gap-3 text-[13px]">
        <dt>Type</dt>
        <dd className="font-mono text-zinc-900">
          {selectedNode.node.nodeType}
        </dd>
        <dt>Value</dt>
        <dd className="font-mono text-zinc-900 whitespace-pre-wrap wrap-anywhere">
          {getNodeDisplayValue(selectedNode.node)}
        </dd>
        <dt>Size</dt>
        <dd className="font-mono text-zinc-900">
          {formatSize(selectedNode.node.sizeBytes)}
        </dd>
      </dl>
    </aside>
  );
}
