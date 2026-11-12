import { FileUp, LoaderCircle } from "lucide-react";
import type { DocumentState } from "../document/useNbtDocument";

type EmptyStateProps = {
  documentState: DocumentState;
  onOpenFile: () => void;
};

export default function EmptyState({
  documentState,
  onOpenFile,
}: EmptyStateProps) {
  const isOpening = documentState.status === "loading";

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
          className="text-body font-semibold tracking-[1.5px] uppercase"
        >
          Inspect Minecraft NBT files
        </h2>
        <p className="text-2xs tracking-[1px] uppercase text-dim">
          Open an .nbt or .dat file to explore its structure and values.
        </p>

        {documentState.status === "error" && (
          <p
            role="alert"
            className="text-2xs tracking-[0.5px] text-danger transition-[opacity,translate] duration-200 ease-out-strong starting:opacity-0 starting:-translate-y-1 motion-reduce:starting:translate-y-0"
          >
            Failed to read or parse the file. Choose an NBT file and try again.
          </p>
        )}
        {isOpening && (
          <p className="text-2xs tracking-[0.5px]">
            Opening {documentState.pendingFile.name}…
          </p>
        )}

        <button
          type="button"
          onClick={onOpenFile}
          disabled={isOpening}
          className="inline-flex items-center gap-1.5 h-7 px-3.5 border border-accent bg-accent text-accent-fg text-2xs font-bold tracking-[0.8px] uppercase cursor-pointer transition-transform duration-150 ease-out-strong enabled:active:scale-[0.96] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60"
        >
          {isOpening ? (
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
          {isOpening
            ? "Opening…"
            : documentState.status === "error"
              ? "Try again"
              : "Open file"}
        </button>
        <p className="text-2xs tracking-[1px] uppercase text-dim">
          Files are processed locally in your browser.
        </p>
      </div>
    </main>
  );
}
