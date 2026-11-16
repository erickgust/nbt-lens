import {
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { LoadedDocument } from "../document/useNbtDocument";
import { useNodeTree } from "../tree/useNodeTree";
import NodeBrowser from "./NodeBrowser";
import NodeInspector from "./NodeInspector";
import StatusBar from "./StatusBar";

const MIN_BROWSER_WIDTH = 20;
const MAX_BROWSER_WIDTH = 70;
const KEYBOARD_RESIZE_STEP = 2;

function clampBrowserWidth(width: number) {
  return Math.min(MAX_BROWSER_WIDTH, Math.max(MIN_BROWSER_WIDTH, width));
}

type DocumentWorkspaceProps = {
  document: LoadedDocument;
  isLoading: boolean;
};

export default function DocumentWorkspace({
  document,
  isLoading,
}: DocumentWorkspaceProps) {
  const tree = useNodeTree(document.tree);
  const [browserWidth, setBrowserWidth] = useState(35);

  function startResize(event: PointerEvent<HTMLDivElement>) {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function resize(event: PointerEvent<HTMLDivElement>) {
    const panes = event.currentTarget.parentElement;
    if (!panes || !event.currentTarget.hasPointerCapture(event.pointerId)) {
      return;
    }

    const { left, width } = panes.getBoundingClientRect();
    setBrowserWidth(clampBrowserWidth(((event.clientX - left) / width) * 100));
  }

  function resizeFromKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    const direction =
      event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (direction === 0) return;

    event.preventDefault();
    setBrowserWidth((width) =>
      clampBrowserWidth(width + direction * KEYBOARD_RESIZE_STEP),
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        className="flex min-h-0 flex-1 flex-col md:flex-row"
        style={{ "--browser-width": `${browserWidth}%` } as CSSProperties}
      >
        <NodeBrowser
          parseDurationMs={document.parseDurationMs}
          tree={tree}
          isLoading={isLoading}
        />
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label="Resize node tree"
          aria-valuenow={Math.round(browserWidth)}
          aria-valuemin={MIN_BROWSER_WIDTH}
          aria-valuemax={MAX_BROWSER_WIDTH}
          onPointerDown={startResize}
          onPointerMove={resize}
          onKeyDown={resizeFromKeyboard}
          className="relative z-10 hidden w-px shrink-0 cursor-col-resize touch-none bg-line transition-colors duration-150 before:absolute before:-inset-x-1 before:inset-y-0 hover:bg-fg-4 focus-visible:bg-accent active:bg-accent md:block"
        />
        {tree.selectedNode && (
          <NodeInspector
            selectedNode={tree.selectedNode}
            onSelectNode={tree.selectNode}
          />
        )}
      </div>
      <StatusBar
        selectedNode={tree.selectedNode}
        nodeCount={tree.model.nodes.length}
        parseDurationMs={document.parseDurationMs}
      />
    </div>
  );
}
