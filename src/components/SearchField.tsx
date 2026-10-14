import { SearchIcon } from "lucide-react";
import {
  useEffect,
  useRef,
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";

const isApplePlatform =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSelectPreviousMatch: () => void;
  onSelectNextMatch: () => void;
};

export default function SearchField({
  value,
  onChange,
  onSelectPreviousMatch,
  onSelectNextMatch,
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleSearchShortcut(event: KeyboardEvent) {
      const modifierPressed = isApplePlatform ? event.metaKey : event.ctrlKey;
      if (
        !modifierPressed ||
        event.key.toLowerCase() !== "k" ||
        event.altKey ||
        event.shiftKey ||
        event.isComposing ||
        !inputRef.current
      ) {
        return;
      }

      event.preventDefault();
      inputRef.current.focus();
      inputRef.current.select();
    }

    window.addEventListener("keydown", handleSearchShortcut);
    return () => window.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.currentTarget.value);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;

    event.preventDefault();
    if (event.shiftKey) onSelectPreviousMatch();
    else onSelectNextMatch();
  }

  return (
    <div className="relative mb-4 shrink-0">
      <SearchIcon
        className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
        aria-hidden="true"
      />
      <label htmlFor="search" className="sr-only">
        Search nodes
      </label>
      <input
        ref={inputRef}
        aria-keyshortcuts={isApplePlatform ? "Meta+K" : "Control+K"}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        type="text"
        id="search"
        placeholder="Search keys, values, or paths…"
        className="w-full rounded-lg border border-zinc-300 pl-9 pr-20 py-2 text-sm focus:outline-none focus:ring bg-zinc-50 focus:ring-zinc-400"
      />

      <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-500">
        {isApplePlatform ? "⌘ K" : "Ctrl K"}
      </kbd>
    </div>
  );
}
