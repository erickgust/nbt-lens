import type { LoadedDocument } from "../document/useNbtDocument";
import { useNodeTree } from "../tree/useNodeTree";
import NodeBrowser from "./NodeBrowser";
import NodeInspector from "./NodeInspector";

type DocumentWorkspaceProps = {
  document: LoadedDocument;
  isLoading: boolean;
};

export default function DocumentWorkspace({
  document,
  isLoading,
}: DocumentWorkspaceProps) {
  const tree = useNodeTree(document.tree);

  return (
    <div className="min-h-0 flex-1 flex flex-col md:flex-row">
      <NodeBrowser
        parseDurationMs={document.parseDurationMs}
        tree={tree}
        isLoading={isLoading}
      />
      {tree.selectedNode && <NodeInspector selectedNode={tree.selectedNode} />}
    </div>
  );
}
