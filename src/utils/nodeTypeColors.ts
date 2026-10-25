import type { NbtNode } from "../types/nbt";

export const nodeTypeColorClass: Record<NbtNode["nodeType"], string> = {
  Byte: "bg-type-byte",
  Short: "bg-type-short",
  Int: "bg-type-int",
  Long: "bg-type-long",
  Float: "bg-type-float",
  Double: "bg-type-double",
  String: "bg-type-string",
  List: "bg-type-list",
  Compound: "bg-type-compound",
  ByteArray: "bg-type-byte-array",
  IntArray: "bg-type-int-array",
  LongArray: "bg-type-long-array",
};

// SNBT-style abbreviations, so the type never relies on color alone.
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
