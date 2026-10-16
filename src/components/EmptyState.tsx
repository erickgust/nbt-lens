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
      className="flex-1 grid place-items-center p-6"
    >
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 grid size-14 place-items-center rounded-2xl border border-zinc-300 bg-zinc-50 text-zinc-700">
          <FileUp className="size-6" aria-hidden="true" />
        </div>
        <h2
          id="empty-state-heading"
          className="text-xl font-medium text-zinc-900"
        >
          Inspect Minecraft NBT files
        </h2>
        <p className="mt-3 leading-relaxed">
          Open an .nbt or .dat file to explore its structure and values.
        </p>

        {documentState.status === "error" && (
          <p role="alert" className="mt-4 text-red-600">
            {documentState.message} Choose an NBT file and try again.
          </p>
        )}
        {isReading && (
          <p role="status" className="mt-4">
            Reading and parsing {documentState.pendingFile.name}…
          </p>
        )}

        <button
          type="button"
          onClick={onOpenFile}
          disabled={isReading}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-5 py-2.5 font-medium text-zinc-50 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-wait disabled:opacity-60"
        >
          {isReading ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <FileUp className="size-4" aria-hidden="true" />
          )}
          {isReading
            ? "Reading…"
            : documentState.status === "error"
              ? "Try again"
              : "Open file"}
        </button>
        <p className="mt-4 text-xs text-zinc-500">
          Files are processed locally in your browser.
        </p>
      </div>
    </main>
  );
}
