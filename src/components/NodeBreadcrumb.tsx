import { Check, Copy } from "lucide-react";
import { useId, useState } from "react";
import { copyText } from "../clipboard";
import { formatNodePath, type NbtRowDetails } from "../tree/tree";

const segmentClassName =
  "cursor-pointer truncate rounded-xs text-fg-2 hover:text-fg";

type NodeBreadcrumbProps = {
  row: NbtRowDetails;
  onSelectNode: (nodeIndex: number) => void;
};

export default function NodeBreadcrumb({
  row,
  onSelectNode,
}: NodeBreadcrumbProps) {
  const popoverId = useId();
  const [copied, setCopied] = useState(false);
  const ancestors = row.ancestors.map((nodeIndex, index) => ({
    nodeIndex,
    name: row.pathSegments[index],
  }));
  const hidden = ancestors.length > 4 ? ancestors.slice(1, -2) : [];
  const visible =
    hidden.length > 0 ? [ancestors[0]!, ...ancestors.slice(-2)] : ancestors;

  async function copyPath() {
    if (!(await copyText(formatNodePath(row.pathSegments)))) return;

    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const separator = (
    <span aria-hidden="true" className="shrink-0 text-fg-3">
      /
    </span>
  );

  return (
    <nav
      aria-label="Node path"
      className="group flex h-10 shrink-0 items-center gap-2 border-b border-line px-6 text-meta"
    >
      <ol className="flex min-w-0 items-center gap-2 whitespace-nowrap">
        {visible.map((ancestor, index) => (
          <li
            key={ancestor.nodeIndex}
            className="flex min-w-0 items-center gap-2"
          >
            <button
              type="button"
              onClick={() => onSelectNode(ancestor.nodeIndex)}
              className={segmentClassName}
            >
              {ancestor.name}
            </button>
            {separator}
            {index === 0 && hidden.length > 0 && (
              <>
                <button
                  type="button"
                  popoverTarget={popoverId}
                  aria-label={`Show ${hidden.length} hidden path segments`}
                  className="shrink-0 cursor-pointer rounded-xs px-1 text-fg-3 [anchor-name:--path-overflow] hover:bg-hover hover:text-fg"
                >
                  …
                </button>
                <ul
                  id={popoverId}
                  popover="auto"
                  className="inset-auto m-0 mt-1 max-h-64 min-w-32 origin-top-left overflow-auto rounded-sm border border-line-strong bg-panel p-1 text-meta transition-[opacity,scale] duration-150 ease-out-strong [position-anchor:--path-overflow] [position-area:bottom_span-right] starting:scale-97 starting:opacity-0 motion-reduce:starting:scale-100"
                >
                  {hidden.map((segment) => (
                    <li key={segment.nodeIndex}>
                      <button
                        type="button"
                        popoverTarget={popoverId}
                        popoverTargetAction="hide"
                        onClick={() => onSelectNode(segment.nodeIndex)}
                        className="block w-full cursor-pointer rounded-xs px-2 py-1 text-left text-fg-2 hover:bg-hover hover:text-fg"
                      >
                        {segment.name}
                      </button>
                    </li>
                  ))}
                </ul>
                {separator}
              </>
            )}
          </li>
        ))}
        <li aria-current="location" className="min-w-0 truncate">
          {row.node.name}
        </li>
      </ol>
      <button
        type="button"
        onClick={() => void copyPath()}
        aria-label={copied ? "Path copied" : "Copy path"}
        title={copied ? "Path copied" : "Copy path"}
        className="shrink-0 cursor-pointer rounded-xs p-1 text-fg-3 transition-opacity duration-150 hover:bg-hover hover:text-fg pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100"
      >
        {copied ? (
          <Check
            className="size-3"
            strokeWidth={1.5}
            absoluteStrokeWidth
            aria-hidden="true"
          />
        ) : (
          <Copy
            className="size-3"
            strokeWidth={1.5}
            absoluteStrokeWidth
            aria-hidden="true"
          />
        )}
      </button>
    </nav>
  );
}
