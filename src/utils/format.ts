import type { NbtNode } from "../types/nbt";
import { isContainer } from "./isContainer";

export function getNodeDisplayValue(node: NbtNode): string {
  if (isContainer(node)) {
    return `${node.children.length} children`;
  }

  if (ArrayBuffer.isView(node.value)) {
    return `${node.value.length} values`;
  }

  return String(node.value);
}

export const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});

export function formatSize(sizeBytes: number | null) {
  if (sizeBytes === null) {
    return "-";
  }

  const KB = 1024;
  const MB = KB * 1024;

  return sizeBytes < KB
    ? `${numberFormatter.format(sizeBytes)} B`
    : sizeBytes < MB
      ? `${numberFormatter.format(sizeBytes / KB)} KB`
      : `${numberFormatter.format(sizeBytes / MB)} MB`;
}
