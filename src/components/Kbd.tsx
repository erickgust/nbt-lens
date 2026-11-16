import type { ReactNode } from "react";

export default function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd
      aria-hidden="true"
      className="rounded-xs border border-line px-1 font-mono text-label text-fg-3"
    >
      {children}
    </kbd>
  );
}
