import { ChevronDown } from "lucide-react";
import type { ComponentPropsWithoutRef, CSSProperties } from "react";

type TagButtonProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "children" | "name" | "type" | "value" | "className" | "style"
> & {
  name: string;
  tagType: string;
  value: string;
  depth: number;
  expanded?: boolean;
};

function TagButton({
  name,
  tagType,
  value,
  depth,
  expanded,
  ...buttonProps
}: TagButtonProps) {
  return (
    <button
      {...buttonProps}
      type="button"
      className="grid w-full grid-cols-[minmax(0,1fr)_90px_110px] text-start h-10 items-center px-2 gap-2 border-b border-zinc-300 hover:bg-zinc-100 pl-[calc(0.5rem+var(--depth)*1rem)]"
      style={{ "--depth": depth } as CSSProperties}
    >
      <span className="text-zinc-900 font-medium mt-0.5 grid grid-cols-[1rem_1fr] gap-2 items-center">
        {expanded !== undefined && (
          <ChevronDown
            aria-hidden="true"
            className={`size-4 inline-block${expanded ? "" : " -rotate-90"}`}
          />
        )}
        <span className="col-start-2">{name}</span>
      </span>
      <span className="font-mono text-xs mt-1">{tagType}</span>
      <span className="font-mono text-xs mt-1">{value}</span>
    </button>
  );
}

export default TagButton;
