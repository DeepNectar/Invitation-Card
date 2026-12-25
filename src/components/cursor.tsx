"use client";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

export function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 900, damping: 55 });
  const sy = useSpring(y, { stiffness: 900, damping: 55 });
  const [state, setState] = useState<"idle" | "hover" | "text">("idle");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = e.target as Element;
      if (el.closest?.("input, textarea, iframe")) setState("text");
      else setState(el.closest?.("a, button, label, select, [data-cursor]") ? "hover" : "idle");
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.classList.remove("has-cursor");
    };
  }, [x, y]);

  if (!enabled) return null;
  return (
    <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[100]" style={{ x: sx, y: sy }}>
      <motion.div
        className="-ml-1 -mt-1 size-2 rounded-full border border-gold bg-gold"
        animate={{
          scale: state === "hover" ? 4.5 : 1,
          opacity: state === "text" ? 0 : 1,
          backgroundColor: state === "hover" ? "rgba(212,175,55,0.14)" : "rgba(212,175,55,1)",
        }}
        transition={{ duration: 0.25 }}
      />
    </motion.div>
  );
}
