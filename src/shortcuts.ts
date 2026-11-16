const isApplePlatform =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);

export function shortcutLabel(key: string) {
  return isApplePlatform ? `⌘${key}` : `Ctrl ${key}`;
}

export function ariaShortcut(key: string) {
  return `${isApplePlatform ? "Meta" : "Control"}+${key}`;
}

export function isShortcut(event: KeyboardEvent, key: string) {
  return (
    (isApplePlatform ? event.metaKey : event.ctrlKey) &&
    event.key.toLowerCase() === key.toLowerCase() &&
    !event.altKey &&
    !event.shiftKey &&
    !event.isComposing
  );
}
