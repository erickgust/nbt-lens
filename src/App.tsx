import { useEffect, useRef, type ChangeEvent } from "react";
import DocumentWorkspace from "./components/DocumentWorkspace";
import EmptyState from "./components/EmptyState";
import FileHeader from "./components/FileHeader";
import { useNbtDocument } from "./document/useNbtDocument";
import { isShortcut } from "./shortcuts";

function App() {
  const { documentState, openFile } = useNbtDocument();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleOpenShortcut(event: KeyboardEvent) {
      if (!isShortcut(event, "o")) return;

      event.preventDefault();
      fileInputRef.current?.click();
    }

    window.addEventListener("keydown", handleOpenShortcut);
    return () => window.removeEventListener("keydown", handleOpenShortcut);
  }, []);

  function openFilePicker() {
    fileInputRef.current?.click();
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    event.currentTarget.value = "";
    void openFile(file);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-canvas text-fg">
      <FileHeader documentState={documentState} onOpenFile={openFilePicker} />
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".nbt,.dat"
        onChange={handleFileChange}
      />

      {documentState.current ? (
        <DocumentWorkspace
          key={documentState.current.id}
          document={documentState.current}
          isLoading={documentState.status === "loading"}
        />
      ) : (
        <EmptyState documentState={documentState} onOpenFile={openFilePicker} />
      )}
    </div>
  );
}

export default App;
