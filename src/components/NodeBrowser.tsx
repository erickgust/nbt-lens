import { useId } from "react";
import NodeListToolbar from "../search/NodeListToolbar";
import SearchField from "../search/SearchField";
import { useNodeSearch } from "../search/useNodeSearch";
import NodeList from "../tree/NodeList";
import type { NodeTree } from "../tree/useNodeTree";

type NodeBrowserProps = {
  parseDurationMs: number;
  tree: NodeTree;
  isLoading: boolean;
};

export default function NodeBrowser({
  parseDurationMs,
  tree,
  isLoading,
}: NodeBrowserProps) {
  const headingId = useId();
  const { rows } = tree.model;
  const search = useNodeSearch(rows, tree.revealNode);

  return (
    <main
      aria-labelledby={headingId}
      className="min-h-0 basis-1/2 md:min-w-[300px] md:basis-[35%] shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-line bg-base"
    >
      <h2 id={headingId} className="sr-only">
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
          search={search}
          totalNodeCount={rows.length}
          parseDurationMs={parseDurationMs}
        />

        <NodeList
          tree={tree}
          labelledBy={headingId}
          matchedIds={search.matchedIds}
          scrollRequest={search.scrollRequest}
          isBusy={isLoading}
        />
      </div>
    </main>
  );
}
