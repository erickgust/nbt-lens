import type { FlatNbt } from "../nbt/normalize";

export function getFlatNbtTransferables(flat: FlatNbt): ArrayBuffer[] {
  return [
    flat.types.buffer,
    flat.subtreeSizes.buffer,
    flat.textStarts.buffer,
    flat.nameEnds.buffer,
    flat.textEnds.buffer,
    flat.numbers,
    flat.arrayTypes.buffer,
    flat.arrayOffsets.buffer,
    flat.arrayLengths.buffer,
    flat.arrayBytes,
  ] as ArrayBuffer[];
}
