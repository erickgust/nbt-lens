import { useRef, type ChangeEvent } from "react";
import DocumentWorkspace from "./components/DocumentWorkspace";
import EmptyState from "./components/EmptyState";
import FileHeader from "./components/FileHeader";
import { useNbtDocument } from "./hooks/useNbtDocument";

function App() {
  const { documentState, openFile } = useNbtDocument();
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    <div className="min-h-0 bg-base text-fg flex flex-col flex-1 overflow-hidden">
      <FileHeader
        documentState={documentState}
        onOpenFile={openFilePicker}
      />
      <input
        ref={fileInputRef}
        type="file"
        id="open-file"
        className="hidden"
        accept=".nbt,.dat"
        onChange={handleFileChange}
      />

      {documentState.current ? (
        <DocumentWorkspace
          key={documentState.current.id}
          document={documentState.current}
          documentState={documentState}
        />
      ) : (
        <EmptyState
          documentState={documentState}
          onOpenFile={openFilePicker}
        />
      )}
    </div>
  );
}

export default App;
