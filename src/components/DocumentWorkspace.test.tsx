import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type {
  DocumentState,
  LoadedDocument,
} from "../document/useNbtDocument";
import { createTestModel } from "../test/fixtures";
import DocumentWorkspace from "./DocumentWorkspace";
import EmptyState from "./EmptyState";
import FileHeader from "./FileHeader";

vi.mock("@tanstack/react-virtual", () => import("../test/mockVirtualizer"));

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
    };

    render(<FileHeader documentState={state} onOpenFile={vi.fn()} />);
    expect(screen.getByText(/^current\.nbt/)).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Could not read replacement.nbt as NBT. Open a different .nbt or .dat file; still showing current.nbt.",
    );
  });

  it("announces a failed first load once", () => {
    const state: DocumentState = {
      status: "error",
      current: null,
      failedFile: new File(["bad"], "broken.nbt"),
    };

    render(
      <>
        <FileHeader documentState={state} onOpenFile={vi.fn()} />
        <EmptyState documentState={state} onOpenFile={vi.fn()} />
      </>,
    );
    expect(screen.getAllByRole("alert")).toHaveLength(1);
  });

  it("announces loading through one persistent status region", () => {
    const idle: DocumentState = { status: "idle", current: null };
    const loading: DocumentState = {
      status: "loading",
      current: null,
      pendingFile: new File(["data"], "level.dat"),
    };

    const { rerender } = render(
      <>
        <FileHeader documentState={idle} onOpenFile={vi.fn()} />
        <EmptyState documentState={idle} onOpenFile={vi.fn()} />
      </>,
    );
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();

    rerender(
      <>
        <FileHeader documentState={loading} onOpenFile={vi.fn()} />
        <EmptyState documentState={loading} onOpenFile={vi.fn()} />
      </>,
    );
    expect(screen.getAllByRole("status")).toEqual([status]);
    expect(status).toHaveTextContent("Opening level.dat…");
  });

  it("resets workspace state when the document key changes", async () => {
    const user = userEvent.setup();
    const first = createDocument("first");
    const second = createDocument("second");
    const { rerender } = render(
      <DocumentWorkspace
        key={first.id}
        document={first}
        isLoading={false}
      />,
    );

    await user.click(screen.getByRole("treeitem", { name: /player\.name/ }));
    expect(screen.getByRole("heading", { name: "player.name" })).toBeVisible();

    rerender(
      <DocumentWorkspace
        key={second.id}
        document={second}
        isLoading={false}
      />,
    );
    expect(screen.getByRole("heading", { name: "root" })).toBeVisible();
  });

  it("reveals and selects search matches from the keyboard", async () => {
    const user = userEvent.setup();
    const document = createDocument("search");
    render(<DocumentWorkspace document={document} isLoading={false} />);

    await user.type(screen.getByRole("textbox", { name: "Search nodes" }), "stone{Enter}");

    expect(screen.getByRole("heading", { name: "item" })).toBeVisible();
    expect(screen.getByText(/^1 of 1 match/)).toBeVisible();
    expect(screen.getByRole("treeitem", { selected: true })).toHaveAccessibleName(
      "item, String, Stone",
    );
  });

  it("shows the empty-state error for a failed first load", () => {
    const state: DocumentState = {
      status: "error",
      current: null,
      failedFile: new File(["bad"], "broken.nbt"),
    };

    render(<EmptyState documentState={state} onOpenFile={vi.fn()} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Failed to read or parse the file. Choose an NBT file and try again.",
    );
    expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
  });
});
