import type { ReactNode } from "react";
import { ariaShortcut, shortcutLabel } from "../shortcuts";
import Kbd from "./Kbd";

type OpenFileButtonProps = {
  onOpenFile: () => void;
  disabled?: boolean;
  children: ReactNode;
};

export default function OpenFileButton({
  onOpenFile,
  disabled,
  children,
}: OpenFileButtonProps) {
  return (
    <button
      type="button"
      onClick={onOpenFile}
      disabled={disabled}
      aria-keyshortcuts={ariaShortcut("O")}
      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-2 rounded-xs border border-line-strong px-2 text-label text-fg-2 uppercase transition-[scale,color,background-color] duration-150 ease-out-strong hover:bg-hover hover:text-fg enabled:active:scale-97 disabled:cursor-wait disabled:text-fg-4"
    >
      {children}
      <Kbd>{shortcutLabel("O")}</Kbd>
    </button>
  );
}
