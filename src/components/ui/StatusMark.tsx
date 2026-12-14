"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, Clock } from "lucide-react";

interface StatusMarkProps {
  status: "running" | "done" | "pending" | "warning";
  progress?: number; // 0 to 1
  size?: number;
  label?: string;
  className?: string;
}

export function StatusMark({
  status,
  progress = 0,
  size = 28,
  label,
  className = "",
}: StatusMarkProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const strokeWidth = 3;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped);

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      {status === "done" && (
        <motion.span
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={{ width: size, height: size }}
          className="inline-flex items-center justify-center rounded-full bg-emerald-600 text-white shadow-xs"
        >
          <Check className="h-3.5 w-3.5 stroke-[2.75]" />
        </motion.span>
      )}

      {status === "running" && (
        <span
          style={{ width: size, height: size }}
          className="relative inline-flex items-center justify-center"
        >
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgba(0, 165, 207, 0.25)"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#00A5CF"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-all duration-300"
            />
          </svg>
        </span>
      )}

      {status === "pending" && (
        <span
          style={{ width: size, height: size }}
          className="inline-flex items-center justify-center rounded-full border border-[#00A5CF]/40 bg-[#FFD5C2]/30 text-[#011638]"
        >
          <Clock className="h-3.5 w-3.5" />
        </span>
      )}

      {status === "warning" && (
        <span
          style={{ width: size, height: size }}
          className="inline-flex items-center justify-center rounded-full bg-[#FFD5C2] text-xs font-extrabold text-[#ED6A5A]"
        >
          !
        </span>
      )}

      {label && (
        <span className="text-xs font-semibold text-[#011638]">{label}</span>
      )}
    </span>
  );
}
