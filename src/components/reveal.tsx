"use client";
import { motion, type Variants } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;
const container: Variants = { hidden: {}, shown: { transition: { staggerChildren: 0.12 } } };
const item: Variants = { hidden: { opacity: 0, y: 28 }, shown: { opacity: 1, y: 0, transition: { duration: 1, ease } } };

/** Wrap a group in <Reveal> and each child in <RevealItem> for a stagger. */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={container} initial="hidden" whileInView="shown" viewport={{ once: true, margin: "-60px" }}>
      {children}
    </motion.div>
  );
}

export function RevealItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  );
}
