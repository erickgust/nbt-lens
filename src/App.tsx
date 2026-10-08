import { SearchIcon } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import FileHeader from "./components/FileHeader";
import NodeButton from "./components/NodeButton";
import NodeInspector from "./components/NodeInspector";
import { sampleNbt } from "./data/sampleNbt";
import { useNbtFile } from "./hooks/useNbtFile";
import type { FlattenedNbtNode, NbtNode } from "./types/nbt";
import { countNodes } from "./utils/countNodes";
import { getNodeDisplayValue, numberFormatter } from "./utils/format";
import { flattenNodes, getVisibleNodes } from "./utils/nbtTree";
import { searchNodes } from "./utils/searchNodes";

function App() {
  const [selectedNode, setSelectedNode] = useState<FlattenedNbtNode>({
    node: sampleNbt,
    depth: 0,
    path: `root.${sampleNbt.name}`,
    expanded: true,
  });
  const { nbtFileState, readFile } = useNbtFile(sampleNbt, onFileLoaded);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const [expandedIds, setExpandedIds] = useState(
    () => new Set<string>([sampleNbt.id]),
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

  const isSearching = searchQuery.trim().length > 0;
  const nodeCountMessage = isSearching
    ? filteredNodes.length > 0
      ? `${filteredNodes.length} ${filteredNodes.length === 1 ? "match" : "matches"} · ${formattedNodeCount} total nodes`
      : "No matching nodes"
    : `${formattedNodeCount} nodes`;
  return (
    <div className="text-sm text-zinc-600 flex flex-col flex-1">
      <FileHeader nbtFileState={nbtFileState} onOpenFile={readFile} />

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

        <NodeInspector selectedNode={selectedNode} />
      </div>
    </div>
  );
}

export default App;
