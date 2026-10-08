import { FileUp } from "lucide-react";
import { useRef } from "react";
import type { NbtFileState } from "../hooks/useNbtFile";
import { formatSize } from "../utils/format";

type FileHeaderProps = {
  nbtFileState: NbtFileState;
  onOpenFile: (file: File) => void;
};

export default function FileHeader({ nbtFileState, onOpenFile }: FileHeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="flex justify-between items-center p-4 border-b border-zinc-300">
      <div className="flex items-center gap-4">
        <h1 className="font-medium text-zinc-900">NBT Lens</h1>
        <span>
          {nbtFileState.status === "idle" && "No file selected"}
          {nbtFileState.status === "reading" && "Reading…"}
          {nbtFileState.status === "success" && (
            <>
              {nbtFileState.file.name} ·{" "}
              {formatSize(nbtFileState.buffer.byteLength)}
            </>
          )}
          {nbtFileState.status === "error" && (
            <span className="text-red-400">
              Error reading file: {nbtFileState.message}
            </span>
          )}
        </span>
      </div>

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="text-zinc-900 bg-zinc-50 rounded-lg py-2 px-4 border border-zinc-300 hover:bg-zinc-100"
      >
        <FileUp className="size-4 inline-block mr-2" aria-hidden="true" />
        Open file
      </button>

      <input
        ref={fileInputRef}
        type="file"
        id="open-file"
        className="hidden"
        accept=".nbt,.dat"
        onChange={(e) => {
          const file = e.currentTarget.files?.[0];

          if (!file) return;

          onOpenFile(file);

          e.currentTarget.value = "";
        }}
      />
    </header>
  );
}
