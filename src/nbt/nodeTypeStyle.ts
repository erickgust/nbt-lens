import type { NbtNode } from "./node";

export const nodeTypeShortLabel: Record<NbtNode["nodeType"], string> = {
  Byte: "B",
  Short: "S",
  Int: "I",
  Long: "L",
  Float: "F",
  Double: "D",
  String: "STR",
  List: "[ ]",
  Compound: "{ }",
  ByteArray: "B[]",
  IntArray: "I[]",
  LongArray: "L[]",
};

export const nodeTypeTagId: Record<NbtNode["nodeType"], number> = {
  Byte: 1,
  Short: 2,
  Int: 3,
  Long: 4,
  Float: 5,
  Double: 6,
  ByteArray: 7,
  String: 8,
  List: 9,
  Compound: 10,
  IntArray: 11,
  LongArray: 12,
};
