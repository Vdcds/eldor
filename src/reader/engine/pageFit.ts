import { containedRect } from './geometry';

export function pageFitTransform(
  rect: ReturnType<typeof containedRect>,
  width: number,
  height: number,
  fitWidth: boolean,
) {
  'worklet';
  const scale = fitWidth ? Math.min(5, width / Math.max(1, rect.width)) : 1;
  return { scale, x: 0, y: Math.max(0, (rect.height * scale - height) / 2) };
}
