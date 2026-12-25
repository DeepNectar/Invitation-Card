"use client";
import { useEffect, useRef } from "react";

const COLORS = ["#D4AF37", "#F5E6C8", "#B8912B", "#FFF6DF"];

export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const pieces = Array.from({ length: 180 }, (_, i) => {
      const left = i % 2 === 0;
      return {
        x: left ? 0 : w,
        y: h * 0.75,
        vx: (left ? 1 : -1) * (2 + Math.random() * 9) * Math.min(w / 900, 1.4),
        vy: -(6 + Math.random() * 14),
        s: 4 + Math.random() * 7,
        a: Math.random() * Math.PI,
        va: (Math.random() - 0.5) * 0.3,
        c: COLORS[i % COLORS.length],
      };
    });
    let frame = 0;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of pieces) {
        p.vy += 0.22;
        p.vx *= 0.99;
        p.vy *= 0.985;
        p.x += p.vx + Math.sin(p.a) * 0.6;
        p.y += p.vy;
        p.a += p.va;
        if (p.y < h + 20) alive = true;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, (p.s / 2) * Math.abs(Math.cos(p.a * 2)) + 1);
        ctx.restore();
      }
      if (alive) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-50" />;
}
