export function detailFocusTransform(
  point: { x: number; y: number },
  viewport: { width: number; height: number },
  page: { width: number; height: number },
  scale = 3,
) {
  'worklet';
  const maxX = Math.max(0, (page.width * scale - viewport.width) / 2);
  const maxY = Math.max(0, (page.height * scale - viewport.height) / 2);
  return {
    scale,
    x: Math.max(-maxX, Math.min(maxX, (viewport.width / 2 - point.x) * scale)),
    y: Math.max(-maxY, Math.min(maxY, (viewport.height / 2 - point.y) * scale)),
  };
}
