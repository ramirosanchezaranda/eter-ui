"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { springs } from "@/registry/eter/springs/springs";

/*
 * Springs its height to fit the content, so switching levels doesn't jump. With `immediate`
 * it follows the content without a spring, like while text streams in.
 */
export function AnimatedHeight({ children, immediate = false }: { children: ReactNode; immediate?: boolean }) {
  const reduce = useReducedMotion();
  const inner = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | "auto">("auto");

  useEffect(() => {
    const element = inner.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0].blockSize));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      animate={{ height }}
      transition={reduce || immediate ? { duration: 0 } : springs.soft}
      // The height above is measured, so it's one frame late. Without a spring, there's no need to wait for it.
      className={cn("overflow-hidden", immediate && "h-auto!")}
    >
      {/* flow-root keeps children's margins inside, so the measured height is the real one. */}
      <div ref={inner} className="relative flow-root">
        {children}
      </div>
    </motion.div>
  );
}
