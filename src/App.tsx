import { ArrowDown, ArrowUp, SearchIcon } from "lucide-react";
import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import EmptyState from "./components/EmptyState";
import FileHeader from "./components/FileHeader";
import NodeList from "./components/NodeList";
import NodeInspector from "./components/NodeInspector";
import { useNbtFile } from "./hooks/useNbtFile";
import type { FlattenedNbtNode, NbtNode } from "./types/nbt";
import { numberFormatter } from "./utils/format";
import { flattenNodes, getVisibleNodes } from "./utils/nbtTree";
import { getAncestorIds, searchNodes, type SearchMatch } from "./utils/searchNodes";

function App() {
  const [selectedNode, setSelectedNode] = useState<FlattenedNbtNode | null>(
    null,
  );
  const { nbtFileState, readFile } = useNbtFile(onFileLoaded);
  const root = nbtFileState.root;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const isApplePlatform =
    typeof navigator !== "undefined" &&
    /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const query = searchQuery.trim() ? deferredSearchQuery.trim().toLowerCase() : "";
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);
  const [scrollTarget, setScrollTarget] = useState<{ id: string } | null>(null);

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

  const [expandedIds, setExpandedIds] = useState(() => new Set<string>());

  const visibleNodes = useMemo(
    () => (root ? getVisibleNodes(root, expandedIds) : []),
    [root, expandedIds],
  );

  const allNodes = useMemo(() => (root ? flattenNodes(root) : []), [root]);

  const searchResults = useMemo(
    () => searchNodes(allNodes, query),
    [allNodes, query],
  );

  const matchedIds = useMemo(
    () => new Set(searchResults.map(({ row }) => row.node.id)),
    [searchResults],
  );

  function jumpToMatch(match: SearchMatch) {
    const ancestorIds = getAncestorIds(allNodes, match.index);
    setExpandedIds((prev) => {
      if (ancestorIds.every((id) => prev.has(id))) return prev;
      return new Set([...prev, ...ancestorIds]);
    });
    setSelectedNode(match.row);
    setScrollTarget({ id: match.row.node.id });
  }

  const [previousSearchResults, setPreviousSearchResults] = useState(searchResults);
  // Reveal the first result before rendering the list for a new search.
  if (previousSearchResults !== searchResults) {
    setPreviousSearchResults(searchResults);
    setActiveMatchIndex(0);
    if (searchResults.length > 0) jumpToMatch(searchResults[0]);
    else setScrollTarget(null);
  }

  function navigateMatch(direction: number) {
    if (searchResults.length === 0) return;
    const index = (activeMatchIndex + direction + searchResults.length) % searchResults.length;
    setActiveMatchIndex(index);
    jumpToMatch(searchResults[index]);
  }

  const onSelectNode = useCallback((row: FlattenedNbtNode) => {
    setSelectedNode(row);
    if (row.expanded === undefined) return;

    setExpandedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(row.node.id)) {
        newSet.delete(row.node.id);
      } else {
        newSet.add(row.node.id);
      }
      return newSet;
    });
  }, []);

  function onFileLoaded(root: NbtNode) {
    const nextExpandedIds = new Set([root.id]);
    const [rootRow] = getVisibleNodes(root, nextExpandedIds);
    setSelectedNode(rootRow);
    setExpandedIds(nextExpandedIds);
    setSearchQuery("");
    setActiveMatchIndex(0);
    setScrollTarget(null);
  }

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  const totalNodeCount = numberFormatter.format(allNodes.length);
  const matchCount = searchResults.length;
  const matchNumber = numberFormatter.format(Math.min(activeMatchIndex + 1, matchCount));
  const formattedMatchCount = numberFormatter.format(matchCount);

  const isSearching = query.length > 0;
  const nodeCountMessage = isSearching
    ? matchCount > 0
      ? `${matchNumber} of ${formattedMatchCount} ${matchCount === 1 ? "match" : "matches"} · ${totalNodeCount} total nodes`
      : "No matching nodes"
    : `${totalNodeCount} nodes`;
  return (
    <div className="min-h-0 text-sm text-zinc-600 flex flex-col flex-1">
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
        <div className="min-h-0 flex-1 flex">
          <main
            aria-labelledby="nodes-heading"
            className="min-h-0 min-w-0 flex flex-col flex-4 border-r border-zinc-300 p-4"
          >
            <h2 id="nodes-heading" className="sr-only">
              NBT nodes
            </h2>

            <div className="relative mb-4 shrink-0">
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
                onChange={(e) => {
                  setSearchQuery(e.currentTarget.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    navigateMatch(e.shiftKey ? -1 : 1);
                  }
                }}
                type="text"
                id="search"
                placeholder="Search keys, values, or paths…"
                className="w-full rounded-lg border border-zinc-300 pl-9 pr-20 py-2 text-sm focus:outline-none focus:ring bg-zinc-50 focus:ring-zinc-400"
              />

              <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
                {isApplePlatform ? "⌘ K" : "Ctrl K"}
              </kbd>
            </div>

            <div className="min-h-0 flex flex-col flex-1">
              <div className="shrink-0 flex justify-between items-center text-[13px] border-b border-zinc-300 pb-2">
                <div className="flex items-center gap-2">
                  <span>{nodeCountMessage}</span>
                  {isSearching && (
                    <div className="flex gap-1">
                      <button
                        type="button"
                        aria-label="Previous match"
                        title="Previous match (Shift+Enter)"
                        disabled={matchCount === 0}
                        onClick={() => navigateMatch(-1)}
                        className="rounded p-1 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="size-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next match"
                        title="Next match (Enter)"
                        disabled={matchCount === 0}
                        onClick={() => navigateMatch(1)}
                        className="rounded p-1 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
                <span>
                  {nbtFileState.status === "reading" && "Loading and parsing…"}
                  {nbtFileState.status === "success" &&
                    `Parsed locally in ${numberFormatter.format(
                      nbtFileState.parseDurationMs,
                    )} ms`}
                  {nbtFileState.status === "error" && nbtFileState.message}
                </span>
              </div>

              <NodeList
                key={root.id}
                rows={visibleNodes}
                selectedNode={selectedNode}
                onSelectNode={onSelectNode}
                matchedIds={matchedIds}
                scrollTarget={scrollTarget}
              />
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
