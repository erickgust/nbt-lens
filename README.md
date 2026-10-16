# NBT Lens

NBT Lens is a read-only Minecraft NBT browser built with React, TypeScript,
Vite, and `nbtify`. It opens `.nbt` and `.dat` files, searches their keys and
values, and presents the document as a virtualized tree.

Files never leave the browser. Decompression, parsing, normalization, and
indexing all happen locally in a Web Worker.

## Development

Install [Bun](https://bun.sh/) and run:

```sh
bun install
bun run dev
```

React Scan loads automatically in the development server for render profiling.
It is excluded from production builds.

Useful commands:

```sh
bun run lint
bun run test
bun run test:coverage
bun run benchmark
bun run build
bun run check
```

## Architecture

- `useNbtDocument` owns the atomic file-loading lifecycle and preserves the
  current document when a replacement fails.
- The parser worker converts `nbtify` output into a normalized, indexed tree.
- The workspace owns per-document selection, expansion, and search state.
- TanStack Virtual renders only the currently visible portion of the tree.

The application is currently an inspector only; editing and saving NBT files
are outside its scope.
