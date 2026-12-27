import { AlignLeft, ListOrdered, Text, type LucideIcon } from "lucide-react";
import { createContext } from "react";

export type MessageLevel = "summary" | "steps" | "full";

// Shortest to longest. Pinching in moves left, pinching out moves right.
export const ORDER: MessageLevel[] = ["summary", "steps", "full"];

export const LEVELS: Record<MessageLevel, { label: string; icon: LucideIcon }> = {
  summary: { label: "Summary", icon: Text },
  steps: { label: "Steps", icon: ListOrdered },
  full: { label: "Full answer", icon: AlignLeft },
};

/*
 * The level of the whole conversation, for the messages inside. `change` goes up by one each
 * time, so a message can tell a new order from one it already followed.
 */
export const ConversationLevel = createContext<{ level: MessageLevel; change: number } | null>(null);
