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
    <header className="shrink-0 flex justify-between items-center gap-4 p-4 border-b border-zinc-300">
      <div className="min-w-0 flex items-center gap-4">
        <h1 className="shrink-0 font-medium text-zinc-900">NBT Lens</h1>
        <div className="min-w-0">
          <p className="truncate">
            {current
              ? `${current.file.name} · ${formatSize(current.file.size)}`
              : "No file selected"}
          </p>
          {documentState.status === "loading" && (
            <p role="status" aria-live="polite" className="text-xs">
              Opening {documentState.pendingFile.name}…
            </p>
          )}
          {documentState.status === "error" && (
            <p role="alert" className="text-xs text-red-600">
              {current
                ? `Could not open ${documentState.failedFile.name}; still showing ${current.file.name}.`
                : documentState.message}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenFile}
        className="shrink-0 text-zinc-900 bg-zinc-50 rounded-lg py-2 px-4 border border-zinc-300 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
      >
        <FileUp className="size-4 inline-block mr-2" aria-hidden="true" />
        Open file
      </button>
    </header>
  );
}
