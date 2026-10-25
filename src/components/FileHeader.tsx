import { FileUp } from "lucide-react";
import type { DocumentState } from "../hooks/useNbtDocument";
import { formatSize } from "../utils/format";

type FileHeaderProps = {
  documentState: DocumentState;
  onOpenFile: () => void;
};

export default function FileHeader({
  documentState,
  onOpenFile,
}: FileHeaderProps) {
  const current = documentState.current;

  return (
    <header className="shrink-0 flex flex-wrap items-center gap-[9px] min-h-[46px] px-3 py-1.5 border-b border-line bg-base">
      <h1 className="shrink-0 font-extrabold text-[15px] tracking-[0.5px] uppercase whitespace-nowrap">
        NBT Lens
      </h1>
      <div className="w-px h-[22px] mx-[3px] bg-line" aria-hidden="true" />
      <button
        type="button"
        onClick={onOpenFile}
        className="shrink-0 inline-flex items-center gap-1.5 h-7 px-3 border border-line bg-base text-[11px] font-semibold tracking-[0.8px] uppercase cursor-pointer transition-transform duration-150 ease-out-strong hover:border-accent hover:text-accent active:scale-[0.97] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <FileUp
          className="size-3.5"
          strokeWidth={2}
          absoluteStrokeWidth
          aria-hidden="true"
        />
        Open file
      </button>
      <div className="min-w-0 basis-48 grow ml-auto text-right text-[10px] tracking-[0.8px] uppercase text-dim">
        <p className="wrap-anywhere">
          {current ? (
            <>
              <span className="font-semibold text-fg">{current.file.name}</span>
              {` · ${formatSize(current.file.size)}`}
            </>
          ) : (
            "No file selected"
          )}
        </p>
        {documentState.status === "loading" && (
          <p role="status" aria-live="polite">
            Opening {documentState.pendingFile.name}…
          </p>
        )}
        {documentState.status === "error" && (
          <p
            role="alert"
            className="text-danger transition-[opacity,translate] duration-200 ease-out-strong starting:opacity-0 starting:-translate-y-1 motion-reduce:starting:translate-y-0"
          >
            {current
              ? `Could not read ${documentState.failedFile.name} as NBT. Open a different .nbt or .dat file; still showing ${current.file.name}.`
              : documentState.message}
          </p>
        )}
      </div>
    </header>
  );
}
