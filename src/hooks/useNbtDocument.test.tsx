import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createTestModel } from "../test/fixtures";
import type { NbtNode } from "../types/nbt";
import type { ParseWorkerRequest, ParseWorkerResponse } from "../types/worker";
import { useNbtDocument } from "./useNbtDocument";

class MockParserWorker {
  onmessage: ((event: MessageEvent<ParseWorkerResponse>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  onmessageerror: (() => void) | null = null;
  postMessage = vi.fn<(request: ParseWorkerRequest, transfer: ArrayBuffer[]) => void>();
  terminate = vi.fn();

  get requestId(): number {
    const request = this.postMessage.mock.calls[0]?.[0];
    if (!request) throw new Error("Worker has not received a request");
    return request.requestId;
  }

  succeed(model = createTestModel()) {
    this.onmessage?.(
      new MessageEvent("message", {
        data: { type: "success", requestId: this.requestId, root: model.root },
      }),
    );
  }

  fail(message = "Invalid NBT") {
    this.onmessage?.(
      new MessageEvent("message", {
        data: { type: "failure", requestId: this.requestId, message },
      }),
    );
  }
}

function createWorkerFactory(...workers: MockParserWorker[]) {
  const queue = [...workers];
  return () => {
    const worker = queue.shift();
    if (!worker) throw new Error("The test did not provide enough parser workers");
    return worker as unknown as Worker;
  };
}

function createInvalidRootResponse(requestId: number) {
  // Deliberately broken: indexing this root would throw. Stale responses must
  // be ignored before indexing, while current responses must report the error.
  return new MessageEvent<ParseWorkerResponse>("message", {
    data: {
      type: "success",
      requestId,
      root: null as unknown as NbtNode,
    },
  });
}

function createMockFile(name: string, declaredSize = 8, actualSize = declaredSize) {
  return {
    name,
    size: declaredSize,
    arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(actualSize)),
  } as unknown as File;
}

describe("useNbtDocument", () => {
  it("retains the current document when a replacement fails", async () => {
    const firstWorker = new MockParserWorker();
    const replacementWorker = new MockParserWorker();
    const workerFactory = createWorkerFactory(firstWorker, replacementWorker);
    const { result } = renderHook(() => useNbtDocument(workerFactory));

    const firstFile = createMockFile("first.nbt");
    let firstRequest!: Promise<void>;
    act(() => {
      firstRequest = result.current.openFile(firstFile);
    });
    await waitFor(() => expect(firstWorker.postMessage).toHaveBeenCalled());
    act(() => firstWorker.succeed());
    await act(async () => firstRequest);
    const current = result.current.documentState.current;

    let replacementRequest!: Promise<void>;
    act(() => {
      replacementRequest = result.current.openFile(
        createMockFile("replacement.nbt"),
      );
    });
    await waitFor(() => expect(replacementWorker.postMessage).toHaveBeenCalled());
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
    const firstWorker = new MockParserWorker();
    const secondWorker = new MockParserWorker();
    const workerFactory = createWorkerFactory(firstWorker, secondWorker);
    const { result } = renderHook(() => useNbtDocument(workerFactory));

    let firstRequest!: Promise<void>;
    act(() => {
      firstRequest = result.current.openFile(createMockFile("first.nbt"));
    });
    await waitFor(() => expect(firstWorker.postMessage).toHaveBeenCalled());

    const staleHandler = firstWorker.onmessage;
    let secondRequest!: Promise<void>;
    act(() => {
      secondRequest = result.current.openFile(createMockFile("second.nbt"));
    });
    await waitFor(() => expect(secondWorker.postMessage).toHaveBeenCalled());
    expect(firstWorker.terminate).toHaveBeenCalled();
    // Simulate an old message that was already queued before cancellation.
    act(() => {
      staleHandler?.(createInvalidRootResponse(firstWorker.requestId));
    });
    expect(result.current.documentState.status).toBe("loading");

    act(() => secondWorker.succeed(createTestModel("second-")));
    await act(async () => Promise.all([firstRequest, secondRequest]));

    expect(result.current.documentState.status).toBe("ready");
    expect(result.current.documentState.current?.file.name).toBe("second.nbt");
  });

  it("rejects incomplete reads before starting a worker", async () => {
    const workerFactory = vi.fn(createWorkerFactory(new MockParserWorker()));
    const { result } = renderHook(() => useNbtDocument(workerFactory));

    await act(async () => {
      await result.current.openFile(createMockFile("short.nbt", 8, 4));
    });

    expect(workerFactory).not.toHaveBeenCalled();
    expect(result.current.documentState).toMatchObject({
      status: "error",
      message: "Failed to read or parse the file.",
    });
  });

  it("transfers the input file buffer instead of copying it to the worker", async () => {
    const worker = new MockParserWorker();
    const workerFactory = createWorkerFactory(worker);
    const { result } = renderHook(() => useNbtDocument(workerFactory));

    let loadFinished!: Promise<void>;
    act(() => {
      loadFinished = result.current.openFile(createMockFile("input.nbt"));
    });
    await waitFor(() => expect(worker.postMessage).toHaveBeenCalled());

    const [request, buffersToTransfer] = worker.postMessage.mock.calls[0]!;
    expect(buffersToTransfer).toEqual([request.buffer]);

    act(() => worker.succeed());
    await act(async () => loadFinished);
    expect(result.current.documentState.current?.tree).toEqual(createTestModel());
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it("waits for the matching request ID before trying to index a response", async () => {
    const worker = new MockParserWorker();
    const workerFactory = createWorkerFactory(worker);
    const { result } = renderHook(() => useNbtDocument(workerFactory));

    let loadFinished!: Promise<void>;
    act(() => {
      loadFinished = result.current.openFile(createMockFile("input.nbt"));
    });
    await waitFor(() => expect(worker.postMessage).toHaveBeenCalled());

    act(() => {
      worker.onmessage?.(createInvalidRootResponse(worker.requestId + 1));
    });
    expect(result.current.documentState.status).toBe("loading");
    expect(worker.terminate).not.toHaveBeenCalled();

    act(() => worker.succeed());
    await act(async () => loadFinished);
    expect(result.current.documentState.status).toBe("ready");
  });

  it("shows an error and releases the worker if its root cannot be indexed", async () => {
    const worker = new MockParserWorker();
    const workerFactory = createWorkerFactory(worker);
    const { result } = renderHook(() => useNbtDocument(workerFactory));

    let loadFinished!: Promise<void>;
    act(() => {
      loadFinished = result.current.openFile(createMockFile("bad.nbt"));
    });
    await waitFor(() => expect(worker.postMessage).toHaveBeenCalled());

    act(() => {
      worker.onmessage?.(createInvalidRootResponse(worker.requestId));
    });
    await act(async () => loadFinished);

    expect(result.current.documentState).toMatchObject({
      status: "error",
      current: null,
    });
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  const workerFailures = [
    {
      description: "the worker crashes",
      trigger: (worker: MockParserWorker) => {
        worker.onerror?.(new ErrorEvent("error", { message: "Broken" }));
      },
    },
    {
      description: "the response cannot be decoded",
      trigger: (worker: MockParserWorker) => {
        worker.onmessageerror?.();
      },
    },
  ];

  it.each(workerFailures)(
    "shows an error and cleans up when $description",
    async ({ trigger }) => {
      const worker = new MockParserWorker();
      const workerFactory = createWorkerFactory(worker);
      const { result } = renderHook(() => useNbtDocument(workerFactory));

      let loadFinished!: Promise<void>;
      act(() => {
        loadFinished = result.current.openFile(createMockFile("bad.nbt"));
      });
      await waitFor(() => expect(worker.postMessage).toHaveBeenCalled());

      act(() => trigger(worker));
      await act(async () => loadFinished);

      expect(result.current.documentState.status).toBe("error");
      expect(worker.terminate).toHaveBeenCalledOnce();
      expect(worker.onmessage).toBeNull();
    },
  );

  it("shows an error and cleans up if transferring the input buffer fails", async () => {
    const worker = new MockParserWorker();
    worker.postMessage.mockImplementation(() => {
      throw new Error("Cannot transfer");
    });
    const workerFactory = createWorkerFactory(worker);
    const { result } = renderHook(() => useNbtDocument(workerFactory));

    await act(async () => {
      await result.current.openFile(createMockFile("bad.nbt"));
    });

    expect(result.current.documentState.status).toBe("error");
    expect(worker.terminate).toHaveBeenCalledOnce();
    expect(worker.onmessage).toBeNull();
  });

  it("cancels the worker and settles the pending load when unmounted", async () => {
    const worker = new MockParserWorker();
    const workerFactory = createWorkerFactory(worker);
    const { result, unmount } = renderHook(() => useNbtDocument(workerFactory));

    let loadFinished!: Promise<void>;
    act(() => {
      loadFinished = result.current.openFile(createMockFile("pending.nbt"));
    });
    await waitFor(() => expect(worker.postMessage).toHaveBeenCalled());

    unmount();
    await loadFinished;

    expect(worker.terminate).toHaveBeenCalledOnce();
  });
});
