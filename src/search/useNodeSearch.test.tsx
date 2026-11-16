import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createTestModel } from "../test/fixtures";
import { useNodeSearch } from "./useNodeSearch";

describe("useNodeSearch", () => {
  it("reveals matches in order, wraps around, and restarts when the query changes", () => {
    const model = createTestModel();
    const revealNode = vi.fn();
    const { result } = renderHook(() => useNodeSearch(model, revealNode));

    act(() => result.current.setQuery("i"));
    const matchIds = result.current.results;
    expect(matchIds.length).toBeGreaterThan(1);

    act(() => result.current.selectNextMatch());
    expect(result.current.activeMatchIndex).toBe(0);
    expect(revealNode).toHaveBeenLastCalledWith(matchIds[0]);
    expect(result.current.scrollRequest?.nodeIndex).toBe(matchIds[0]);

    act(() => result.current.selectPreviousMatch());
    expect(revealNode).toHaveBeenLastCalledWith(matchIds.at(-1));

    act(() => result.current.selectNextMatch());
    expect(result.current.activeMatchIndex).toBe(0);

    act(() => result.current.setQuery("stone"));
    expect(result.current.activeMatchIndex).toBeNull();
    expect(result.current.scrollRequest).toBeNull();
  });
});
