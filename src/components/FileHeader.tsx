import { FileUp } from "lucide-react";
import type { DocumentState } from "../document/useNbtDocument";
import { formatSize } from "../nbt/format";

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
    <header className="flex min-h-[46px] shrink-0 flex-wrap items-center gap-[9px] border-b border-line bg-base px-3 py-1.5">
      <h1 className="shrink-0 text-title font-extrabold tracking-[0.5px] whitespace-nowrap uppercase">
        NBT Lens
      </h1>
      <div className="mx-[3px] h-[22px] w-px bg-line" aria-hidden="true" />
      <button
        type="button"
        onClick={onOpenFile}
        className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 border border-line bg-base px-3 text-2xs font-semibold tracking-[0.8px] uppercase transition-transform duration-150 ease-out-strong hover:border-accent hover:text-accent focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.96]"
      >
        <FileUp
          className="size-3.5"
          strokeWidth={2}
          absoluteStrokeWidth
          aria-hidden="true"
        />
        Open file
      </button>
      <div className="ml-auto min-w-0 grow basis-48 text-right text-2xs tracking-[0.8px] text-dim uppercase">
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
        <p role="status">
          {documentState.status === "loading" &&
            `Opening ${documentState.pendingFile.name}…`}
        </p>
        {documentState.status === "error" && current && (
          <p
            role="alert"
            className="text-danger transition-[opacity,translate] duration-200 ease-out-strong starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
          >
            {`Could not read ${documentState.failedFile.name} as NBT. Open a different .nbt or .dat file; still showing ${current.file.name}.`}
          </p>
        )}
      </div>
    </header>
  );
}
