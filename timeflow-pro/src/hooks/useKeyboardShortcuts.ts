import { useEffect } from "react";

type ShortcutMap = Record<string, (e: KeyboardEvent) => void>;

/**
 * Atajos de teclado globales. Se ignoran mientras el foco está en un
 * input, textarea o elemento editable, salvo "Escape".
 */
export function useKeyboardShortcuts(shortcuts: ShortcutMap, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    function handler(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      const isEditable =
        target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;

      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

      if (isEditable && key !== "Escape") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const action = shortcuts[key];
      if (action) {
        e.preventDefault();
        action(e);
      }
    }

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [shortcuts, enabled]);
}
