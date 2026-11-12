import { vi } from "vitest";

export function defaultRangeExtractor({
  startIndex,
  endIndex,
}: {
  startIndex: number;
  endIndex: number;
}) {
  return Array.from(
    { length: endIndex - startIndex + 1 },
    (_, index) => startIndex + index,
  );
}

export function useVirtualizer({
  count,
  getItemKey,
}: {
  count: number;
  getItemKey: (index: number) => string | number;
}) {
  return {
    getTotalSize: () => count * 40,
    getVirtualItems: () =>
      Array.from({ length: count }, (_, index) => ({
        index,
        key: getItemKey(index),
        size: 40,
        start: index * 40,
      })),
    scrollToIndex: vi.fn(),
  };
}
