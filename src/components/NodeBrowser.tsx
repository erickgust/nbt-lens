import { useCallback } from "react";
import type { DocumentState } from "../hooks/useNbtDocument";
import { useNodeSearch } from "../hooks/useNodeSearch";
import { useSearchNavigation } from "../hooks/useSearchNavigation";
import type { NbtTreeModel } from "../types/nbt";
import NodeList from "./NodeList";
import NodeListToolbar from "./NodeListToolbar";
import SearchField from "./SearchField";
import type { VisibleNbtRow } from "../types/browser";

type NodeBrowserProps = {
  documentId: string;
  model: NbtTreeModel;
  rows: readonly VisibleNbtRow[];
  visibleIndexById: ReadonlyMap<string, number>;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  onToggleNode: (nodeId: string) => void;
  onRevealNode: (nodeId: string, ancestorIds: readonly string[]) => void;
  documentState: DocumentState;
};

export default function NodeBrowser({
  documentId,
  model,
  rows,
  visibleIndexById,
  selectedNodeId,
  onSelectNode,
  onToggleNode,
  onRevealNode,
  documentState,
}: NodeBrowserProps) {
  const search = useNodeSearch(model.rows);
  const navigation = useSearchNavigation({
    matches: search.results,
    revealNode: onRevealNode,
  });
  const { setQuery } = search;
  const {
    resetNavigation,
    selectPreviousMatch: navigateToPreviousMatch,
    selectNextMatch: navigateToNextMatch,
  } = navigation;
  const handleSearchChange = useCallback(
    (value: string) => {
      setQuery(value);
      resetNavigation();
    },
    [resetNavigation, setQuery],
  );
  const selectPreviousMatch = useCallback(() => {
    if (!search.isPending) navigateToPreviousMatch();
  }, [navigateToPreviousMatch, search.isPending]);
  const selectNextMatch = useCallback(() => {
    if (!search.isPending) navigateToNextMatch();
  }, [navigateToNextMatch, search.isPending]);

  return (
    <main
      aria-labelledby="nodes-heading"
      className="min-h-0 basis-1/2 md:min-w-[300px] md:basis-[35%] shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-line bg-base"
    >
      <h2 id="nodes-heading" className="sr-only">
        NBT nodes
      </h2>

      <SearchField
        value={search.query}
        onChange={handleSearchChange}
        onSelectPreviousMatch={selectPreviousMatch}
        onSelectNextMatch={selectNextMatch}
      />

      <div className="min-h-0 flex flex-col flex-1">
        <NodeListToolbar
          totalNodeCount={model.rows.length}
          isSearching={search.normalizedQuery.length > 0}
          isSearchPending={search.isPending}
          matchCount={search.results.length}
          activeMatchIndex={navigation.activeMatchIndex}
          onSelectPreviousMatch={selectPreviousMatch}
          onSelectNextMatch={selectNextMatch}
          documentState={documentState}
        />

        <NodeList
          documentId={documentId}
          rows={rows}
          visibleIndexById={visibleIndexById}
          selectedNodeId={selectedNodeId}
          onSelectNode={onSelectNode}
          onToggleNode={onToggleNode}
          matchedIds={search.matchedIds}
          scrollRequest={navigation.scrollRequest}
          isBusy={documentState.status === "loading"}
        />
      </div>
    </main>
  );
}
