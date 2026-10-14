import { useRef, useState } from "react";
import { parseNbtFile } from "../adapter";
import type { NbtNode } from "../types/nbt";

export type NbtFileState =
  | { status: "idle"; root: null }
  | { status: "reading"; file: File; root: NbtNode | null }
  | {
      status: "success";
      file: File;
      root: NbtNode;
      parseDurationMs: number;
    }
  | { status: "error"; file: File; message: string; root: NbtNode | null };

export function useNbtFile() {
  const [nbtFileState, setNbtFileState] = useState<NbtFileState>({
    status: "idle",
    root: null,
  });
  const fileReadIdRef = useRef(0);

  async function readFile(file: File): Promise<NbtNode | null> {
    const readId = ++fileReadIdRef.current;

    try {
      setNbtFileState((current) => ({
        status: "reading",
        file,
        root: current.root,
      }));
      const buffer = await file.arrayBuffer();

      if (readId !== fileReadIdRef.current) return null;

      if (buffer.byteLength !== file.size) {
        throw new Error(
          `File read incomplete: expected ${file.size} bytes, got ${buffer.byteLength} bytes`,
        );
      }

      const t0 = performance.now();
      const root = await parseNbtFile(buffer);
      const t1 = performance.now();

      if (readId !== fileReadIdRef.current) return null;
      setNbtFileState({
        status: "success",
        file,
        root,
        parseDurationMs: t1 - t0,
      });
      return root;
    } catch {
      if (readId !== fileReadIdRef.current) return null;

      setNbtFileState((current) => ({
        status: "error",
        file,
        message: "Failed to read or parse the file.",
        root: current.root,
      }));
      return null;
    }
  }

  return { nbtFileState, readFile };
}
