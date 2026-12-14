"use client";

import React, { useEffect, useRef } from "react";
import { Film } from "lucide-react";

interface VideoSlotProps {
  slotNumber: 1 | 2 | 3;
  title: string;
  subtitle: string;
  badge?: string;
  videoSrc?: string;
  className?: string;
  children?: React.ReactNode;
}

export function VideoSlot({
  slotNumber,
  title,
  subtitle,
  badge,
  videoSrc,
  className = "min-h-screen w-full",
  children,
}: VideoSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Auto-pause video when scrolled out of view for 60fps performance
  useEffect(() => {
    if (!videoSrc || !containerRef.current || !videoRef.current) return;
    const videoEl = videoRef.current;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.08 }
    );

    io.observe(containerRef.current);
    return () => io.disconnect();
  }, [videoSrc]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#011638] text-white ${className}`}
    >
      {videoSrc ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
          src={videoSrc}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 25%, rgba(0, 165, 207, 0.25), transparent 45%), radial-gradient(circle at 80% 75%, rgba(237, 106, 90, 0.25), transparent 52%), linear-gradient(135deg, #011638 0%, #02204F 55%, #011638 100%)",
          }}
        >
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #FFFFFF 1px, transparent 1px), linear-gradient(to bottom, #FFFFFF 1px, transparent 1px)",
              backgroundSize: "52px 52px",
            }}
          />
        </div>
      )}

      {/* Prussian Blue Cinematic Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#011638]/92 via-[#011638]/65 to-[#011638]/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#011638]/92 via-transparent to-[#011638]/55" />

      {/* Content Layer */}
      <div className="relative z-10 flex min-h-inherit h-full w-full flex-col justify-between">
        {children ? (
          children
        ) : (
          <div className="flex h-full flex-col justify-between p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="glass-dark inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold tracking-wide text-[#FAF6EE]">
                <Film className="h-3.5 w-3.5 text-[#D4A83C]" />
                <span>
                  Slot {slotNumber} — {title}
                </span>
              </span>
              {badge && (
                <span className="glass-dark rounded-full px-3 py-1 text-xs font-medium text-white/90">
                  {badge}
                </span>
              )}
            </div>
            <div className="mt-auto pt-12">
              <h3 className="text-2xl font-bold text-white sm:text-3xl">
                {title}
              </h3>
              <p className="mt-2 max-w-xl text-sm text-white/80">{subtitle}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
