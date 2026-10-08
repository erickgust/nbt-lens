import { useRef, useState } from "react";
import { parseNbtFile } from "../adapter";
import type { NbtNode } from "../types/nbt";

export type NbtFileState =
  | { status: "idle"; root: NbtNode }
  | { status: "reading"; file: File; root: NbtNode }
  | {
      status: "success";
      file: File;
      buffer: ArrayBuffer;
      root: NbtNode;
      parseDurationMs: number;
    }
  | { status: "error"; file: File; message: string; root: NbtNode };

export function useNbtFile(initialRoot: NbtNode, onLoad: (root: NbtNode) => void) {
  const [nbtFileState, setNbtFileState] = useState<NbtFileState>({
    status: "idle",
    root: initialRoot,
  });
  const fileReadIdRef = useRef(0);

  async function readFile(file: File) {
    const readId = ++fileReadIdRef.current;

    try {
      setNbtFileState((current) => ({
        status: "reading",
        file,
        root: current.root,
      }));
      const buffer = await file.arrayBuffer();

      if (readId !== fileReadIdRef.current) return;

      if (buffer.byteLength !== file.size) {
        throw new Error(
          `File read incomplete: expected ${file.size} bytes, got ${buffer.byteLength} bytes`,
        );
      }

      const t0 = performance.now();
      const root = await parseNbtFile(buffer);
      const t1 = performance.now();

      if (readId !== fileReadIdRef.current) return;
      setNbtFileState({
        status: "success",
        file,
        buffer,
        root,
        parseDurationMs: t1 - t0,
      });

      onLoad(root);
    } catch {
      if (readId !== fileReadIdRef.current) return;

      setNbtFileState((current) => ({
        status: "error",
        file,
        message: "Failed to read or parse the file.",
        root: current.root,
      }));
    }
  }

  return { nbtFileState, readFile };
}
