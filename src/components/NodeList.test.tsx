import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createTestModel } from "../test/fixtures";
import { getVisibleNodes } from "../utils/nbtTree";
import NodeList from "./NodeList";

const { scrollToIndex } = vi.hoisted(() => ({ scrollToIndex: vi.fn() }));

vi.mock("@tanstack/react-virtual", () => ({
  defaultRangeExtractor: ({ startIndex, endIndex }: {
    startIndex: number;
    endIndex: number;
  }) =>
    Array.from(
      { length: endIndex - startIndex + 1 },
      (_, index) => startIndex + index,
    ),
  useVirtualizer: ({
    count,
    getItemKey,
  }: {
    count: number;
    getItemKey: (index: number) => string;
  }) => ({
    getTotalSize: () => count * 40,
    getVirtualItems: () =>
      Array.from({ length: count }, (_, index) => ({
        index,
        key: getItemKey(index),
        size: 40,
        start: index * 40,
      })),
    scrollToIndex,
  }),
}));

describe("NodeList", () => {
  it("exposes virtualized tree semantics and keyboard selection", async () => {
    const user = userEvent.setup();
    const model = createTestModel();
    const rows = getVisibleNodes(model, new Set(["0", "2", "3"]));
    const visibleIndexById = new Map(
      rows.map((row, index) => [row.node.id, index] as const),
    );
    const onSelectNode = vi.fn();
    const onToggleNode = vi.fn();

    render(
      <NodeList
        documentId="document"
        rows={rows}
        visibleIndexById={visibleIndexById}
        selectedNodeId="0"
        onSelectNode={onSelectNode}
        onToggleNode={onToggleNode}
        matchedIds={new Set(["4"])}
        scrollRequest={null}
        isBusy={false}
      />,
    );

    const tree = screen.getByRole("tree");
    const inventory = screen.getByRole("treeitem", { name: /inventory/ });
    expect(tree).toHaveAttribute("aria-activedescendant", "nbt-tree-document-0");
    expect(inventory).toHaveAttribute("aria-level", "2");
    expect(inventory).toHaveAttribute("aria-posinset", "2");
    expect(inventory).toHaveAttribute("aria-setsize", "2");
    expect(inventory).toHaveAttribute("aria-expanded", "true");

    tree.focus();
    await user.keyboard("{ArrowDown}");
    expect(onSelectNode).toHaveBeenCalledWith("1");

    await user.click(screen.getByRole("button", { name: "Collapse root" }));
    expect(onToggleNode).toHaveBeenCalledWith("0");
    expect(onSelectNode).toHaveBeenCalledTimes(1);

    await user.click(inventory);
    expect(onSelectNode).toHaveBeenLastCalledWith("2");
  });

  it("supports tree navigation keys", async () => {
    const user = userEvent.setup();
    const model = createTestModel();
    const expandedRows = getVisibleNodes(model, new Set(["0", "2", "3"]));
    const collapsedRows = getVisibleNodes(model, new Set(["0"]));
    const onSelectNode = vi.fn();
    const onToggleNode = vi.fn();

    function renderList(rows: typeof expandedRows, selectedNodeId: string) {
      return (
        <NodeList
          documentId="keyboard"
          rows={rows}
          visibleIndexById={new Map(
            rows.map((row, index) => [row.node.id, index] as const),
          )}
          selectedNodeId={selectedNodeId}
          onSelectNode={onSelectNode}
          onToggleNode={onToggleNode}
          matchedIds={new Set()}
          scrollRequest={null}
          isBusy={false}
        />
      );
    }

    const { rerender } = render(renderList(expandedRows, "0"));
    const tree = screen.getByRole("tree");
    tree.focus();

    await user.keyboard("{ArrowRight}");
    expect(onSelectNode).toHaveBeenLastCalledWith("1");
    await user.keyboard("{End}");
    expect(onSelectNode).toHaveBeenLastCalledWith("5");
    await user.keyboard("{Home}");
    expect(onSelectNode).toHaveBeenLastCalledWith("0");

    rerender(renderList(expandedRows, "4"));
    tree.focus();
    await user.keyboard("{ArrowLeft}");
    expect(onSelectNode).toHaveBeenLastCalledWith("3");

    rerender(renderList(collapsedRows, "2"));
    tree.focus();
    await user.keyboard("{ArrowRight}");
    expect(onToggleNode).toHaveBeenLastCalledWith("2");

    rerender(renderList(expandedRows, "2"));
    tree.focus();
    await user.keyboard("{ArrowLeft}");
    expect(onToggleNode).toHaveBeenLastCalledWith("2");
    await user.keyboard(" ");
    expect(onSelectNode).toHaveBeenLastCalledWith("2");
  });
});
