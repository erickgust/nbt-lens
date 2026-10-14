import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import type { ComponentPropsWithoutRef, CSSProperties } from "react";

type NodeButtonProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "children" | "name" | "type" | "value" | "className" | "style"
> & {
  name: string;
  nodeType: string;
  value: string;
  depth: number;
  isSelected: boolean;
  isSearchMatch?: boolean;
  expanded?: boolean;
};

function NodeButton({
  name,
  nodeType,
  value,
  depth,
  isSelected,
  isSearchMatch = false,
  expanded,
  ...buttonProps
}: NodeButtonProps) {
  return (
    <button
      {...buttonProps}
      type="button"
      aria-current={isSelected ? "true" : undefined}
      className={clsx(
        "grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 pl-[calc(0.5rem+var(--depth)*1rem)]",
        isSelected
          ? "bg-gray-100 hover:bg-gray-100"
          : isSearchMatch
            ? "bg-amber-100/60 hover:bg-amber-100"
            : "hover:bg-zinc-100",
      )}
      style={{ "--depth": depth } as CSSProperties}
    >
      <span className="min-w-0 text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_minmax(0,1fr)] gap-2 items-center">
        {expanded !== undefined && (
          <ChevronDown
            aria-hidden="true"
            className={clsx("size-4 inline-block", !expanded && "-rotate-90")}
          />
        )}
        <span className="col-start-2 truncate" title={name}>
          {name}
        </span>
      </span>
      <span className="font-mono text-xs mt-1">{nodeType}</span>
      <span className="truncate font-mono text-xs mt-1" title={value}>
        {value}
      </span>
    </button>
  );
}

export default NodeButton;
