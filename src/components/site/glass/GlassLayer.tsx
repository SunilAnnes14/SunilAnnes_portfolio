"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { displacementPixels, type GlassShape } from "./displacementMap";

/*
 * Liquid glass.
 *
 * <GlassLayer /> is the surface of a glass element: drop it as the first child of any
 * `relative isolate` container and it paints the glass behind that container's content.
 *
 * On Chromium desktops the backdrop is refracted through an SVG displacement filter
 * (backdrop-filter: url(#…)), so whatever sits behind the glass bends at its rounded rim.
 * Other browsers, touch devices and "reduce transparency" get a frosted blur instead, and the
 * CSS in globals.css (.glass-layer) supplies the tint, rim light and shadow everywhere.
 */

const noop = () => () => {};

function refractionSupported() {
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
  const chromium = Boolean(brands?.some((b) => b.brand === "Chromium"));
  return (
    chromium &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-transparency: reduce)").matches
  );
}

/** True when this browser can render real refraction. False on the server and first paint. */
export function useRefraction() {
  return useSyncExternalStore(noop, refractionSupported, () => false);
}

const maps = new Map<string, string>();

/** PNG data URL of the displacement map for one size, cached across every glass element. */
function mapUrl(w: number, h: number, radius: number, bezel: number, shape: GlassShape) {
  const key = `${w}x${h}r${radius}b${bezel}${shape}`;
  const hit = maps.get(key);
  if (hit) return hit;
  // Large panels are built at half resolution; feImage stretches the map back to size.
  const k = w * h > 160_000 ? 0.5 : 1;
  const mw = Math.max(1, Math.round(w * k));
  const mh = Math.max(1, Math.round(h * k));
  const canvas = document.createElement("canvas");
  canvas.width = mw;
  canvas.height = mh;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.putImageData(new ImageData(displacementPixels({ width: mw, height: mh, radius: radius * k, bezel: bezel * k, shape }), mw, mh), 0, 0);
  const url = canvas.toDataURL();
  maps.set(key, url);
  return url;
}

export interface GlassLayerProps {
  /** Corner radius in px, or "pill" for fully rounded ends. Match the container's rounding. */
  radius: number | "pill";
  /** Width of the curved rim, px. */
  bezel?: number;
  /** How far the rim bends the backdrop, px. */
  refraction?: number;
  /** Frost behind the glass, px of blur. */
  blur?: number;
  saturation?: number;
  /** Splits the bend slightly per colour channel, like real glass. Costs a little more. */
  dispersion?: boolean;
  shape?: GlassShape;
  /** Surface tint: clear (default), accent (warm) or dark (for dense text, e.g. dialogs). */
  tone?: "clear" | "accent" | "dark";
  className?: string;
}

export function GlassLayer({
  radius,
  bezel = 16,
  refraction = 36,
  blur = 1.5,
  saturation = 1.5,
  dispersion = false,
  shape = "bezel",
  tone = "clear",
  className = "",
}: GlassLayerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const refract = useRefraction();
  const id = `lg${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || !refract) return;
    const ro = new ResizeObserver(([entry]) => {
      const box = entry.borderBoxSize?.[0];
      const w = Math.round(box ? box.inlineSize : entry.contentRect.width);
      const h = Math.round(box ? box.blockSize : entry.contentRect.height);
      setSize((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [refract]);

  const r = size ? (radius === "pill" ? size.h / 2 : Math.min(radius, size.h / 2, size.w / 2)) : 0;
  const url = refract && size && size.w > 0 && size.h > 0 ? mapUrl(size.w, size.h, Math.round(r), bezel, shape) : null;
  const toneClass = tone === "accent" ? "glass-layer--accent" : tone === "dark" ? "glass-layer--dark" : "";

  return (
    <span
      ref={ref}
      aria-hidden
      className={`glass-layer ${toneClass} ${className}`}
      style={{
        borderRadius: radius === "pill" ? 9999 : radius,
        ...(url ? { backdropFilter: `url(#${id})`, WebkitBackdropFilter: `url(#${id})` } : {}),
      }}
    >
      {url && size && (
        <svg width="0" height="0" className="absolute" aria-hidden focusable="false">
          <filter id={id} x="0" y="0" width={size.w} height={size.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="soft" />
            <feImage href={url} x="0" y="0" width={size.w} height={size.h} preserveAspectRatio="none" result="map" />
            {dispersion ? (
              <>
                <feDisplacementMap in="soft" in2="map" scale={refraction} xChannelSelector="R" yChannelSelector="G" result="dr" />
                <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
                <feDisplacementMap in="soft" in2="map" scale={refraction * 1.025} xChannelSelector="R" yChannelSelector="G" result="dg" />
                <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
                <feDisplacementMap in="soft" in2="map" scale={refraction * 1.05} xChannelSelector="R" yChannelSelector="G" result="db" />
                <feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
                <feBlend in="r" in2="g" mode="screen" result="rg" />
                <feBlend in="rg" in2="b" mode="screen" result="bent" />
              </>
            ) : (
              <feDisplacementMap in="soft" in2="map" scale={refraction} xChannelSelector="R" yChannelSelector="G" result="bent" />
            )}
            <feColorMatrix in="bent" type="saturate" values={String(saturation)} />
          </filter>
        </svg>
      )}
    </span>
  );
}
