// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { write } from "nbtify";
import { inflateNbt } from "../nbt/normalize";
import type { ParseWorkerResponse } from "./parseInWorker";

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
  await import("./parser.worker");

  const handleMessage = globalThis.onmessage as unknown as (
    event: MessageEvent<ArrayBuffer>,
  ) => Promise<void>;

  async function parse(buffer: ArrayBuffer) {
    await handleMessage(new MessageEvent("message", { data: buffer }));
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
  it("returns the flat document and transfers its buffers, leaving the input attached", async () => {
    const worker = await startParserWorker();
    const inputBuffer = await createBinaryFileWithArrays();
    const originalInputSize = inputBuffer.byteLength;

    await worker.parse(inputBuffer);

    expect(worker.postMessage).toHaveBeenCalledOnce();
    expect(worker.receivedMessages).toHaveLength(1);
    const response = worker.receivedMessages[0]!;
    if (response.type !== "success") {
      throw new Error("Expected the worker to parse the valid binary file");
    }
    expect(inflateNbt(response.nbt)).toMatchObject({
      nodeType: "Compound",
      children: [
        { name: "bytes", nodeType: "ByteArray", value: new Int8Array([-1, 2]) },
        { name: "ints", nodeType: "IntArray", value: new Int32Array([123]) },
        {
          name: "longs",
          nodeType: "LongArray",
          value: new BigInt64Array([456n]),
        },
      ],
    });

    const sentNbt = worker.postMessage.mock.calls[0]![0];
    if (sentNbt.type !== "success")
      throw new Error("Expected a success response");
    expect(sentNbt.nbt.arrayBytes.byteLength).toBe(0);
    expect(sentNbt.nbt.types.byteLength).toBe(0);
    expect(inputBuffer.byteLength).toBe(originalInputSize);
  });

  it("reports a parsing error when the input is not a valid NBT file", async () => {
    const worker = await startParserWorker();

    await worker.parse(new ArrayBuffer(0));

    expect(worker.receivedMessages).toEqual([
      { type: "failure", message: expect.any(String) },
    ]);
  });

  it("reports a delivery error if sending the parsed root fails", async () => {
    const worker = await startParserWorker();
    const inputBuffer = await createBinaryFileWithArrays();
    worker.postMessage.mockImplementationOnce(() => {
      throw new Error("Cannot serialize");
    });

    await worker.parse(inputBuffer);

    expect(worker.postMessage).toHaveBeenCalledTimes(2);
    expect(worker.receivedMessages).toEqual([
      { type: "failure", message: "Cannot serialize" },
    ]);
  });
});
