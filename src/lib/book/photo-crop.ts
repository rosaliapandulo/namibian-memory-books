import type { Crop } from "./types";

export type CropSize = { width: number; height: number };
type CropRect = CropSize & { x: number; y: number };
const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v));
const largest = ({ width, height }: CropSize, aspect: number) => {
  const w = Math.min(width, height * aspect);
  return { width: w, height: w / aspect };
};

// CSS object-position and a matching transform-origin map to a source rectangle.
export function rectFromCrop(crop: Crop, size: CropSize, aspect: number): CropRect {
  const base = largest(size, aspect);
  const zoom = Math.max(1, crop.zoom);
  const width = base.width / zoom, height = base.height / zoom;
  return { width, height, x: (size.width - width) * clamp(crop.x, 100) / 100, y: (size.height - height) * clamp(crop.y, 100) / 100 };
}

export function cropFromRect(rect: CropRect, size: CropSize, aspect: number): Crop {
  const base = largest(size, aspect);
  const width = Math.min(base.width, Math.max(1, rect.width));
  const height = width / aspect;
  const percent = (value: number, range: number) => range < 0.001 ? 50 : clamp(value / range * 100, 100);
  return { x: percent(rect.x, size.width - width), y: percent(rect.y, size.height - height), zoom: base.width / width };
}
