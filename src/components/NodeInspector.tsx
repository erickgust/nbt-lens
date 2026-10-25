import clsx from "clsx";
import { Fragment } from "react";
import type { IndexedNbtRow } from "../types/nbt";
import { formatCount, getNodeDisplayValue } from "../utils/format";
import { isContainer } from "../utils/isContainer";
import { formatNodePath } from "../utils/nbtTree";
import { nodeTypeColorClass } from "../utils/nodeTypeColors";

const labelClassName =
  "block mb-[7px] text-2xs tracking-[1.5px] uppercase text-dim";
const fieldClassName =
  "min-h-[30px] flex items-center px-2.5 py-1 border border-line bg-base text-body wrap-anywhere";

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
      className="min-h-0 min-w-0 flex-1 flex flex-col bg-panel"
    >
      <p
        title={formatNodePath(selectedNode.pathSegments)}
        className="shrink-0 flex flex-wrap items-center gap-[5px] min-h-[42px] px-4 py-[11px] border-b border-line bg-base text-xs wrap-anywhere"
      >
        {selectedNode.pathSegments.map((segment, index) => {
          const isLast = index === selectedNode.pathSegments.length - 1;
          return (
            <Fragment key={index}>
              {index > 0 && <span className="text-dim">›</span>}
              <span className={isLast ? "font-bold text-accent" : undefined}>
                {segment}
              </span>
            </Fragment>
          );
        })}
      </p>
      <div className="min-h-0 flex-1 overflow-auto px-4 py-[18px] flex flex-col gap-4">
        <dl className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end gap-3.5">
            <div className="flex-1 min-w-[200px]">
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
                  "h-[30px] flex items-center px-3 text-2xs font-bold tracking-[1px] uppercase",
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
                <p className="text-2xs tracking-[1px] uppercase text-dim">
                  Showing {previewValues.length} of{" "}
                  {formatCount(arrayValue.length, "value", "values")}
                </p>
              )}
            </div>
            {arrayValue.length === 0 ? (
              <p className="h-[30px] flex items-center px-3 border border-line bg-base text-xs tracking-[0.5px] uppercase text-dim">
                Empty array
              </p>
            ) : (
              <div className="border border-line">
                <div
                  aria-hidden="true"
                  className="grid grid-cols-[54px_minmax(0,1fr)] items-center h-[30px] border-b border-line bg-panel-2 text-2xs tracking-[1.2px] uppercase text-dim"
                >
                  <span className="px-3">Slot</span>
                  <span className="px-2">Value</span>
                </div>
                <dl className="text-xs">
                  {previewValues.map((entry) => (
                    <div
                      key={entry.id}
                      className="grid grid-cols-[54px_minmax(0,1fr)] items-center min-h-[34px] border-b border-line last:border-b-0 bg-base hover:bg-hover"
                    >
                      <dt className="px-3 text-dim">[{entry.offset}]</dt>
                      <dd className="px-2 wrap-anywhere">{entry.value}</dd>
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
