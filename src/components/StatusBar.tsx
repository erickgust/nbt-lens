import { formatCount, numberFormatter } from "../nbt/format";
import { formatNodePath, type IndexedNbtRow } from "../tree/tree";

type StatusBarProps = {
  selectedNode: IndexedNbtRow | null;
  nodeCount: number;
  parseDurationMs: number;
};

export default function StatusBar({
  selectedNode,
  nodeCount,
  parseDurationMs,
}: StatusBarProps) {
  const path = selectedNode ? formatNodePath(selectedNode.pathSegments) : "";

  return (
    <footer className="flex h-6 shrink-0 items-center gap-4 border-t border-line px-4 text-label text-fg-3">
      <p className="min-w-0 truncate" title={path}>
        <span className="uppercase">Sel</span> {path}
      </p>
      <p className="ml-auto hidden shrink-0 uppercase sm:block">
        {formatCount(nodeCount, "node", "nodes")}
        {" · "}
        {numberFormatter.format(parseDurationMs)} ms
        {" · "}
        Read-only
      </p>
    </footer>
  );
}
