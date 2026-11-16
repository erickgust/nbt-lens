import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NbtNode } from "../nbt/node";
import type { FlatNbt } from "../nbt/normalize";
import { createTestModel } from "../test/fixtures";
import type { ParseWorkerResponse } from "./parseInWorker";
import { useNbtDocument } from "./useNbtDocument";

vi.mock("../nbt/normalize", () => ({ inflateNbt: (nbt: unknown) => nbt }));

function asFlatNbt(root: NbtNode) {
  return root as unknown as FlatNbt;
}

class MockParserWorker {
  onmessage: ((event: MessageEvent<ParseWorkerResponse>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  onmessageerror: (() => void) | null = null;
  postMessage = vi.fn<(buffer: ArrayBuffer, transfer: ArrayBuffer[]) => void>();
  terminate = vi.fn();

  respond(data: ParseWorkerResponse) {
    this.onmessage?.(new MessageEvent("message", { data }));
  }

  succeed(model = createTestModel()) {
    this.respond({ type: "success", nbt: asFlatNbt(model.root) });
  }

  fail(message = "Invalid NBT") {
    this.respond({ type: "failure", message });
  }
}

let workers: MockParserWorker[] = [];

beforeEach(() => {
  workers = [];
  vi.stubGlobal("Worker", function () {
    const worker = new MockParserWorker();
    workers.push(worker);
    return worker;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

async function startedWorker(index = 0) {
  await waitFor(() => expect(workers[index]?.postMessage).toHaveBeenCalled());
  return workers[index]!;
}

const unindexableRoot = null as unknown as NbtNode;

function createMockFile(name: string, size = 8) {
  return {
    name,
    size,
    arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(size)),
  } as unknown as File;
}

describe("useNbtDocument", () => {
  it("retains the current document when a replacement fails", async () => {
    const { result } = renderHook(() => useNbtDocument());

    let firstRequest!: Promise<void>;
    act(() => {
      firstRequest = result.current.openFile(createMockFile("first.nbt"));
    });
    const firstWorker = await startedWorker(0);
    act(() => firstWorker.succeed());
    await act(async () => firstRequest);
    const current = result.current.documentState.current;

    let replacementRequest!: Promise<void>;
    act(() => {
      replacementRequest = result.current.openFile(
        createMockFile("replacement.nbt"),
      );
    });
    const replacementWorker = await startedWorker(1);
    expect(result.current.documentState).toMatchObject({
      status: "loading",
      current,
    });

    act(() => replacementWorker.fail());
    await act(async () => replacementRequest);
    expect(result.current.documentState).toMatchObject({
      status: "error",
      current,
      failedFile: { name: "replacement.nbt" },
    });
  });

  it("ignores a superseded worker and accepts the latest result", async () => {
    const { result } = renderHook(() => useNbtDocument());

    let firstRequest!: Promise<void>;
    act(() => {
      firstRequest = result.current.openFile(createMockFile("first.nbt"));
    });
    const firstWorker = await startedWorker(0);

    let secondRequest!: Promise<void>;
    act(() => {
      secondRequest = result.current.openFile(createMockFile("second.nbt"));
    });
    const secondWorker = await startedWorker(1);
    expect(firstWorker.terminate).toHaveBeenCalled();
    expect(result.current.documentState.status).toBe("loading");

    act(() => secondWorker.succeed(createTestModel("second-")));
    await act(async () => Promise.all([firstRequest, secondRequest]));

    expect(result.current.documentState.status).toBe("ready");
    expect(result.current.documentState.current?.file.name).toBe("second.nbt");
  });

  it("transfers the input file buffer instead of copying it to the worker", async () => {
    const { result } = renderHook(() => useNbtDocument());

    let loadFinished!: Promise<void>;
    act(() => {
      loadFinished = result.current.openFile(createMockFile("input.nbt"));
    });
    const worker = await startedWorker();

    const [buffer, buffersToTransfer] = worker.postMessage.mock.calls[0]!;
    expect(buffersToTransfer).toEqual([buffer]);

    act(() => worker.succeed());
    await act(async () => loadFinished);
    expect(result.current.documentState.current?.tree).toEqual(
      createTestModel(),
    );
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it("shows an error and releases the worker if its root cannot be indexed", async () => {
    const { result } = renderHook(() => useNbtDocument());

    let loadFinished!: Promise<void>;
    act(() => {
      loadFinished = result.current.openFile(createMockFile("bad.nbt"));
    });
    const worker = await startedWorker();

    act(() =>
      worker.respond({ type: "success", nbt: asFlatNbt(unindexableRoot) }),
    );
    await act(async () => loadFinished);

    expect(result.current.documentState).toMatchObject({
      status: "error",
      current: null,
    });
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it.each([
    {
      description: "the worker crashes",
      trigger: (worker: MockParserWorker) =>
        worker.onerror?.(new ErrorEvent("error", { message: "Broken" })),
    },
    {
      description: "the response cannot be decoded",
      trigger: (worker: MockParserWorker) => worker.onmessageerror?.(),
    },
  ])("shows an error and cleans up when $description", async ({ trigger }) => {
    const { result } = renderHook(() => useNbtDocument());

    let loadFinished!: Promise<void>;
    act(() => {
      loadFinished = result.current.openFile(createMockFile("bad.nbt"));
    });
    const worker = await startedWorker();

    act(() => trigger(worker));
    await act(async () => loadFinished);

    expect(result.current.documentState.status).toBe("error");
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(worker.onmessage).toBeNull();
  });

  it("shows an error and cleans up if transferring the input buffer fails", async () => {
    vi.stubGlobal("Worker", function () {
      const worker = new MockParserWorker();
      worker.postMessage.mockImplementation(() => {
        throw new Error("Cannot transfer");
      });
      workers.push(worker);
      return worker;
    });
    const { result } = renderHook(() => useNbtDocument());

    await act(async () => {
      await result.current.openFile(createMockFile("bad.nbt"));
    });

    expect(result.current.documentState.status).toBe("error");
    expect(workers[0]!.terminate).toHaveBeenCalledOnce();
    expect(workers[0]!.onmessage).toBeNull();
  });

  it("cancels the worker and settles the pending load when unmounted", async () => {
    const { result, unmount } = renderHook(() => useNbtDocument());

    let loadFinished!: Promise<void>;
    act(() => {
      loadFinished = result.current.openFile(createMockFile("pending.nbt"));
    });
    const worker = await startedWorker();

    unmount();
    await loadFinished;

    expect(worker.terminate).toHaveBeenCalledOnce();
  });
});
