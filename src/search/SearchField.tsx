import { SearchIcon } from "lucide-react";
import {
  useEffect,
  useRef,
  type ChangeEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Kbd from "../components/Kbd";
import { ariaShortcut, isShortcut, shortcutLabel } from "../shortcuts";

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
      if (!isShortcut(event, "k") || !inputRef.current) return;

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
    <div className="flex h-10 shrink-0 items-center gap-2 border-b border-line px-3 focus-within:border-accent">
      <SearchIcon
        className="size-3.5 shrink-0 text-fg-3"
        strokeWidth={1.5}
        absoluteStrokeWidth
        aria-hidden="true"
      />
      <label htmlFor="search" className="sr-only">
        Search nodes
      </label>
      <input
        ref={inputRef}
        aria-keyshortcuts={ariaShortcut("K")}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        type="text"
        id="search"
        placeholder="Search keys, values, paths, or key=value…"
        className="h-full min-w-0 flex-1 bg-transparent text-base outline-none sm:text-body"
      />
      <Kbd>{shortcutLabel("K")}</Kbd>
    </div>
  );
}
