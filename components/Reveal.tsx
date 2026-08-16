"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Scroll reveal: soft fade + 8px rise, direction-aware for optional inline
 * slide. With reduced motion only the fade remains.
 */
export default function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
  y = 14,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "span";
  y?: number;
}) {
  const reduced = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      initial={{ opacity: 0, y: reduced ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </Tag>
  );
}
