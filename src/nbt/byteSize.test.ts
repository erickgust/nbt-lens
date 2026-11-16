import { describe, expect, it } from "vitest";
import { getPayloadByteSize } from "./byteSize";

describe("getPayloadByteSize", () => {
  it("sizes payloads the way the Java NBT wire format encodes them", () => {
    expect(
      getPayloadByteSize({
        id: "0",
        name: "root",
        nodeType: "Compound",
        children: [
          { id: "1", name: "b", nodeType: "Byte", value: 1 },
          { id: "2", name: "name", nodeType: "String", value: "aé\u0000" },
          {
            id: "3",
            name: "ints",
            nodeType: "IntArray",
            value: new Int32Array(2),
          },
          {
            id: "4",
            name: "list",
            nodeType: "List",
            children: [{ id: "5", name: "[0]", nodeType: "Long", value: 1n }],
          },
        ],
      }),
    ).toBe(1 + (3 + 1 + 1) + (3 + 4 + 2 + 5) + (3 + 4 + 4 + 8) + (3 + 4 + 13));
  });
});
