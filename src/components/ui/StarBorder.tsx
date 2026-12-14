"use client";

import React from "react";
import { motion } from "framer-motion";

interface StarBorderProps {
  backgroundColor?: string;
  color?: string;
  trailColor?: string;
  sparkle?: boolean;
  hover?: "lap" | "glow" | "none";
  className?: string;
  children: React.ReactNode;
}

export function StarBorder({
  backgroundColor = "#2B1D12",
  color = "#D4A83C",
  trailColor = "#B92B27",
  sparkle = true,
  hover = "lap",
  className = "",
  children,
}: StarBorderProps) {
  return (
    <div
      className={`group relative inline-flex overflow-hidden rounded-full p-[1.5px] ${className}`}
    >
      {/* Animated rotating star border */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{
          repeat: Infinity,
          duration: hover === "lap" ? 4.5 : 7,
          ease: "linear",
        }}
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg 220deg, ${trailColor} 275deg, ${color} 335deg, transparent 360deg)`,
        }}
        className="pointer-events-none absolute -inset-[100%] opacity-85 transition-opacity duration-300 group-hover:opacity-100 will-change-transform"
      />

      {/* Inner pill */}
      <div
        style={{ backgroundColor }}
        className="relative z-10 flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-[#FAF6EE] transition-transform duration-200 group-hover:scale-[1.01]"
      >
        {sparkle && (
          <span
            aria-hidden="true"
            style={{ backgroundColor: color }}
            className="h-1.5 w-1.5 rounded-full opacity-90"
          />
        )}
        {children}
      </div>
    </div>
  );
}
