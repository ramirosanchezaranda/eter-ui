/*
 * Hears a finger until it lifts, wherever its events arrive.
 *
 * When a message changes level, the text under the finger goes away and the card can get
 * shorter. From then on Chrome sends the finger's events to whatever is under it, and
 * Safari to the text that's gone. So this listens on the window and on what was touched,
 * and skips an event it already heard.
 *
 * Returns a function that stops listening.
 */
export function followFinger(
  down: PointerEvent,
  onMove: (event: PointerEvent) => void,
  onLift: (event: PointerEvent) => void,
) {
  const listening = new AbortController();
  let heard: PointerEvent | undefined;

  const hear = (event: PointerEvent) => {
    if (event.pointerId !== down.pointerId || event === heard) return;
    heard = event;
    if (event.type === "pointermove") return onMove(event);
    listening.abort();
    onLift(event);
  };

  const places: GlobalEventHandlers[] = [window, down.target as Element & GlobalEventHandlers];
  for (const place of places) {
    for (const type of ["pointermove", "pointerup", "pointercancel"] as const) {
      place.addEventListener(type, hear, { signal: listening.signal });
    }
  }
  return () => listening.abort();
}
