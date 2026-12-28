type NeckOptions = {
  /** Radius of the two drops, in px. */
  radius: number;
  /** How far apart they can get before the neck breaks, in px. */
  breaksAt: number;
};

/*
 * The neck between two drops that are coming apart, as an SVG path. The first
 * one is at 0,0 and the second at dx,dy. It's two curves that pinch in the
 * middle, tighter as the drops part. Past `breaksAt` there's no neck: they split.
 *
 * An SVG "gooey" filter gives a similar look, but the browser recalculates a
 * filter on every frame. This is only a path.
 */
export function neckPath(dx: number, dy: number, { radius, breaksAt }: NeckOptions) {
  const distance = Math.hypot(dx, dy);
  if (distance < 1 || distance >= breaksAt) return "";
  const pull = distance / breaksAt; // 0 together, 1 when it breaks

  // A unit vector across the pull, to step from the center line to each side of the neck.
  const across = { x: -dy / distance, y: dx / distance };
  const at = (along: number, side: number) => `${dx * along + across.x * side} ${dy * along + across.y * side}`;

  const start = shrink(radius, pull);
  const middle = radius * (1 - pull) ** 1.5;
  return `M ${at(0, start)} Q ${at(0.5, middle)} ${at(1, radius)} L ${at(1, -radius)} Q ${at(0.5, -middle)} ${at(0, -start)} Z`;
}

/* The drop left behind loses some of itself to the one that's leaving. */
export const shrink = (radius: number, pull: number) => radius * (1 - 0.4 * Math.min(pull, 1));
