import { useEffect } from "react";
import type { RefObject } from "react";

type EventType = "mousedown" | "touchstart";

export function useOnClickOutside<T extends HTMLElement>(
  ref: RefObject<T | null>,
  handler: (event: MouseEvent | TouchEvent) => void,
  enabled = true,
): void {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const listener = (event: MouseEvent | TouchEvent) => {
      const target = event.target;
      const element = ref.current;
      if (!element || !(target instanceof Node) || element.contains(target)) {
        return;
      }
      handler(event);
    };

    const events: EventType[] = ["mousedown", "touchstart"];
    events.forEach((eventName) => {
      document.addEventListener(eventName, listener);
    });

    return () => {
      events.forEach((eventName) => {
        document.removeEventListener(eventName, listener);
      });
    };
  }, [ref, handler, enabled]);
}
