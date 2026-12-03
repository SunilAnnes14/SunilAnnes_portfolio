import { describe, expect, it } from "vitest";
import { displacementPixels } from "./displacementMap";

const at = (px: Uint8ClampedArray, w: number, x: number, y: number) => {
  const i = (y * w + x) * 4;
  return { r: px[i], g: px[i + 1] };
};

describe("displacementPixels", () => {
  const w = 200;
  const h = 80;
  const px = displacementPixels({ width: w, height: h, radius: 20, bezel: 16 });

  it("has one RGBA pixel per point", () => {
    expect(px.length).toBe(w * h * 4);
  });

  it("leaves the flat middle of a bezel untouched", () => {
    expect(at(px, w, 100, 40)).toEqual({ r: 128, g: 128 });
    expect(at(px, w, 30, 40)).toEqual({ r: 128, g: 128 });
  });

  it("bends the backdrop inward at every edge", () => {
    expect(at(px, w, 0, 40).r).toBeGreaterThan(200); // left edge samples from the right
    expect(at(px, w, w - 1, 40).r).toBeLessThan(56); // right edge samples from the left
    expect(at(px, w, 100, 0).g).toBeGreaterThan(200); // top edge samples from below
    expect(at(px, w, 100, h - 1).g).toBeLessThan(56); // bottom edge samples from above
  });

  it("bends more the closer it gets to the edge", () => {
    expect(at(px, w, 2, 40).r).toBeGreaterThan(at(px, w, 10, 40).r);
  });

  it("stays neutral outside rounded corners", () => {
    expect(at(px, w, 0, 0)).toEqual({ r: 128, g: 128 });
  });

  it("magnifies toward the centre in lens mode", () => {
    const lens = displacementPixels({ width: 40, height: 40, radius: 20, bezel: 8, shape: "lens" });
    expect(at(lens, 40, 10, 20).r).toBeGreaterThan(128); // left of centre pulls right
    expect(at(lens, 40, 30, 20).r).toBeLessThan(128);
    expect(at(lens, 40, 20, 10).g).toBeGreaterThan(128);
  });

  it("handles tiny and fractional sizes", () => {
    expect(displacementPixels({ width: 0.4, height: 3.6, radius: 50, bezel: 50 }).length).toBe(1 * 4 * 4);
  });
});
