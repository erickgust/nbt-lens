import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type {
  DocumentState,
  LoadedDocument,
} from "../hooks/useNbtDocument";
import { createTestModel } from "../test/fixtures";
import DocumentWorkspace from "./DocumentWorkspace";
import FileHeader from "./FileHeader";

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
    scrollToIndex: vi.fn(),
  }),
}));

function createDocument(id: string): LoadedDocument {
  const tree = createTestModel(`${id}-`);
  return {
    id,
    file: new File(["data"], `${id}.nbt`),
    tree,
    parseDurationMs: 5,
  };
}

describe("document components", () => {
  it("reports a failed replacement while identifying the retained file", () => {
    const current = createDocument("current");
    const state: DocumentState = {
      status: "error",
      current,
      failedFile: new File(["bad"], "replacement.nbt"),
      message: "Failed to read or parse the file.",
    };

    render(<FileHeader documentState={state} onOpenFile={vi.fn()} />);
    expect(screen.getByText(/^current\.nbt/)).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Could not read replacement.nbt as NBT. Open a different .nbt or .dat file; still showing current.nbt.",
    );
  });

  it("resets workspace state when the document key changes", async () => {
    const user = userEvent.setup();
    const first = createDocument("first");
    const second = createDocument("second");
    const firstState: DocumentState = { status: "ready", current: first };
    const secondState: DocumentState = { status: "ready", current: second };
    const { rerender } = render(
      <DocumentWorkspace
        key={first.id}
        document={first}
        documentState={firstState}
      />,
    );

    await user.click(screen.getByRole("treeitem", { name: /player\.name/ }));
    expect(screen.getByRole("heading", { name: "player.name" })).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Collapse root" }));
    expect(screen.getByRole("heading", { name: "root" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Expand root" }));
    await user.click(screen.getByRole("treeitem", { name: /player\.name/ }));

    rerender(
      <DocumentWorkspace
        key={second.id}
        document={second}
        documentState={secondState}
      />,
    );
    expect(screen.getByRole("heading", { name: "root" })).toBeVisible();
  });
});
