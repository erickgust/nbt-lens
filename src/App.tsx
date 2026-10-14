import { useRef, type ChangeEvent } from "react";
import EmptyState from "./components/EmptyState";
import FileHeader from "./components/FileHeader";
import NodeList from "./components/NodeList";
import NodeListToolbar from "./components/NodeListToolbar";
import NodeInspector from "./components/NodeInspector";
import SearchField from "./components/SearchField";
import { useNbtFile } from "./hooks/useNbtFile";
import { useNodeSearch } from "./hooks/useNodeSearch";
import { useNodeTree } from "./hooks/useNodeTree";

function App() {
  const { nbtFileState, readFile } = useNbtFile();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tree = useNodeTree();
  const search = useNodeSearch({
    rows: tree.allNodes,
    revealNode: tree.revealNode,
  });

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    event.currentTarget.value = "";
    const root = await readFile(file);
    if (!root) return;

    tree.loadRoot(root);
    search.reset();
  }

  return (
    <div className="min-h-0 text-sm text-zinc-600 flex flex-col flex-1">
      <FileHeader nbtFileState={nbtFileState} onOpenFile={openFilePicker} />
      <input
        ref={fileInputRef}
        type="file"
        id="open-file"
        className="hidden"
        accept=".nbt,.dat"
        onChange={handleFileChange}
      />

      {tree.root ? (
        <div className="min-h-0 flex-1 flex">
          <main
            aria-labelledby="nodes-heading"
            className="min-h-0 min-w-0 flex flex-col flex-4 border-r border-zinc-300 p-4"
          >
            <h2 id="nodes-heading" className="sr-only">
              NBT nodes
            </h2>

            <SearchField
              value={search.query}
              onChange={search.setQuery}
              onSelectPreviousMatch={search.selectPreviousMatch}
              onSelectNextMatch={search.selectNextMatch}
            />

            <div className="min-h-0 flex flex-col flex-1">
              <NodeListToolbar
                totalNodeCount={tree.allNodes.length}
                isSearching={search.normalizedQuery.length > 0}
                matchCount={search.results.length}
                activeMatchIndex={search.activeMatchIndex}
                onSelectPreviousMatch={search.selectPreviousMatch}
                onSelectNextMatch={search.selectNextMatch}
                nbtFileState={nbtFileState}
              />

              <NodeList
                key={tree.root.id}
                rows={tree.visibleNodes}
                selectedNode={tree.selectedNode}
                onSelectNode={tree.selectNode}
                matchedIds={search.matchedIds}
                scrollRequest={search.scrollRequest}
              />
            </div>
          </main>

          {tree.selectedNode && (
            <NodeInspector selectedNode={tree.selectedNode} />
          )}
        </div>
      ) : (
        <EmptyState nbtFileState={nbtFileState} onOpenFile={openFilePicker} />
      )}
    </div>
  );
}

export default App;
