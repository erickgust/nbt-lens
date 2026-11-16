import type { DocumentState } from "../document/useNbtDocument";
import { formatDate, formatSize } from "../nbt/format";
import { ROOT_INDEX } from "../tree/tree";
import OpenFileButton from "./OpenFileButton";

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
    <header className="flex min-h-10 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-4 py-1">
      <h1 className="shrink-0 text-label font-semibold whitespace-nowrap uppercase">
        NBT Lens
      </h1>
      <OpenFileButton onOpenFile={onOpenFile}>Open file</OpenFileButton>
      <div className="ml-auto min-w-0 grow basis-48 text-right text-meta text-fg-3">
        {current ? (
          <p className="flex flex-wrap items-baseline justify-end gap-x-4">
            <span className="text-label uppercase">
              Root {current.tree.nodes[ROOT_INDEX]!.nodeType}
            </span>
            <span className="text-label uppercase">
              Rev {formatDate(current.file.lastModified)}
            </span>
            <span className="wrap-anywhere">
              <span className="text-fg-2">{current.file.name}</span>
              <span aria-hidden="true"> · </span>
              <span>{formatSize(current.file.size)}</span>
            </span>
          </p>
        ) : (
          <p className="text-label uppercase">No file open</p>
        )}
        <p role="status">
          {documentState.status === "loading" &&
            `Opening ${documentState.pendingFile.name}…`}
        </p>
        {documentState.status === "error" && current && (
          <p
            role="alert"
            className="font-sans text-danger transition-[opacity,translate] duration-200 ease-out-strong starting:-translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
          >
            {`Could not read ${documentState.failedFile.name} as NBT. Open a different .nbt or .dat file; still showing ${current.file.name}.`}
          </p>
        )}
      </div>
    </header>
  );
}
