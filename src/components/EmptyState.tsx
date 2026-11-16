import { LoaderCircle } from "lucide-react";
import type { DocumentState } from "../document/useNbtDocument";
import OpenFileButton from "./OpenFileButton";

const specs = [
  ["Accepts", ".nbt · .dat"],
  ["Processing", "Local, in your browser"],
  ["Mode", "Read-only"],
];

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
      className="grid flex-1 place-items-center p-8"
    >
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-label text-fg-3 uppercase">No document</p>
          <h2 id="empty-state-heading" className="text-title font-medium">
            Inspect Minecraft NBT files
          </h2>
          <p className="font-sans text-fg-2">
            Open an .nbt or .dat file to explore its structure and values.
          </p>
        </div>

        <dl className="border-b border-line text-label uppercase">
          {specs.map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between gap-4 border-t border-line py-2"
            >
              <dt className="text-fg-3">{label}</dt>
              <dd className="text-fg-2">{value}</dd>
            </div>
          ))}
        </dl>

        {documentState.status === "error" && (
          <p
            role="alert"
            className="font-sans text-danger transition-[opacity,translate] duration-200 ease-out-strong starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
          >
            Failed to read or parse the file. Choose an NBT file and try again.
          </p>
        )}
        {isOpening && (
          <p className="text-meta text-fg-2">
            Opening {documentState.pendingFile.name}…
          </p>
        )}

        <div>
          <OpenFileButton onOpenFile={onOpenFile} disabled={isOpening}>
            {isOpening && (
              <LoaderCircle
                className="size-3 animate-spin"
                strokeWidth={1.5}
                absoluteStrokeWidth
                aria-hidden="true"
              />
            )}
            {isOpening
              ? "Opening…"
              : documentState.status === "error"
                ? "Try again"
                : "Open file"}
          </OpenFileButton>
        </div>
      </div>
    </main>
  );
}
