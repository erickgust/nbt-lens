import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createTestModel } from "../test/fixtures";
import type { ParseWorkerResponse } from "../types/worker";
import { useNbtDocument } from "./useNbtDocument";

class MockParserWorker {
  onmessage: ((event: MessageEvent<ParseWorkerResponse>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  onmessageerror: (() => void) | null = null;
  postMessage = vi.fn();
  terminate = vi.fn();

  get requestId(): number {
    const request = this.postMessage.mock.calls[0]?.[0] as
      | { requestId: number }
      | undefined;
    if (!request) throw new Error("Worker has not received a request");
    return request.requestId;
  }

  succeed(model = createTestModel()) {
    this.onmessage?.(
      new MessageEvent("message", {
        data: { type: "success", requestId: this.requestId, model },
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
    const queue = [firstWorker, replacementWorker];
    const workerFactory = () => queue.shift() as unknown as Worker;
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
    const queue = [firstWorker, secondWorker];
    const workerFactory = () => queue.shift() as unknown as Worker;
    const { result } = renderHook(() => useNbtDocument(workerFactory));

    let firstRequest!: Promise<void>;
    act(() => {
      firstRequest = result.current.openFile(createMockFile("first.nbt"));
    });
    await waitFor(() => expect(firstWorker.postMessage).toHaveBeenCalled());

    let secondRequest!: Promise<void>;
    act(() => {
      secondRequest = result.current.openFile(createMockFile("second.nbt"));
    });
    await waitFor(() => expect(secondWorker.postMessage).toHaveBeenCalled());
    expect(firstWorker.terminate).toHaveBeenCalled();

    act(() => secondWorker.succeed(createTestModel("second-")));
    await act(async () => Promise.all([firstRequest, secondRequest]));

    expect(result.current.documentState.status).toBe("ready");
    expect(result.current.documentState.current?.file.name).toBe("second.nbt");
  });

  it("rejects incomplete reads before starting a worker", async () => {
    const workerFactory = vi.fn(() => new MockParserWorker() as unknown as Worker);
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
});
