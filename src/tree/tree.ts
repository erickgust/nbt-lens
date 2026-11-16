import { isContainer, type NbtNode } from "../nbt/node";

export type NbtTreeModel = {
  nodes: readonly NbtNode[];
  parents: Int32Array;
  depths: Uint16Array;
  positions: Uint32Array;
  subtreeEnds: Uint32Array;
};

export type NbtRow = {
  nodeIndex: number;
  node: NbtNode;
  depth: number;
  positionInSet: number;
  setSize: number;
};

export type NbtRowDetails = NbtRow & {
  ancestors: readonly number[];
  pathSegments: readonly string[];
};

export type ScrollRequest = { nodeIndex: number };

export const ROOT_INDEX = 0;

export function formatNodePath(pathSegments: readonly string[]): string {
  return pathSegments.join(".");
}

export function createNbtTreeModel(root: NbtNode): NbtTreeModel {
  const nodes: NbtNode[] = [];
  const parents: number[] = [];
  const depths: number[] = [];
  const positions: number[] = [];
  const subtreeEnds: number[] = [];

  function visit(
    node: NbtNode,
    parent: number,
    depth: number,
    position: number,
  ): void {
    const nodeIndex = nodes.length;
    nodes.push(node);
    parents.push(parent);
    depths.push(depth);
    positions.push(position);
    subtreeEnds.push(nodeIndex + 1);

    if (isContainer(node)) {
      node.children.forEach((child, index) => {
        visit(child, nodeIndex, depth + 1, index + 1);
      });
    }
    subtreeEnds[nodeIndex] = nodes.length;
  }

  visit(root, -1, 0, 1);
  return {
    nodes,
    parents: Int32Array.from(parents),
    depths: Uint16Array.from(depths),
    positions: Uint32Array.from(positions),
    subtreeEnds: Uint32Array.from(subtreeEnds),
  };
}

export function getRow(model: NbtTreeModel, nodeIndex: number): NbtRow {
  const parent = model.nodes[model.parents[nodeIndex]!];
  return {
    nodeIndex,
    node: model.nodes[nodeIndex]!,
    depth: model.depths[nodeIndex]!,
    positionInSet: model.positions[nodeIndex]!,
    setSize: parent && isContainer(parent) ? parent.children.length : 1,
  };
}

export function getAncestors(model: NbtTreeModel, nodeIndex: number): number[] {
  const ancestors: number[] = [];
  for (
    let parent = model.parents[nodeIndex]!;
    parent !== -1;
    parent = model.parents[parent]!
  ) {
    ancestors.push(parent);
  }
  return ancestors.reverse();
}

export function getRowDetails(
  model: NbtTreeModel,
  nodeIndex: number,
): NbtRowDetails {
  const ancestors = getAncestors(model, nodeIndex);
  return {
    ...getRow(model, nodeIndex),
    ancestors,
    pathSegments: [...ancestors, nodeIndex].map(
      (index) => model.nodes[index]!.name,
    ),
  };
}

export function isExpandable(model: NbtTreeModel, nodeIndex: number): boolean {
  return model.subtreeEnds[nodeIndex]! > nodeIndex + 1;
}

export function isWithinSubtree(
  model: NbtTreeModel,
  ancestor: number,
  nodeIndex: number,
): boolean {
  return ancestor < nodeIndex && nodeIndex < model.subtreeEnds[ancestor]!;
}

export function getVisibleNodes(
  model: NbtTreeModel,
  expandedIndexes: ReadonlySet<number>,
): number[] {
  const visibleNodes: number[] = [];
  for (let nodeIndex = 0; nodeIndex < model.nodes.length;) {
    visibleNodes.push(nodeIndex);
    nodeIndex = expandedIndexes.has(nodeIndex)
      ? nodeIndex + 1
      : model.subtreeEnds[nodeIndex]!;
  }
  return visibleNodes;
}

export function findVisiblePosition(
  visibleNodes: readonly number[],
  nodeIndex: number,
): number {
  let low = 0;
  let high = visibleNodes.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const candidate = visibleNodes[middle]!;
    if (candidate === nodeIndex) return middle;
    if (candidate < nodeIndex) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}
