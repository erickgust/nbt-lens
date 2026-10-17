import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createTestModel } from "../test/fixtures";
import { searchNodes } from "../utils/searchNodes";
import { useSearchNavigation } from "./useSearchNavigation";

describe("useSearchNavigation", () => {
  it("selects the first result, wraps, and resets without synchronization effects", () => {
    const { results: matches } = searchNodes(
      createTestModel().rows,
      "inventory",
    );
    const revealNode = vi.fn();
    const { result } = renderHook(() =>
      useSearchNavigation({ matches, revealNode }),
    );

    act(() => result.current.selectNextMatch());
    expect(result.current.activeMatchIndex).toBe(0);
    expect(revealNode).toHaveBeenLastCalledWith("2", ["0"]);

    act(() => result.current.selectPreviousMatch());
    expect(result.current.activeMatchIndex).toBe(matches.length - 1);

    act(() => result.current.selectNextMatch());
    expect(result.current.activeMatchIndex).toBe(0);

    act(() => result.current.resetNavigation());
    expect(result.current.activeMatchIndex).toBeNull();
    expect(result.current.scrollRequest).toBeNull();
  });
});
