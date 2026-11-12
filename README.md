# NBT Lens

NBT Lens is a read-only Minecraft NBT browser built with React, TypeScript,
Vite, and `nbtify`. It opens `.nbt` and `.dat` files, searches their keys and
values, and presents the document as a virtualized tree.

Files never leave the browser. Decompression, parsing, and normalization
happen locally in a Web Worker.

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

Code is grouped by domain under `src/`:

- `nbt/` defines the normalized node types and converts `nbtify` output into them.
- `document/` owns the file-loading lifecycle. Each load parses in its own Web
  Worker, and a newer load or unmount aborts the previous one. A failed
  replacement keeps the current document.
- `tree/` indexes the parsed root into rows and owns selection, expansion, and
  the virtualized tree view.
- `search/` indexes rows for search and owns the query, results, and match
  navigation.
- `components/` composes these into the workspace, header, inspector, and
  empty state.

The application is currently an inspector only; editing and saving NBT files
are outside its scope.
