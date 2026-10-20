import type { NbtNode } from "./nbt";

export type ParseWorkerRequest = {
  type: "parse";
  requestId: number;
  buffer: ArrayBuffer;
};

export type ParseWorkerSuccess = {
  type: "success";
  requestId: number;
  root: NbtNode;
};

export type ParseWorkerFailure = {
  type: "failure";
  requestId: number;
  message: string;
};

export type ParseWorkerResponse = ParseWorkerSuccess | ParseWorkerFailure;
