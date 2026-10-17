import type { IndexedNbtRow } from "./nbt";

export type VisibleNbtRow = IndexedNbtRow & {
  expanded?: boolean;
};

export type ScrollRequest = {
  nodeId: string;
  requestId: number;
};
