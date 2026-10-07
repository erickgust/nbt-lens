import { FileUp, SearchIcon } from "lucide-react";
import NodeButton from "./components/NodeButton";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { parseNbtFile } from "./adapter";
import type { FlattenedNbtNode, NbtNode } from "./types/nbt";
import { isContainer } from "./utils/isContainer";
import { countNodes } from "./utils/countNodes";

const nbtNode: NbtNode = {
  id: crypto.randomUUID(),
  name: "Data",
  nodeType: "Compound",
  sizeBytes: 2.1 * 1024 * 1024, // 2.1 MB
  children: [
    {
      id: crypto.randomUUID(),
      name: "Player",
      nodeType: "Compound",
      sizeBytes: 768 * 1024, // 768 KB
      children: [
        {
          id: crypto.randomUUID(),
          name: "Pos",
          nodeType: "List",
          sizeBytes: 24,
          children: [],
        },
        {
          id: crypto.randomUUID(),
          name: "Inventory",
          nodeType: "List",
          sizeBytes: 512 * 1024, // 512 KB
          children: [],
        },
        {
          id: crypto.randomUUID(),
          name: "Health",
          nodeType: "Float",
          value: 20.0,
          sizeBytes: 4,
        },
      ],
    },
    {
      id: crypto.randomUUID(),
      name: "WorldGenSettings",
      nodeType: "Compound",
      sizeBytes: 1.2 * 1024 * 1024, // 1.2 MB
      children: [],
    },
    {
      id: crypto.randomUUID(),
      name: "LevelName",
      nodeType: "String",
      value: "New World",
      sizeBytes: 11,
    },
    {
      id: crypto.randomUUID(),
      name: "GameType",
      nodeType: "Int",
      value: 1,
      sizeBytes: 4,
    },
  ],
};

function flattenNodes(
  node: NbtNode,
  depth = 0,
  parentPath = "root",
): FlattenedNbtNode[] {
  const path = `${parentPath}.${node.name}`;
  const row: FlattenedNbtNode = { depth, path, node };

  if (!isContainer(node)) {
    return [row];
  }

  return [
    row,
    ...node.children.flatMap((child) => flattenNodes(child, depth + 1, path)),
  ];
}

function matchesSearch(row: FlattenedNbtNode, query: string): boolean {
  const path = row.path.toLowerCase();
  const name = row.node.name.toLowerCase();

  if (path.includes(query) || name.includes(query)) return true;

  const arrayTypes = ["ByteArray", "IntArray", "LongArray"];

  if (arrayTypes.includes(row.node.nodeType)) return false;
  if (isContainer(row.node)) return false;

  const value = String(row.node.value).toLowerCase();

  return value.includes(query);
}

function getVisibleNodes(
  node: NbtNode,
  expandedIds: Set<string>,
  depth = 0,
  parentPath = "root",
): FlattenedNbtNode[] {
  const path = `${parentPath}.${node.name}`;
  const hasChildren = isContainer(node) && node.children.length > 0;
  const expanded = hasChildren && expandedIds.has(node.id);

  const current: FlattenedNbtNode = {
    node,
    depth,
    path,
    expanded: hasChildren ? expanded : undefined,
  };

  if (!expanded || !isContainer(node)) {
    return [current];
  }

  return [
    current,
    ...node.children.flatMap((child) =>
      getVisibleNodes(child, expandedIds, depth + 1, path),
    ),
  ];
}

function getNodeDisplayValue(node: NbtNode): string {
  if (isContainer(node)) {
    return `${node.children.length} children`;
  }

  if (ArrayBuffer.isView(node.value)) {
    return `${node.value.length} values`;
  }

  return String(node.value);
}

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});

function formatSize(sizeBytes: number | null) {
  if (sizeBytes === null) {
    return "-";
  }

  const KB = 1024;
  const MB = KB * 1024;

  return sizeBytes < KB
    ? `${numberFormatter.format(sizeBytes)} B`
    : sizeBytes < MB
      ? `${numberFormatter.format(sizeBytes / KB)} KB`
      : `${numberFormatter.format(sizeBytes / MB)} MB`;
}

type NbtFileState =
  | { status: "idle"; root: NbtNode }
  | { status: "reading"; file: File; root: NbtNode }
  | {
      status: "success";
      file: File;
      buffer: ArrayBuffer;
      root: NbtNode;
      parseDurationMs: number;
    }
  | { status: "error"; file: File; message: string; root: NbtNode };

function App() {
  const [selectedNode, setSelectedNode] = useState<FlattenedNbtNode>({
    node: nbtNode,
    depth: 0,
    path: `root.${nbtNode.name}`,
    expanded: true,
  });
  const [nbtFileState, setNbtFileState] = useState<NbtFileState>({
    status: "idle",
    root: nbtNode,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const [expandedIds, setExpandedIds] = useState(
    () => new Set<string>([nbtNode.id]),
  );

  const formattedNodeCount = useMemo(
    () => numberFormatter.format(countNodes(nbtFileState.root)),
    [nbtFileState.root],
  );

  const visibleNodes = useMemo(
    () => getVisibleNodes(nbtFileState.root, expandedIds),
    [nbtFileState.root, expandedIds],
  );

  const allNodes = useMemo(
    () => flattenNodes(nbtFileState.root),
    [nbtFileState.root],
  );

  const filteredNodes = useMemo(() => {
    const query = deferredSearchQuery.trim().toLowerCase();

    if (!query) return visibleNodes;

    const matchingRows = allNodes.filter((row) => matchesSearch(row, query));
    const shownAncestors: FlattenedNbtNode[] = [];

    return matchingRows.map((row) => {
      while (
        shownAncestors.length > 0 &&
        (shownAncestors[shownAncestors.length - 1].depth >= row.depth ||
          !row.path.startsWith(
            `${shownAncestors[shownAncestors.length - 1].path}.`,
          ))
      ) {
        shownAncestors.pop();
      }

      const displayRow = { ...row, depth: shownAncestors.length };
      shownAncestors.push(row);
      return displayRow;
    });
  }, [allNodes, deferredSearchQuery, visibleNodes]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileReadIdRef = useRef(0);

  function onToggleNode(nodeId: string) {
    setExpandedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  }

  async function readFile(file: File) {
    const readId = ++fileReadIdRef.current;

    try {
      setNbtFileState((current) => ({
        status: "reading",
        file,
        root: current.root,
      }));
      const buffer = await file.arrayBuffer();

      if (readId !== fileReadIdRef.current) return;

      if (buffer.byteLength !== file.size) {
        throw new Error(
          `File read incomplete: expected ${file.size} bytes, got ${buffer.byteLength} bytes`,
        );
      }

      const t0 = performance.now();
      const root = await parseNbtFile(buffer);
      const t1 = performance.now();

      if (readId !== fileReadIdRef.current) return;
      const nextExpandedIds = new Set([root.id]);
      const [rootRow] = getVisibleNodes(root, nextExpandedIds);

      setNbtFileState({
        status: "success",
        file,
        buffer,
        root,
        parseDurationMs: t1 - t0,
      });

      setSelectedNode(rootRow);

      setExpandedIds(nextExpandedIds);
    } catch {
      if (readId !== fileReadIdRef.current) return;

      setNbtFileState((current) => ({
        status: "error",
        file,
        message: "Failed to read or parse the file.",
        root: current.root,
      }));
    }
  }

  const isSearching = searchQuery.trim().length > 0;
  const nodeCountMessage = isSearching
    ? filteredNodes.length > 0
      ? `${filteredNodes.length} ${filteredNodes.length === 1 ? "match" : "matches"} · ${formattedNodeCount} total nodes`
      : "No matching nodes"
    : `${formattedNodeCount} nodes`;
  return (
    <div className="text-sm text-zinc-600 flex flex-col flex-1">
      <header className="flex justify-between items-center p-4 border-b border-zinc-300">
        <div className="flex items-center gap-4">
          <h1 className="font-medium text-zinc-900">NBT Lens</h1>
          <span>
            {nbtFileState.status === "idle" && "No file selected"}
            {nbtFileState.status === "reading" && "Reading…"}
            {nbtFileState.status === "success" && (
              <>
                {nbtFileState.file.name} ·{" "}
                {formatSize(nbtFileState.buffer.byteLength)}
              </>
            )}
            {nbtFileState.status === "error" && (
              <span className="text-red-400">
                Error reading file: {nbtFileState.message}
              </span>
            )}
          </span>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="text-zinc-900 bg-zinc-50 rounded-lg py-2 px-4 border border-zinc-300 hover:bg-zinc-100"
        >
          <FileUp className="size-4 inline-block mr-2" aria-hidden="true" />
          Open file
        </button>

        <input
          ref={fileInputRef}
          type="file"
          id="open-file"
          className="hidden"
          accept=".nbt,.dat"
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];

            if (!file) return;

            readFile(file);

            e.currentTarget.value = "";
          }}
        />
      </header>

      <div className="flex-1 flex">
        <main
          aria-labelledby="nodes-heading"
          className="min-w-0 flex-4 border-r border-zinc-300 p-4"
        >
          <h2 id="nodes-heading" className="sr-only">
            NBT nodes
          </h2>

          <div className="relative mb-4">
            <SearchIcon
              className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="search" className="sr-only">
              Search nodes
            </label>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.currentTarget.value)}
              type="text"
              id="search"
              placeholder="Search keys, values, or paths…"
              className="w-full rounded-lg border border-zinc-300 pl-9 pr-20 py-2 text-sm focus:outline-none focus:ring bg-zinc-50 focus:ring-zinc-400"
            />

            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
              ⌘ K
            </span>
          </div>

          <div>
            <div className="flex justify-between items-center text-[13px] border-b border-zinc-300 pb-2">
              <span>{nodeCountMessage}</span>
              <span>
                {nbtFileState.status === "idle" && "Using mock data"}
                {nbtFileState.status === "reading" && "Loading and parsing…"}
                {nbtFileState.status === "success" &&
                  `Parsed locally in ${numberFormatter.format(
                    nbtFileState.parseDurationMs,
                  )} ms`}
                {nbtFileState.status === "error" && nbtFileState.message}
              </span>
            </div>

            <ul aria-labelledby="nodes-heading">
              {filteredNodes.map((row) => (
                <li key={row.node.id}>
                  <NodeButton
                    name={row.node.name}
                    nodeType={row.node.nodeType}
                    value={getNodeDisplayValue(row.node)}
                    depth={row.depth}
                    isSelected={row.node.id === selectedNode.node.id}
                    expanded={row.expanded}
                    onClick={() => {
                      setSelectedNode(row);

                      if (row.expanded !== undefined) {
                        onToggleNode(row.node.id);
                      }
                    }}
                  />
                </li>
              ))}
            </ul>
          </div>
        </main>

        {selectedNode && (
          <aside
            aria-labelledby="details-heading"
            className="min-w-0 flex-3 p-5 bg-zinc-300/50"
          >
            <h2
              id="details-heading"
              className="font-medium mb-1 text-base text-zinc-900 wrap-anywhere"
            >
              {selectedNode.node.name}
            </h2>
            <p className="text-zinc-600 text-xs font-mono wrap-anywhere">
              {selectedNode.path}
            </p>

            <dl className="mt-6 grid grid-cols-[80px_minmax(0,1fr)] gap-3 text-[13px]">
              <dt>Type</dt>
              <dd className="font-mono text-zinc-900">
                {selectedNode.node.nodeType}
              </dd>
              <dt>Value</dt>
              <dd className="font-mono text-zinc-900 whitespace-pre-wrap wrap-anywhere">
                {getNodeDisplayValue(selectedNode.node)}
              </dd>
              <dt>Size</dt>
              <dd className="font-mono text-zinc-900">
                {formatSize(selectedNode.node.sizeBytes)}
              </dd>
            </dl>

            {/* <div className="mt-6 border-t border-zinc-400/30 pt-4">
              <h3 className="text-[13px] font-medium text-zinc-900">
                Relative size
              </h3>
              <div className="mt-2 text-xs">
                <div className="grid grid-cols-[70px_1fr_40px] gap-2 items-center leading-loose my-2">
                  <span>Inventory</span>
                  <div className="w-full bg-zinc-200 rounded-full h-1.5">
                    <span
                      className="block h-full bg-zinc-400 rounded-full w-(--meter)"
                      style={{ "--meter": "72%" } as React.CSSProperties}
                    />
                  </div>
                  <output className="font-mono text-zinc-900 text-right">
                    72%
                  </output>
                </div>
                <div className="grid grid-cols-[70px_1fr_40px] gap-2 items-center leading-loose my-2">
                  <span>Attributes</span>
                  <div className="w-full bg-zinc-200 rounded-full h-1.5">
                    <span
                      className="block h-full bg-zinc-400 rounded-full w-(--meter)"
                      style={{ "--meter": "18%" } as React.CSSProperties}
                    />
                  </div>
                  <output className="font-mono text-zinc-900 text-right">
                    18%
                  </output>
                </div>
                <div className="grid grid-cols-[70px_1fr_40px] gap-2 items-center leading-loose my-2">
                  <span>Other</span>
                  <div className="w-full bg-zinc-200 rounded-full h-1.5">
                    <span
                      className="block h-full bg-zinc-400 rounded-full w-(--meter)"
                      style={{ "--meter": "10%" } as React.CSSProperties}
                    />
                  </div>
                  <output className="font-mono text-zinc-900 text-right">
                    10%
                  </output>
                </div>
              </div>
            </div> */}
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
