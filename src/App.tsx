import { useRef, type ChangeEvent } from "react";
import EmptyState from "./components/EmptyState";
import FileHeader from "./components/FileHeader";
import NodeBrowser from "./components/NodeBrowser";
import NodeInspector from "./components/NodeInspector";
import { useNbtFile } from "./hooks/useNbtFile";
import { useNodeTree } from "./hooks/useNodeTree";

function App() {
  const { nbtFileState, readFile } = useNbtFile();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tree = useNodeTree();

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
          <NodeBrowser
            key={tree.root.id}
            rows={tree.visibleNodes}
            allRows={tree.allNodes}
            selectedNode={tree.selectedNode}
            onSelectNode={tree.selectNode}
            onRevealNode={tree.revealNode}
            nbtFileState={nbtFileState}
          />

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
