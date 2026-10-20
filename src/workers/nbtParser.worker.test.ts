// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { write } from "nbtify";
import type { ParseWorkerRequest, ParseWorkerResponse } from "../types/worker";

// Run the real handler without starting a browser worker. Copying each response
// with its transfer list reproduces postMessage's buffer ownership behavior.
async function startParserWorker() {
  const receivedMessages: ParseWorkerResponse[] = [];
  const postMessage = vi.fn(
    (message: ParseWorkerResponse, buffersToTransfer: ArrayBuffer[] = []) => {
      const receivedMessage = structuredClone(message, {
        transfer: buffersToTransfer,
      });
      receivedMessages.push(receivedMessage);
    },
  );

  vi.stubGlobal("postMessage", postMessage);
  vi.stubGlobal("onmessage", null);
  await import("./nbtParser.worker");

  const handleMessage = globalThis.onmessage as unknown as (
    event: MessageEvent<ParseWorkerRequest>,
  ) => Promise<void>;

  async function parse(buffer: ArrayBuffer, requestId: number) {
    await handleMessage(
      new MessageEvent("message", {
        data: { type: "parse", requestId, buffer },
      }),
    );
  }

  return { parse, postMessage, receivedMessages };
}

async function createBinaryFileWithArrays() {
  const encodedFile = await write(
    {
      bytes: new Int8Array([-1, 2]),
      ints: new Int32Array([123]),
      longs: new BigInt64Array([456n]),
    },
    { compression: null },
  );

  const inputBuffer = new ArrayBuffer(encodedFile.byteLength);
  new Uint8Array(inputBuffer).set(encodedFile);
  return inputBuffer;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("parser worker responses", () => {
  it("returns the parsed arrays and transfers their buffers, leaving the input attached", async () => {
    const worker = await startParserWorker();
    const inputBuffer = await createBinaryFileWithArrays();
    const originalInputSize = inputBuffer.byteLength;

    await worker.parse(inputBuffer, 7);

    expect(worker.postMessage).toHaveBeenCalledOnce();
    expect(worker.receivedMessages).toHaveLength(1);
    const response = worker.receivedMessages[0]!;
    expect(response).toMatchObject({ type: "success", requestId: 7 });

    if (response.type !== "success") {
      throw new Error("Expected the worker to parse the valid binary file");
    }
    expect(response.root).toMatchObject({
      nodeType: "Compound",
      children: [
        { name: "bytes", nodeType: "ByteArray", value: new Int8Array([-1, 2]) },
        { name: "ints", nodeType: "IntArray", value: new Int32Array([123]) },
        { name: "longs", nodeType: "LongArray", value: new BigInt64Array([456n]) },
      ],
    });

    const buffersToTransfer = worker.postMessage.mock.calls[0]![1];
    expect(buffersToTransfer).toHaveLength(3);
    expect(inputBuffer.byteLength).toBe(originalInputSize);
  });

  it("reports a parsing error when the input is not a valid NBT file", async () => {
    const worker = await startParserWorker();

    await worker.parse(new ArrayBuffer(0), 8);

    expect(worker.receivedMessages).toEqual([
      { type: "failure", requestId: 8, message: expect.any(String) },
    ]);
  });

  it("reports a delivery error if sending the parsed root fails", async () => {
    const worker = await startParserWorker();
    const inputBuffer = await createBinaryFileWithArrays();
    worker.postMessage.mockImplementationOnce(() => {
      throw new Error("Cannot serialize");
    });

    await worker.parse(inputBuffer, 9);

    // The first send throws; the second send delivers the failure response.
    expect(worker.postMessage).toHaveBeenCalledTimes(2);
    expect(worker.receivedMessages).toEqual([
      { type: "failure", requestId: 9, message: "Cannot serialize" },
    ]);
  });
});
