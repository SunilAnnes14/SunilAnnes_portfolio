/**
 * Displacement maps for the liquid-glass refraction filter.
 *
 * An SVG feDisplacementMap moves each pixel by `scale * (channel - 0.5)`: red shifts x, green
 * shifts y, and 128 means "stay put". These maps describe a slab of glass with rounded edges:
 *
 * - "bezel": flat in the middle, curving at the rim, so the backdrop bends only near the edges
 *   (panels, buttons, the nav bar).
 * - "lens": a convex lens, so everything under it is gently magnified, most strongly at the rim
 *   (the cursor).
 *
 * Every shift points inward, so the edge of the glass shows the backdrop pulled in from inside
 * it and never samples past the element's bounds.
 */

export type GlassShape = "bezel" | "lens";

export interface MapOptions {
  width: number;
  height: number;
  /** Corner radius in px (clamped to half the shortest side). */
  radius: number;
  /** Width of the curved rim in px. */
  bezel: number;
  shape?: GlassShape;
}

/** RGBA pixels, row by row, ready for an ImageData. */
export function displacementPixels({ width, height, radius, bezel, shape = "bezel" }: MapOptions): Uint8ClampedArray<ArrayBuffer> {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const hx = w / 2;
  const hy = h / 2;
  const r = Math.max(0, Math.min(radius, hx, hy));
  const rim = Math.max(1, Math.min(bezel, hx, hy));
  const out = new Uint8ClampedArray(w * h * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Position relative to the centre, and the rounded-rectangle signed distance to the edge.
      const px = x + 0.5 - hx;
      const py = y + 0.5 - hy;
      const qx = Math.abs(px) - (hx - r);
      const qy = Math.abs(py) - (hy - r);
      let sdf: number;
      let nx: number; // outward normal
      let ny: number;
      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy);
        sdf = len - r;
        nx = (qx / len) * Math.sign(px);
        ny = (qy / len) * Math.sign(py);
      } else if (qx > qy) {
        sdf = qx - r;
        nx = Math.sign(px);
        ny = 0;
      } else {
        sdf = qy - r;
        nx = 0;
        ny = Math.sign(py);
      }

      let dx = 0;
      let dy = 0;
      const inside = -sdf; // distance from the edge, positive inside the shape
      if (inside > 0) {
        // 0 where the rim starts, 1 at the very edge; squared so the bend steepens like a real bevel.
        const t = Math.max(0, Math.min(1, 1 - inside / rim));
        const edge = t * t;
        if (shape === "lens") {
          // Pull everything toward the centre (magnifies), plus the rim's extra bend.
          const cx = -px / hx;
          const cy = -py / hy;
          dx = cx * 0.55 - nx * edge * 0.45;
          dy = cy * 0.55 - ny * edge * 0.45;
        } else {
          dx = -nx * edge;
          dy = -ny * edge;
        }
      }

      const i = (y * w + x) * 4;
      out[i] = 128 + Math.round(Math.max(-1, Math.min(1, dx)) * 127);
      out[i + 1] = 128 + Math.round(Math.max(-1, Math.min(1, dy)) * 127);
      out[i + 2] = 128;
      out[i + 3] = 255;
    }
  }
  return out;
}
