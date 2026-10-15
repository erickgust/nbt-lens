import type { NbtTreeModel } from "./nbt";

export type ParseWorkerRequest = {
  type: "parse";
  requestId: number;
  buffer: ArrayBuffer;
};

export type ParseWorkerSuccess = {
  type: "success";
  requestId: number;
  model: NbtTreeModel;
};

export type ParseWorkerFailure = {
  type: "failure";
  requestId: number;
  message: string;
};

export type ParseWorkerResponse = ParseWorkerSuccess | ParseWorkerFailure;
