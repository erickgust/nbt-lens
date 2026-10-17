import type { IndexedNbtRow } from "../types/nbt";
import { getNodeDisplayValue } from "../utils/format";
import { isContainer } from "../utils/isContainer";
import { formatNodePath } from "../utils/nbtTree";

type NodeInspectorProps = {
  selectedNode: IndexedNbtRow;
};

export default function NodeInspector({ selectedNode }: NodeInspectorProps) {
  const node = selectedNode.node;
  const arrayValue =
    !isContainer(node) && ArrayBuffer.isView(node.value)
      ? node.value
      : null;
  const previewValues = arrayValue
    ? [...arrayValue.slice(0, 20)].map((value, offset) => ({
        id: `${node.id}:${offset}`,
        offset,
        value: String(value),
      }))
    : [];

  return (
    <aside
      aria-labelledby="details-heading"
      className="min-h-0 min-w-0 overflow-auto flex-3 p-5 bg-zinc-300/50"
    >
      <h2
        id="details-heading"
        className="font-medium mb-1 text-base text-zinc-900 wrap-anywhere"
      >
        {node.name}
      </h2>
      <p className="text-zinc-600 text-xs font-mono wrap-anywhere">
        {formatNodePath(selectedNode.pathSegments)}
      </p>

      <dl className="mt-6 grid grid-cols-[80px_minmax(0,1fr)] gap-3 text-[13px]">
        <dt>Type</dt>
        <dd className="font-mono text-zinc-900">{node.nodeType}</dd>
        <dt>Value</dt>
        <dd className="font-mono text-zinc-900 whitespace-pre-wrap wrap-anywhere">
          {getNodeDisplayValue(node)}
        </dd>
      </dl>

      {arrayValue !== null && (
        <section aria-labelledby="array-preview-heading" className="mt-6">
          <h3 id="array-preview-heading" className="font-medium text-zinc-900">
            Array preview
          </h3>
          {arrayValue.length === 0 ? (
            <p className="mt-2 text-xs">Empty array</p>
          ) : (
            <>
              <p className="mt-2 text-xs">
                Showing {previewValues.length} of {arrayValue.length} values
              </p>
              <dl className="mt-3 grid grid-cols-[60px_minmax(0,1fr)] gap-x-3 gap-y-2 font-mono text-xs">
                {previewValues.map((entry) => (
                  <div key={entry.id} className="contents">
                    <dt className="text-zinc-500">[{entry.offset}]</dt>
                    <dd className="text-zinc-900 wrap-anywhere">
                      {entry.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </section>
      )}
    </aside>
  );
}
