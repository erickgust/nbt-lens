import clsx from "clsx";
import { formatCount, getNodeDisplayValue } from "../nbt/format";
import { isContainer } from "../nbt/node";
import { nodeTypeColorClass } from "../nbt/nodeTypeStyle";
import type { IndexedNbtRow } from "../tree/tree";
import NodeBreadcrumb from "./NodeBreadcrumb";

const labelClassName =
  "block mb-[7px] text-2xs tracking-[1.5px] uppercase text-dim";
const fieldClassName =
  "min-h-[30px] flex items-center px-2.5 py-1 border border-line bg-base text-body wrap-anywhere";

type NodeInspectorProps = {
  selectedNode: IndexedNbtRow;
  onSelectNode: (nodeId: string) => void;
};

export default function NodeInspector({
  selectedNode,
  onSelectNode,
}: NodeInspectorProps) {
  const node = selectedNode.node;
  const arrayValue =
    !isContainer(node) && ArrayBuffer.isView(node.value) ? node.value : null;
  const previewValues = arrayValue
    ? [...arrayValue.slice(0, 20)].map(String)
    : [];

  return (
    <aside
      aria-labelledby="details-heading"
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-panel"
    >
      <NodeBreadcrumb row={selectedNode} onSelectNode={onSelectNode} />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-4 py-[18px]">
        <dl className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end gap-3.5">
            <div className="min-w-[200px] flex-1">
              <dt className={labelClassName}>Name</dt>
              <dd>
                <h2 id="details-heading" className={fieldClassName}>
                  {node.name}
                </h2>
              </dd>
            </div>
            <div>
              <dt className={labelClassName}>Type</dt>
              <dd
                className={clsx(
                  "text-2xs flex h-[30px] items-center px-3 font-bold tracking-[1px] uppercase",
                  nodeTypeColorClass[node.nodeType],
                )}
              >
                {node.nodeType}
              </dd>
            </div>
          </div>
          <div>
            <dt className={labelClassName}>Value</dt>
            <dd className={clsx(fieldClassName, "whitespace-pre-wrap")}>
              {getNodeDisplayValue(node)}
            </dd>
          </div>
        </dl>
        {arrayValue !== null && (
          <section aria-labelledby="array-preview-heading">
            <div className="flex justify-between gap-3">
              <h3 id="array-preview-heading" className={labelClassName}>
                Array preview
              </h3>
              {arrayValue.length > 0 && (
                <p className="text-2xs text-dim tracking-[1px] uppercase">
                  Showing {previewValues.length} of{" "}
                  {formatCount(arrayValue.length, "value", "values")}
                </p>
              )}
            </div>
            {arrayValue.length === 0 ? (
              <p className="bg-base text-dim flex h-[30px] items-center border border-line px-3 text-xs tracking-[0.5px] uppercase">
                Empty array
              </p>
            ) : (
              <div className="border border-line">
                <div
                  aria-hidden="true"
                  className="bg-panel-2 text-2xs text-dim grid h-[30px] grid-cols-[54px_minmax(0,1fr)] items-center border-b border-line tracking-[1.2px] uppercase"
                >
                  <span className="px-3">Slot</span>
                  <span className="px-2">Value</span>
                </div>
                <dl className="text-xs">
                  {previewValues.map((value, offset) => (
                    <div
                      key={offset}
                      className="bg-base grid min-h-[34px] grid-cols-[54px_minmax(0,1fr)] items-center border-b border-line last:border-b-0 hover:bg-hover"
                    >
                      <dt className="text-dim px-3">[{offset}]</dt>
                      <dd className="px-2 wrap-anywhere">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </section>
        )}
      </div>
    </aside>
  );
}
