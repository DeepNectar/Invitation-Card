"use client";
import { useEffect, useRef } from "react";

/** Gold dust and soft bokeh. Pauses off-screen; a still frame if motion is reduced. */
export function Particles({ count = 55 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, frame = 0, visible = true;
    const dots = Array.from({ length: count }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i % 9 === 0 ? 8 + Math.random() * 18 : 0.6 + Math.random() * 1.6,
      v: 0.00012 + Math.random() * 0.0004,
      p: Math.random() * Math.PI * 2,
    }));
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        if (!still) d.y = d.y < -0.05 ? 1.05 : d.y - d.v;
        const x = d.x * w + Math.sin(t / 2400 + d.p) * 18;
        const y = d.y * h;
        const a = (d.r > 6 ? 0.13 : 0.75) * (0.6 + 0.4 * Math.sin(t / 900 + d.p));
        const g = ctx.createRadialGradient(x, y, 0, x, y, d.r * 2);
        g.addColorStop(0, `rgba(245,230,200,${a})`);
        g.addColorStop(0.45, `rgba(212,175,55,${a * 0.7})`);
        g.addColorStop(1, "rgba(212,175,55,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, d.r * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!still && visible) frame = requestAnimationFrame(draw);
    };
    size();
    draw(0);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    const resize = () => { size(); if (still) draw(0); };
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [count]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
