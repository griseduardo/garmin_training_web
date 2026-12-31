import { useEffect, useState, type RefObject } from "react";

export function useElementWidth(element: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState<number>();

  useEffect(() => {
    if (!element.current) return;

    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element.current);

    return () => observer.disconnect();
  }, [element]);

  return width;
}
