export interface Crop {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

// Same as CSS object-fit: cover, centered.
export function coverCrop(srcW: number, srcH: number, dstW: number, dstH: number): Crop {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0) return { sx: 0, sy: 0, sw: 0, sh: 0 };
  const dstRatio = dstW / dstH;
  if (srcW / srcH > dstRatio) {
    const sw = srcH * dstRatio;
    return { sx: (srcW - sw) / 2, sy: 0, sw, sh: srcH };
  }
  const sh = srcW / dstRatio;
  return { sx: 0, sy: (srcH - sh) / 2, sw: srcW, sh };
}
