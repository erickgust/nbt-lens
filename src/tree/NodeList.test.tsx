import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { createTestModel } from "../test/fixtures";
import NodeList from "./NodeList";
import { useNodeTree } from "./useNodeTree";

vi.mock("@tanstack/react-virtual", () => import("../test/mockVirtualizer"));

function TreeHarness() {
  const tree = useNodeTree(createTestModel());
  return (
    <NodeList
      tree={tree}
      labelledBy="heading"
      isSearchMatch={() => false}
      scrollRequest={null}
      isBusy={false}
    />
  );
}

function item(name: string) {
  return screen.getByRole("treeitem", {
    name: (accessibleName) => accessibleName.startsWith(`${name},`),
  });
}

function selectedName() {
  return screen
    .getByRole("treeitem", { selected: true })
    .getAttribute("aria-label")
    ?.split(",")[0];
}

describe("NodeList", () => {
  it("exposes tree semantics and points the active descendant at the selection", async () => {
    const user = userEvent.setup();
    render(<TreeHarness />);

    const tree = screen.getByRole("tree");
    const inventory = item("inventory");
    expect(inventory).toHaveAttribute("aria-level", "2");
    expect(inventory).toHaveAttribute("aria-posinset", "2");
    expect(inventory).toHaveAttribute("aria-setsize", "2");
    expect(inventory).toHaveAttribute("aria-expanded", "false");
    expect(tree).toHaveAttribute("aria-activedescendant", item("root").id);

    await user.click(inventory);
    expect(selectedName()).toBe("inventory");
    expect(tree).toHaveAttribute("aria-activedescendant", inventory.id);
    expect(tree).toHaveFocus();
  });

  it("moves the selection to a parent that collapses over it", async () => {
    const user = userEvent.setup();
    render(<TreeHarness />);

    await user.click(item("player.name"));
    await user.click(screen.getByRole("button", { name: "Collapse root" }));

    expect(selectedName()).toBe("root");
    expect(screen.queryByRole("treeitem", { name: /^inventory,/ })).toBeNull();
  });

  it("supports tree navigation keys", async () => {
    const user = userEvent.setup();
    render(<TreeHarness />);
    screen.getByRole("tree").focus();

    await user.keyboard("{ArrowRight}");
    expect(selectedName()).toBe("player.name");
    await user.keyboard("{End}");
    expect(selectedName()).toBe("inventory");

    await user.keyboard("{ArrowRight}");
    expect(item("inventory")).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(selectedName()).toBe("Count");

    await user.keyboard("{ArrowLeft}");
    expect(selectedName()).toBe("[0]");
    await user.keyboard("{ArrowLeft}");
    expect(item("[0]")).toHaveAttribute("aria-expanded", "false");

    await user.keyboard("{ArrowUp}");
    expect(selectedName()).toBe("inventory");
    await user.keyboard("{Home}");
    expect(selectedName()).toBe("root");
  });

  it("copies the selected node path with the copy shortcut", async () => {
    const user = userEvent.setup();
    render(<TreeHarness />);

    await user.click(item("inventory"));
    await user.keyboard("{Control>}c{/Control}");

    expect(await navigator.clipboard.readText()).toBe("root.inventory");
  });
});
