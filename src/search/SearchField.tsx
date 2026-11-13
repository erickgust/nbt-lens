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
    <div className="relative shrink-0 border-b border-line p-2">
      <SearchIcon
        className="pointer-events-none absolute top-1/2 left-[19px] size-3.5 -translate-y-1/2 text-dim"
        strokeWidth={1.5}
        absoluteStrokeWidth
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
        className="h-7 w-full border border-line bg-base pr-16 pl-[31px] text-[1rem] tracking-[0.5px] outline-none placeholder:uppercase focus:border-accent sm:text-xs"
      />

      <kbd className="absolute top-1/2 right-[19px] -translate-y-1/2 text-2xs tracking-[0.5px] text-dim">
        {isApplePlatform ? "⌘ K" : "Ctrl K"}
      </kbd>
    </div>
  );
}
