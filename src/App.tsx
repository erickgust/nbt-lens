import { SearchIcon } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import EmptyState from "./components/EmptyState";
import FileHeader from "./components/FileHeader";
import NodeButton from "./components/NodeButton";
import NodeInspector from "./components/NodeInspector";
import { useNbtFile } from "./hooks/useNbtFile";
import type { FlattenedNbtNode, NbtNode } from "./types/nbt";
import { countNodes } from "./utils/countNodes";
import { getNodeDisplayValue, numberFormatter } from "./utils/format";
import { flattenNodes, getVisibleNodes } from "./utils/nbtTree";
import { searchNodes } from "./utils/searchNodes";

function App() {
  const [selectedNode, setSelectedNode] = useState<FlattenedNbtNode | null>(null);
  const { nbtFileState, readFile } = useNbtFile(onFileLoaded);
  const root = nbtFileState.root;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isApplePlatform =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);

  useEffect(() => {
    function onSearchShortcut(event: KeyboardEvent) {
      const modifierPressed = isApplePlatform ? event.metaKey : event.ctrlKey;
      if (
        !modifierPressed ||
        event.key.toLowerCase() !== "k" ||
        event.altKey ||
        event.shiftKey ||
        event.isComposing ||
        !searchInputRef.current
      ) {
        return;
      }

      event.preventDefault();
      searchInputRef.current.focus();
      searchInputRef.current.select();
    }

    window.addEventListener("keydown", onSearchShortcut);
    return () => window.removeEventListener("keydown", onSearchShortcut);
  }, [isApplePlatform]);

  const [expandedIds, setExpandedIds] = useState(
    () => new Set<string>(),
  );

  const formattedNodeCount = useMemo(
    () => numberFormatter.format(root ? countNodes(root) : 0),
    [root],
  );

  const visibleNodes = useMemo(
    () => (root ? getVisibleNodes(root, expandedIds) : []),
    [root, expandedIds],
  );

  const allNodes = useMemo(
    () => (root ? flattenNodes(root) : []),
    [root],
  );

  const filteredNodes = useMemo(() => {
    const query = deferredSearchQuery.trim().toLowerCase();

    if (!query) return visibleNodes;

    return searchNodes(allNodes, query);
  }, [allNodes, deferredSearchQuery, visibleNodes]);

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

  function onFileLoaded(root: NbtNode) {
    const nextExpandedIds = new Set([root.id]);
    const [rootRow] = getVisibleNodes(root, nextExpandedIds);
    setSelectedNode(rootRow);
    setExpandedIds(nextExpandedIds);
  }

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  const isSearching = searchQuery.trim().length > 0;
  const nodeCountMessage = isSearching
    ? filteredNodes.length > 0
      ? `${filteredNodes.length} ${filteredNodes.length === 1 ? "match" : "matches"} · ${formattedNodeCount} total nodes`
      : "No matching nodes"
    : `${formattedNodeCount} nodes`;
  return (
    <div className="text-sm text-zinc-600 flex flex-col flex-1">
      <FileHeader nbtFileState={nbtFileState} onOpenFile={openFilePicker} />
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

      {root ? (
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
                ref={searchInputRef}
                aria-keyshortcuts={isApplePlatform ? "Meta+K" : "Control+K"}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.currentTarget.value)}
                type="text"
                id="search"
                placeholder="Search keys, values, or paths…"
                className="w-full rounded-lg border border-zinc-300 pl-9 pr-20 py-2 text-sm focus:outline-none focus:ring bg-zinc-50 focus:ring-zinc-400"
              />

              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                {isApplePlatform ? "⌘ K" : "Ctrl K"}
              </kbd>
            </div>

            <div>
              <div className="flex justify-between items-center text-[13px] border-b border-zinc-300 pb-2">
                <span>{nodeCountMessage}</span>
                <span>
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
                      isSelected={row.node.id === selectedNode?.node.id}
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

          {selectedNode && <NodeInspector selectedNode={selectedNode} />}
        </div>
      ) : (
        <EmptyState nbtFileState={nbtFileState} onOpenFile={openFilePicker} />
      )}
    </div>
  );
}

export default App;
