"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";

export interface RubberSegmentOption {
  value: string;
  label: string;
}

interface RubberSegmentProps {
  options: RubberSegmentOption[];
  value: string;
  onChange: (value: string) => void;
  trackColor?: string;
  thumbColor?: string;
  textColor?: string;
  activeTextColor?: string;
  className?: string;
}

export function RubberSegment({
  options,
  value,
  onChange,
  trackColor = "#EFE7D8",
  thumbColor = "#B92B27",
  textColor = "#2B1D12",
  activeTextColor = "#FAF6EE",
  className = "",
}: RubberSegmentProps) {
  const layoutId = useId();

  return (
    <div
      style={{ backgroundColor: trackColor }}
      className={`inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl p-1 sm:rounded-full ${className}`}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            data-cursor="pointer"
            className="relative rounded-full px-4 py-2 text-xs font-bold transition-colors sm:text-sm"
            style={{ color: active ? activeTextColor : textColor }}
          >
            {active && (
              <motion.span
                layoutId={`rubber-thumb-${layoutId}`}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 28,
                  mass: 0.75,
                }}
                style={{ backgroundColor: thumbColor }}
                className="absolute inset-0 rounded-full shadow-sm"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
