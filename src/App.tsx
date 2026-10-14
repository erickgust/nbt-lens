import { useRef, type ChangeEvent } from "react";
import EmptyState from "./components/EmptyState";
import FileHeader from "./components/FileHeader";
import NodeList from "./components/NodeList";
import NodeListToolbar from "./components/NodeListToolbar";
import NodeInspector from "./components/NodeInspector";
import SearchField from "./components/SearchField";
import { useNbtFile } from "./hooks/useNbtFile";
import { useNodeBrowser } from "./hooks/useNodeBrowser";

function App() {
  const { nbtFileState, readFile } = useNbtFile();
  const root = nbtFileState.root;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const browser = useNodeBrowser(root);

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    readFile(file);
    event.currentTarget.value = "";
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

      {root ? (
        <div className="min-h-0 flex-1 flex">
          <main
            aria-labelledby="nodes-heading"
            className="min-h-0 min-w-0 flex flex-col flex-4 border-r border-zinc-300 p-4"
          >
            <h2 id="nodes-heading" className="sr-only">
              NBT nodes
            </h2>

            <SearchField
              value={browser.searchQuery}
              onChange={browser.setSearchQuery}
              onSelectPreviousMatch={browser.selectPreviousMatch}
              onSelectNextMatch={browser.selectNextMatch}
            />

            <div className="min-h-0 flex flex-col flex-1">
              <NodeListToolbar
                totalNodeCount={browser.allNodes.length}
                isSearching={browser.normalizedQuery.length > 0}
                matchCount={browser.searchResults.length}
                activeMatchIndex={browser.activeMatchIndex}
                onSelectPreviousMatch={browser.selectPreviousMatch}
                onSelectNextMatch={browser.selectNextMatch}
                nbtFileState={nbtFileState}
              />

              <NodeList
                key={root.id}
                rows={browser.visibleNodes}
                selectedNode={browser.selectedNode}
                onSelectNode={browser.selectNode}
                matchedIds={browser.matchedIds}
                scrollRequest={browser.scrollRequest}
              />
            </div>
          </main>

          {browser.selectedNode && (
            <NodeInspector selectedNode={browser.selectedNode} />
          )}
        </div>
      ) : (
        <EmptyState nbtFileState={nbtFileState} onOpenFile={openFilePicker} />
      )}
    </div>
  );
}

export default App;
