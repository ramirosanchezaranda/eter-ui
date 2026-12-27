"use client";

import { useEffect, useRef, useState } from "react";
import { Composer, type ComposerStatus } from "@/registry/eter/composer/composer";
import { Conversation } from "@/registry/eter/message/conversation";
import { Message } from "@/registry/eter/message/message";

const answers = [
  "Sure. Type your prompt, press Enter to send, and Shift + Enter for a new line. While I answer, the send button turns into stop.",
  "Drag the little grip down, or tap the expand button, to get a taller field for long prompts. Press Escape to leave focus mode.",
];

type Entry = { id: number; role: "user" | "assistant"; text: string };

// A fake model: waits a moment, then streams a canned answer word by word.
export function ComposerPreview() {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<ComposerStatus>("ready");
  const [entries, setEntries] = useState<Entry[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const turn = useRef(0);

  useEffect(() => () => clearTimer(), []);

  function clearTimer() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }

  function stream(id: number, words: string[], count: number) {
    setEntries((list) =>
      list.map((entry) => (entry.id === id ? { ...entry, text: words.slice(0, count).join(" ") } : entry)),
    );
    if (count >= words.length) {
      setStatus("ready");
      return;
    }
    timer.current = setTimeout(() => stream(id, words, count + 1), 55);
  }

  function submit() {
    const id = Date.now();
    const words = answers[turn.current % answers.length].split(" ");
    turn.current += 1;
    setEntries((list) => [...list, { id: id - 1, role: "user", text: value.trim() }]);
    setValue("");
    setStatus("submitted");
    timer.current = setTimeout(() => {
      setEntries((list) => [...list, { id, role: "assistant", text: "" }]);
      setStatus("streaming");
      stream(id, words, 1);
    }, 700);
  }

  function stop() {
    clearTimer();
    setStatus("ready");
  }

  return (
    <div className="flex flex-col gap-4">
      {entries.length > 0 ? (
        <Conversation>
          {entries.map((entry) =>
            entry.role === "user" ? (
              <Message key={entry.id} role="user">
                {entry.text}
              </Message>
            ) : entry.text ? (
              <Message key={entry.id} role="assistant" streaming={status === "streaming"}>
                {entry.text}
              </Message>
            ) : null,
          )}
        </Conversation>
      ) : null}
      <Composer value={value} onValueChange={setValue} onSubmit={submit} onStop={stop} status={status} />
      <p className="text-xs text-muted-foreground">
        Try it: write something and press Enter. Stop the answer halfway, or pull the grip down.
      </p>
    </div>
  );
}
