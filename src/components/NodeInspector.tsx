import type { ReactNode } from "react";
import { getPayloadByteSize } from "../nbt/byteSize";
import {
  formatCount,
  formatSize,
  formatUuid,
  getNodeDisplayValue,
  numberFormatter,
} from "../nbt/format";
import { isContainer } from "../nbt/node";
import { nodeTypeTagId } from "../nbt/nodeTypeStyle";
import { shortcutLabel } from "../shortcuts";
import { formatNodePath, type NbtRowDetails } from "../tree/tree";
import NodeBreadcrumb from "./NodeBreadcrumb";

const labelClassName = "text-label text-fg-3 uppercase";
const namespacedIdPattern = /^([a-z0-9_.-]+):([a-z0-9_./-]+)$/;
const keyboardHints = [
  ["↑↓", "Navigate"],
  ["←→", "Collapse/expand"],
  [shortcutLabel("K"), "Search"],
  ["↵", "Next match"],
  [shortcutLabel("C"), "Copy path"],
];

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 border-t border-line py-3">
      <dt className={labelClassName}>{label}</dt>
      <dd className="mt-1 wrap-anywhere whitespace-pre-wrap">{children}</dd>
    </div>
  );
}

type NodeInspectorProps = {
  selectedNode: NbtRowDetails;
  onSelectNode: (nodeIndex: number) => void;
};

export default function NodeInspector({
  selectedNode,
  onSelectNode,
}: NodeInspectorProps) {
  const node = selectedNode.node;
  const typeLabel = node.nodeType.replace("Array", " Array");
  const arrayValue =
    !isContainer(node) && ArrayBuffer.isView(node.value) ? node.value : null;
  const previewValues = arrayValue
    ? [...arrayValue.slice(0, 20)].map(String)
    : [];
  const scalarValue =
    isContainer(node) || arrayValue ? null : getNodeDisplayValue(node);
  const namespacedId =
    node.nodeType === "String" ? namespacedIdPattern.exec(node.value) : null;
  const uuid =
    node.nodeType === "IntArray" && node.value.length === 4
      ? formatUuid(node.value)
      : null;

  return (
    <aside
      aria-labelledby="details-heading"
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-panel"
    >
      <NodeBreadcrumb row={selectedNode} onSelectNode={onSelectNode} />
      <div className="@container min-h-0 flex-1 overflow-auto p-6">
        <div className="flex max-w-3xl flex-col gap-6">
          <header className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <h2
                id="details-heading"
                className="min-w-0 text-title font-medium wrap-anywhere"
              >
                {node.name}
              </h2>
              <span className="shrink-0 rounded-xs border border-line-strong px-1 text-label text-fg-2 uppercase">
                {typeLabel}
              </span>
            </div>
            <p className="text-meta wrap-anywhere text-fg-3">
              {formatNodePath(selectedNode.pathSegments)}
            </p>
          </header>

          {(scalarValue !== null || uuid) && (
            <dl className="grid grid-cols-2 gap-x-6">
              {scalarValue !== null && (
                <div className="col-span-full">
                  <Field label="Value">
                    {scalarValue === "" ? (
                      <span className="text-fg-3">Empty string</span>
                    ) : (
                      scalarValue
                    )}
                  </Field>
                </div>
              )}
              {namespacedId && (
                <>
                  <Field label="Namespace">{namespacedId[1]}</Field>
                  <Field label="ID path">{namespacedId[2]}</Field>
                </>
              )}
              {uuid && (
                <div className="col-span-full">
                  <Field label="UUID">{uuid}</Field>
                </div>
              )}
            </dl>
          )}

          {arrayValue !== null && (
            <section aria-labelledby="array-preview-heading">
              <div className="flex items-baseline justify-between gap-3">
                <h3 id="array-preview-heading" className={labelClassName}>
                  Array preview
                </h3>
                {arrayValue.length > 0 && (
                  <p className={labelClassName}>
                    Showing {previewValues.length} of{" "}
                    {formatCount(arrayValue.length, "value", "values")}
                  </p>
                )}
              </div>
              {arrayValue.length === 0 ? (
                <p className="mt-2 border-t border-line py-2 text-fg-3">
                  Empty array
                </p>
              ) : (
                <dl className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(--spacing(48),1fr))] gap-x-6 text-meta">
                  {previewValues.map((value, offset) => (
                    <div
                      key={offset}
                      className="flex gap-3 border-t border-line py-1"
                    >
                      <dt className="w-8 shrink-0 text-right text-fg-3">
                        [{offset}]
                      </dt>
                      <dd className="min-w-0 wrap-anywhere">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          )}

          <dl className="grid grid-cols-2 gap-x-6 border-b border-line @md:grid-cols-3">
            <Field label="Type">{typeLabel}</Field>
            <Field label="Tag ID">{nodeTypeTagId[node.nodeType]}</Field>
            <Field label="Depth">{selectedNode.depth}</Field>
            <Field label="Position">
              {numberFormatter.format(selectedNode.positionInSet)}
              <span className="text-fg-3">
                {" / "}
                {numberFormatter.format(selectedNode.setSize)}
              </span>
            </Field>
            <Field label="Parent">
              {selectedNode.pathSegments.at(-2) ?? (
                <span className="text-fg-3">None</span>
              )}
            </Field>
            <Field label="Byte size">
              {formatSize(getPayloadByteSize(node))}
            </Field>
            {isContainer(node) && (
              <Field label="Children">
                {numberFormatter.format(node.children.length)}
              </Field>
            )}
            {arrayValue !== null && (
              <Field label="Length">
                {numberFormatter.format(arrayValue.length)}
              </Field>
            )}
          </dl>
        </div>
      </div>
      <footer className="hidden shrink-0 flex-wrap gap-x-4 border-t border-line px-6 py-1 text-label text-fg-3 uppercase md:flex">
        {keyboardHints.map(([keys, action]) => (
          <span key={action}>
            <kbd className="font-mono text-fg-2">{keys}</kbd> {action}
          </span>
        ))}
      </footer>
    </aside>
  );
}
