import type { NbtFileState } from "../hooks/useNbtFile";
import { useNodeSearch } from "../hooks/useNodeSearch";
import type { FlattenedNbtNode } from "../types/nbt";
import NodeList from "./NodeList";
import NodeListToolbar from "./NodeListToolbar";
import SearchField from "./SearchField";

type NodeBrowserProps = {
  rows: FlattenedNbtNode[];
  allRows: FlattenedNbtNode[];
  selectedNode: FlattenedNbtNode | null;
  onSelectNode: (row: FlattenedNbtNode) => void;
  onRevealNode: (nodeId: string, ancestorIds: string[]) => void;
  nbtFileState: NbtFileState;
};

export default function NodeBrowser({
  rows,
  allRows,
  selectedNode,
  onSelectNode,
  onRevealNode,
  nbtFileState,
}: NodeBrowserProps) {
  const search = useNodeSearch({ rows: allRows, revealNode: onRevealNode });

  return (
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
          totalNodeCount={allRows.length}
          isSearching={search.normalizedQuery.length > 0}
          matchCount={search.results.length}
          activeMatchIndex={search.activeMatchIndex}
          onSelectPreviousMatch={search.selectPreviousMatch}
          onSelectNextMatch={search.selectNextMatch}
          nbtFileState={nbtFileState}
        />

        <NodeList
          rows={rows}
          selectedNode={selectedNode}
          onSelectNode={onSelectNode}
          matchedIds={search.matchedIds}
          scrollRequest={search.scrollRequest}
        />
      </div>
    </main>
  );
}
