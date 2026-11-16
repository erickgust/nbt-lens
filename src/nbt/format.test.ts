import { describe, expect, it } from "vitest";
import {
  formatCount,
  formatSize,
  formatUuid,
  getNodeDisplayValue,
  getNodePreview,
} from "./format";

describe("format utilities", () => {
  it("formats byte sizes", () => {
    expect(formatSize(512)).toBe("512 B");
    expect(formatSize(1536)).toBe("1.5 KB");
    expect(formatSize(2 * 1024 * 1024)).toBe("2 MB");
  });

  it("summarizes containers and arrays", () => {
    expect(
      getNodeDisplayValue({
        id: "0",
        name: "root",
        nodeType: "Compound",
        children: [],
      }),
    ).toBe("0 children");
    expect(
      getNodeDisplayValue({
        id: "1",
        name: "bytes",
        nodeType: "ByteArray",
        value: new Uint8Array([1, 2]),
      }),
    ).toBe("2 values");
  });

  it("uses the singular noun for a count of one", () => {
    expect(formatCount(1, "child", "children")).toBe("1 child");
    expect(formatCount(0, "child", "children")).toBe("0 children");
    expect(formatCount(1200, "node", "nodes")).toBe("1,200 nodes");
  });

  it("decodes a four-int array as a UUID", () => {
    expect(formatUuid(new Int32Array([-1, 0x12345678, 1, 255]))).toBe(
      "ffffffff-1234-5678-0000-0001000000ff",
    );
  });

  it("previews the keys of a compound", () => {
    expect(
      getNodePreview({
        id: "0",
        name: "item",
        nodeType: "Compound",
        children: ["Slot", "id", "Count", "tag", "extra"].map((name, id) => ({
          id: String(id + 1),
          name,
          nodeType: "Byte",
          value: 0,
        })),
      }),
    ).toBe("5 · Slot, id, Count, tag…");
  });
});
