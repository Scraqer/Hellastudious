export function gridToIso(gx, gy, tileW, tileH) {
  return {
    x: (gx - gy) * (tileW / 2),
    y: (gx + gy) * (tileH / 2),
  };
}