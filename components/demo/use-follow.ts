import { useCallback, useEffect, useRef, type RefObject } from "react";

const NEAR = 48; // px from the end of the page that still count as being at the end

/*
 * Keeps the end of the page in view while an answer grows. If the person scrolls up
 * to read something, it lets go until they come back down or send a message.
 */
export function useFollow(content: RefObject<HTMLElement | null>, growing: boolean) {
  const following = useRef(true);
  const height = useRef(0); // of the page, the last time we looked

  useEffect(() => {
    const onScroll = () => {
      const { scrollHeight, clientHeight, scrollTop } = document.documentElement;
      // When something folds, the browser scrolls by itself. Only a scroll over a page
      // that kept its height is the person's.
      if (scrollHeight === height.current) following.current = scrollHeight - clientHeight - scrollTop < NEAR;
      height.current = scrollHeight;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!growing || !content.current) return;
    const follow = () => {
      if (following.current) window.scrollTo({ top: document.documentElement.scrollHeight });
    };
    const observer = new ResizeObserver(follow);
    observer.observe(content.current);
    return () => {
      observer.disconnect();
      follow(); // the sources and the actions, which show up when the answer ends
    };
  }, [content, growing]);

  // For when the person sends a message: wherever they were, take them to it.
  return useCallback(() => {
    following.current = true;
  }, []);
}
