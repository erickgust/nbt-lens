import { describe, expect, it } from "vitest";
import { getPayloadByteSize } from "./byteSize";

describe("getPayloadByteSize", () => {
  it("sizes payloads the way the Java NBT wire format encodes them", () => {
    expect(
      getPayloadByteSize({
        name: "root",
        nodeType: "Compound",
        children: [
          { name: "b", nodeType: "Byte", value: 1 },
          { name: "name", nodeType: "String", value: "aé\u0000" },
          {
            name: "ints",
            nodeType: "IntArray",
            value: new Int32Array(2),
          },
          {
            name: "list",
            nodeType: "List",
            children: [{ name: "[0]", nodeType: "Long", value: 1n }],
          },
        ],
      }),
    ).toBe(1 + (3 + 1 + 1) + (3 + 4 + 2 + 5) + (3 + 4 + 4 + 8) + (3 + 4 + 13));
  });
});
