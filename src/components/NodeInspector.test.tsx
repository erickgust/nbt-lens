import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { NbtNode } from "../nbt/node";
import { createNbtTreeModel } from "../tree/tree";
import NodeInspector from "./NodeInspector";

describe("NodeInspector", () => {
  it.each([
    { nodeType: "ByteArray", value: new Int8Array([-128, 127]) },
    { nodeType: "IntArray", value: new Uint32Array([0, 4_000_000_000]) },
    {
      nodeType: "LongArray",
      value: new BigInt64Array([-9_007_199_254_740_993n, 9n]),
    },
  ] as const)("previews $nodeType values without losing precision", (tag) => {
    const node: NbtNode = { id: "0", name: "array", ...tag };
    const model = createNbtTreeModel(node);
    const row = model.rowById.get(node.id);
    if (!row) throw new Error("Expected indexed array");

    render(<NodeInspector selectedNode={row} onSelectNode={vi.fn()} />);
    const preview = screen.getByRole("region", { name: "Array preview" });
    expect(within(preview).getByText("Showing 2 of 2 values")).toBeVisible();
    for (const value of tag.value) {
      expect(within(preview).getByText(String(value))).toBeVisible();
    }
  });

  it("limits the array preview and handles empty arrays", () => {
    function arrayRow(value: Int8Array) {
      const model = createNbtTreeModel({
        id: "0",
        name: "array",
        nodeType: "ByteArray",
        value,
      });
      const row = model.rowById.get("0");
      if (!row) throw new Error("Expected indexed array");
      return row;
    }

    const { rerender } = render(
      <NodeInspector
        selectedNode={arrayRow(new Int8Array(25))}
        onSelectNode={vi.fn()}
      />,
    );
    const preview = screen.getByRole("region", { name: "Array preview" });
    expect(within(preview).getByText("Showing 20 of 25 values")).toBeVisible();
    expect(within(preview).getAllByRole("term")).toHaveLength(20);

    rerender(
      <NodeInspector
        selectedNode={arrayRow(new Int8Array())}
        onSelectNode={vi.fn()}
      />,
    );
    expect(screen.getByText("Empty array")).toBeVisible();
    expect(screen.queryByText(/^Showing/)).not.toBeInTheDocument();
  });
});
