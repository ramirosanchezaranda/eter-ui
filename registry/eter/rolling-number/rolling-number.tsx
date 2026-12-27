"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { springs } from "@/registry/eter/springs/springs";

export type RollingNumberProps = {
  /** When it changes, its digits roll to the new ones. */
  value: number;
  /** Turns the number into text, e.g. with Intl.NumberFormat. */
  format?: (value: number) => string;
  className?: string;
};

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/*
 * A number whose digits roll like a counter when the value changes.
 * Screen readers get the plain value; the rolling columns are hidden from them.
 */
export function RollingNumber({ value, format = String, className }: RollingNumberProps) {
  const text = format(value);
  const characters = text.split("");

  return (
    <span className={cn("inline-flex tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {characters.map((character, index) => {
          // Key by place from the right, so the units column stays the units column.
          const place = characters.length - index;
          const digit = Number(character);
          return /\d/.test(character) ? (
            <Digit key={`digit-${place}`} digit={digit} />
          ) : (
            <span key={`char-${place}-${character}`}>{character}</span>
          );
        })}
      </span>
    </span>
  );
}

function Digit({ digit }: { digit: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="relative inline-block h-[1lh] overflow-hidden">
      {/* Invisible copy keeps the column as wide as the digit it shows. */}
      <span className="invisible">{digit}</span>
      <motion.span
        className="absolute inset-x-0 top-0 flex flex-col"
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={reduce ? { duration: 0 } : springs.snappy}
      >
        {DIGITS.map((item) => (
          <span key={item} className="block h-[1lh]">
            {item}
          </span>
        ))}
      </motion.span>
    </span>
  );
}
