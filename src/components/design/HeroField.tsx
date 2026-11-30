'use client';

import { useEffect, useRef } from 'react';

// "Flow Ledger" — the ArthoVerse generative hero field (see
// skills-work/algorithmic-art/PHILOSOPHY.md). Particles are readers' journeys:
// seeded across the field, flowing right along a deterministic vector field,
// leaving a trace. One static render per seed — no animation loop, no motion
// to distract. The canvas is aria-hidden and pointer-events-none by CSS
// (.hero-field); prefers-reduced-motion hides it entirely.
//
// Seeded (mulberry32) so seed 2026 always draws the same field. Colour is
// earned from behaviour: steady lanes draw Artho blue, fast particles flare
// brighter blue, and a particle that crosses a lane boundary draws one
// amber segment (Affiliate Amber #D97706 — the only non-blue hue in the
// field, per the one-accent-per-viewport brand rule). No cyan, no violet:
// both sat outside the brand palette.

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface HeroFieldProps {
  seed?: number;
}

export default function HeroField({ seed = 2026 }: HeroFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w < 10 || h < 10) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const rand = mulberry32(seed);
      const laneHeight = 56; // a "lane" crossing earns one amber segment
      const count = Math.round(Math.min(220, Math.max(90, (w * h) / 9000)));

      for (let i = 0; i < count; i++) {
        // Seeded across the full width: every particle starts somewhere in
        // the field and flows right, so the whole panel is covered. (Earlier
        // all particles started at x = -10, so trails only filled the left
        // ~200px of a 1200px hero — visible in the 30 Nov test screenshot.)
        let x = rand() * w;
        let y = rand() * h;
        const speed = 1.6 + rand() * 1.8;
        const steps = 70 + Math.floor(rand() * 70);
        const fast = speed > 2.9;
        let lane = Math.floor(y / laneHeight);

        ctx.beginPath();
        ctx.moveTo(x, y);
        for (let s = 0; s < steps; s++) {
          const angle =
            Math.sin(x * 0.004 + seed * 0.01) * 0.9 +
            Math.sin(y * 0.006 - x * 0.002) * 0.6;
          x += Math.cos(angle) * speed;
          y += Math.sin(angle) * speed;
          if (x > w + 10 || y < -10 || y > h + 10) break;

          const newLane = Math.floor(y / laneHeight);
          if (newLane !== lane) {
            // Close the current blue segment, then one amber mark for the
            // crossing, then resume a fresh blue path from the mark's end.
            ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x, y);
            // Affiliate Amber #D97706 (brand `affiliate` token).
            ctx.strokeStyle = 'rgba(217, 119, 6, 0.85)';
            ctx.lineWidth = 1.4;
            ctx.lineTo(x + 5, y + Math.sin(angle) * 5);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x + 5, y + Math.sin(angle) * 5);
            lane = newLane;
          } else {
            ctx.lineTo(x, y);
          }
        }
        // Stroke whatever tail remains (blue, or brighter brand blue for
        // fast particles — brand.500 #3b82f6, not cyan #22d3ee).
        ctx.strokeStyle = fast
          ? 'rgba(59, 130, 246, 0.55)'
          : 'rgba(96, 165, 250, 0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    draw();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(draw, 200);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (timer) clearTimeout(timer);
    };
  }, [seed]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-field"
      aria-hidden="true"
      data-testid="hero-field"
    />
  );
}
