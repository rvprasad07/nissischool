"use client";

import React, { useEffect, useRef, useState } from "react";

interface ScrollVelocityProps {
  texts: string[];
  velocity?: number;
  fadeEdges?: boolean;
  outlineAlternate?: boolean;
  pauseOnHover?: boolean;
  color?: string;
  className?: string;
}

export function ScrollVelocity({
  texts,
  velocity = 45,
  fadeEdges = true,
  outlineAlternate = true,
  pauseOnHover = true,
  color = "#2B1D12",
  className = "",
}: ScrollVelocityProps) {
  const [paused, setPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const offsets = useRef<number[]>(texts.map(() => 0));
  const halfWidths = useRef<number[]>(texts.map(() => 1));
  const isVisibleRef = useRef(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const measureWidths = () => {
      texts.forEach((_, idx) => {
        const el = trackRefs.current[idx];
        if (el) {
          halfWidths.current[idx] = el.scrollWidth / 2 || 1;
        }
      });
    };

    measureWidths();
    window.addEventListener("resize", measureWidths, { passive: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!paused && isVisibleRef.current) {
        texts.forEach((_, idx) => {
          const el = trackRefs.current[idx];
          if (!el) return;
          const dir = idx % 2 === 0 ? -1 : 1;
          const halfWidth = halfWidths.current[idx] || 1;
          offsets.current[idx] += dir * velocity * dt;

          if (offsets.current[idx] <= -halfWidth) {
            offsets.current[idx] += halfWidth;
          } else if (offsets.current[idx] >= 0) {
            offsets.current[idx] -= halfWidth;
          }

          el.style.transform = `translate3d(${offsets.current[idx]}px, 0, 0)`;
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measureWidths);
      observer.disconnect();
    };
  }, [texts, velocity, paused]);

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => pauseOnHover && setPaused(true)}
      onMouseLeave={() => pauseOnHover && setPaused(false)}
      className={`relative w-full overflow-hidden py-5 select-none ${className}`}
      style={
        fadeEdges
          ? {
              maskImage:
                "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
            }
          : undefined
      }
    >
      <div className="space-y-2">
        {texts.map((text, idx) => {
          const isOutline = outlineAlternate && idx % 2 === 1;
          return (
            <div key={idx} className="overflow-hidden whitespace-nowrap">
              <div
                ref={(el) => {
                  trackRefs.current[idx] = el;
                }}
                className="inline-flex"
              >
                {[0, 1].map((dup) => (
                  <span
                    key={dup}
                    aria-hidden={dup === 1}
                    className="pr-8 font-heading text-xl font-extrabold uppercase tracking-[0.14em] sm:text-2xl md:text-3xl"
                    style={
                      isOutline
                        ? {
                            color: "transparent",
                            WebkitTextStroke: `1.25px ${color}`,
                          }
                        : { color }
                    }
                  >
                    {text}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
