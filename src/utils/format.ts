import type { NbtNode } from "../types/nbt";
import { isContainer } from "./isContainer";

export function getNodeDisplayValue(node: NbtNode): string {
  if (isContainer(node)) {
    return formatCount(node.children.length, "child", "children");
  }

  if (ArrayBuffer.isView(node.value)) {
    return formatCount(node.value.length, "value", "values");
  }

  return String(node.value);
}

export const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});

const pluralRules = new Intl.PluralRules("en-US");

export function formatCount(count: number, one: string, other: string) {
  const noun = pluralRules.select(count) === "one" ? one : other;
  return `${numberFormatter.format(count)} ${noun}`;
}

export function formatSize(sizeBytes: number) {
  const KB = 1024;
  const MB = KB * 1024;

  return sizeBytes < KB
    ? `${numberFormatter.format(sizeBytes)} B`
    : sizeBytes < MB
      ? `${numberFormatter.format(sizeBytes / KB)} KB`
      : `${numberFormatter.format(sizeBytes / MB)} MB`;
}
