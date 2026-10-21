import type { VisibleNbtRow } from "../types/browser";
import type { IndexedNbtRow, NbtNode, NbtTreeModel } from "../types/nbt";
import { isContainer } from "./isContainer";

function getNormalizedValue(node: NbtNode): string | null {
  if (isContainer(node) || ArrayBuffer.isView(node.value)) return null;
  return String(node.value).toLowerCase();
}

export function formatNodePath(pathSegments: readonly string[]): string {
  return pathSegments.join(".");
}

export function createNbtTreeModel(root: NbtNode): NbtTreeModel {
  const rows: IndexedNbtRow[] = [];
  const rowById = new Map<string, IndexedNbtRow>();

  function visit(
    node: NbtNode,
    depth: number,
    ancestorIds: readonly string[],
    parentPath: readonly string[],
    positionInSet: number,
    setSize: number,
  ): void {
    const pathSegments = parentPath.concat(node.name);
    const row: IndexedNbtRow = {
      node,
      depth,
      ancestorIds,
      pathSegments,
      positionInSet,
      setSize,
      normalizedName: node.name.toLowerCase(),
      normalizedPath: formatNodePath(pathSegments).toLowerCase(),
      normalizedValue: getNormalizedValue(node),
    };

    rowById.set(node.id, row);
    rows.push(row);

    if (!isContainer(node)) return;

    const childAncestorIds = ancestorIds.concat(node.id);
    node.children.forEach((child, index) => {
      visit(
        child,
        depth + 1,
        childAncestorIds,
        pathSegments,
        index + 1,
        node.children.length,
      );
    });
  }

  visit(root, 0, [], [], 1, 1);
  return { root, rows, rowById };
}

export function getVisibleNodes(
  model: NbtTreeModel,
  expandedIds: ReadonlySet<string>,
): VisibleNbtRow[] {
  const visibleRows: VisibleNbtRow[] = [];
  let collapsedDepth: number | null = null;

  for (const row of model.rows) {
    if (collapsedDepth !== null) {
      if (row.depth > collapsedDepth) continue;
      collapsedDepth = null;
    }

    const hasChildren = isContainer(row.node) && row.node.children.length > 0;
    if (!hasChildren) {
      visibleRows.push(row);
      continue;
    }

    const expanded = expandedIds.has(row.node.id);
    visibleRows.push({ ...row, expanded });
    if (!expanded) collapsedDepth = row.depth;
  }

  return visibleRows;
}

export function createVisibleIndexById(
  rows: readonly VisibleNbtRow[],
): Map<string, number> {
  const indexById = new Map<string, number>();
  rows.forEach((row, index) => indexById.set(row.node.id, index));
  return indexById;
}
