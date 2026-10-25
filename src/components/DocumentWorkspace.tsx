import type {
  DocumentState,
  LoadedDocument,
} from "../hooks/useNbtDocument";
import { useNodeTree } from "../hooks/useNodeTree";
import NodeBrowser from "./NodeBrowser";
import NodeInspector from "./NodeInspector";

type DocumentWorkspaceProps = {
  document: LoadedDocument;
  documentState: DocumentState;
};

export default function DocumentWorkspace({
  document,
  documentState,
}: DocumentWorkspaceProps) {
  const tree = useNodeTree(document.tree);

  return (
    <div className="min-h-0 flex-1 flex flex-col md:flex-row">
      <NodeBrowser
        documentId={document.id}
        model={document.tree}
        rows={tree.visibleNodes}
        visibleIndexById={tree.visibleIndexById}
        selectedNodeId={tree.selectedNodeId}
        onSelectNode={tree.selectNode}
        onToggleNode={tree.toggleNode}
        onRevealNode={tree.revealNode}
        documentState={documentState}
      />

      {tree.selectedNode && <NodeInspector selectedNode={tree.selectedNode} />}
    </div>
  );
}
