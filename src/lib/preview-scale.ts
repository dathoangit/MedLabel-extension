/**
 * Scale a fixed-size label preview so it fits the side-panel width without
 * introducing a horizontal scrollbar that would clip the bottom of the label.
 */
export function computeFitScale(
  availablePx: number,
  naturalPx: number,
  {
    maxScale = 1,
    minScale = 0.15
  }: { maxScale?: number; minScale?: number } = {}
): number {
  if (availablePx <= 0 || naturalPx <= 0) {
    return maxScale;
  }
  return Math.min(maxScale, Math.max(minScale, availablePx / naturalPx));
}
