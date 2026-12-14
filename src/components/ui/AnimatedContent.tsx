"use client";

import React from "react";
import { motion } from "framer-motion";

interface AnimatedContentProps {
  distance?: number;
  duration?: number;
  stagger?: number;
  once?: boolean;
  blur?: number;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}

export function AnimatedContent({
  distance = 28,
  duration = 0.5,
  stagger = 0,
  once = true,
  blur = 0,
  delay = 0,
  className = "",
  children,
}: AnimatedContentProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: Math.min(distance, 30),
        ...(blur > 0 ? { filter: `blur(${blur}px)` } : {}),
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        ...(blur > 0 ? { filter: "blur(0px)" } : {}),
      }}
      viewport={{ once, amount: 0.08 }}
      transition={{
        duration: Math.min(duration, 0.55),
        delay: delay + stagger,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
