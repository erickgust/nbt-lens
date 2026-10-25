import { FileUp, LoaderCircle } from "lucide-react";
import type { DocumentState } from "../hooks/useNbtDocument";

type EmptyStateProps = {
  documentState: DocumentState;
  onOpenFile: () => void;
};

export default function EmptyState({
  documentState,
  onOpenFile,
}: EmptyStateProps) {
  const isReading = documentState.status === "loading";

  return (
    <main
      aria-labelledby="empty-state-heading"
      className="flex-1 grid place-items-center p-10 bg-panel"
    >
      <div className="w-[min(580px,80%)] min-h-[260px] flex flex-col items-center justify-center gap-[18px] p-8 text-center border border-dashed border-line">
        <div className="grid size-[38px] place-items-center border-2 border-dim text-dim">
          <FileUp
            className="size-4"
            strokeWidth={2.5}
            absoluteStrokeWidth
            aria-hidden="true"
          />
        </div>
        <h2
          id="empty-state-heading"
          className="text-[13px] font-semibold tracking-[1.5px] uppercase"
        >
          Inspect Minecraft NBT files
        </h2>
        <p className="text-[10px] tracking-[1px] uppercase text-dim">
          Open an .nbt or .dat file to explore its structure and values.
        </p>

        {documentState.status === "error" && (
          <p
            role="alert"
            className="text-[11px] tracking-[0.5px] text-danger transition-[opacity,translate] duration-200 ease-out-strong starting:opacity-0 starting:-translate-y-1 motion-reduce:starting:translate-y-0"
          >
            {documentState.message} Choose an NBT file and try again.
          </p>
        )}
        {isReading && (
          <p role="status" className="text-[11px] tracking-[0.5px]">
            Reading and parsing {documentState.pendingFile.name}…
          </p>
        )}

        <button
          type="button"
          onClick={onOpenFile}
          disabled={isReading}
          className="inline-flex items-center gap-1.5 h-7 px-3.5 border border-accent bg-accent text-accent-fg text-[11px] font-bold tracking-[0.8px] uppercase cursor-pointer transition-transform duration-150 ease-out-strong enabled:active:scale-[0.97] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60"
        >
          {isReading ? (
            <LoaderCircle
              className="size-3.5 animate-spin"
              strokeWidth={2.5}
              absoluteStrokeWidth
              aria-hidden="true"
            />
          ) : (
            <FileUp
              className="size-3.5"
              strokeWidth={2.5}
              absoluteStrokeWidth
              aria-hidden="true"
            />
          )}
          {isReading
            ? "Reading…"
            : documentState.status === "error"
              ? "Try again"
              : "Open file"}
        </button>
        <p className="text-[10px] tracking-[1px] uppercase text-dim">
          Files are processed locally in your browser.
        </p>
      </div>
    </main>
  );
}
