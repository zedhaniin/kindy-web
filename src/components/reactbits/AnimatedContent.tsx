"use client";

import { motion } from "motion/react";

interface AnimatedContentProps {
  children: React.ReactNode;
  distance?: number;
  direction?: "vertical" | "horizontal";
  reverse?: boolean;
  duration?: number;
  delay?: number;
  initialOpacity?: number;
  scale?: number;
  className?: string;
}

export function AnimatedContent({
  children,
  distance = 24,
  direction = "vertical",
  reverse = false,
  duration = 0.45,
  delay = 0,
  initialOpacity = 0,
  scale = 0.98,
  className = "",
}: AnimatedContentProps) {
  const offset = reverse ? -distance : distance;
  const initialPos =
    direction === "horizontal" ? { x: offset, y: 0 } : { x: 0, y: offset };

  return (
    <motion.div
      initial={{
        opacity: initialOpacity,
        scale,
        ...initialPos,
      }}
      whileInView={{
        opacity: 1,
        scale: 1,
        x: 0,
        y: 0,
      }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
