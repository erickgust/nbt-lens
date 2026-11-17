import { isContainer, type NbtNode } from "./node";

export function getNodeDisplayValue(node: NbtNode): string {
  if (isContainer(node)) {
    return formatCount(node.children.length, "child", "children");
  }

  if (ArrayBuffer.isView(node.value)) {
    return formatCount(node.value.length, "value", "values");
  }

  return String(node.value);
}

export function getNodePreview(node: NbtNode): string {
  if (node.nodeType !== "Compound" || node.children.length === 0) {
    return getNodeDisplayValue(node);
  }

  const names = node.children
    .slice(0, 4)
    .map((child) => child.name)
    .join(", ");
  const more = node.children.length > 4 ? "…" : "";
  return `${numberFormatter.format(node.children.length)} · ${names}${more}`;
}

export function dashUuid(hex: string): string {
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

export function formatUuid(ints: ArrayLike<number>): string {
  return dashUuid(
    Array.from(ints, (int) => (int >>> 0).toString(16).padStart(8, "0")).join(
      "",
    ),
  );
}

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function formatDate(timestamp: number) {
  return dateFormatter.format(timestamp);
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
