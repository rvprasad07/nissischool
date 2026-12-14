"use client";

import React, { useEffect, useState } from "react";

interface GlassSurfaceProps {
  refraction?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function GlassSurface({
  refraction = true,
  className = "",
  children,
}: GlassSurfaceProps) {
  const [allowRefraction, setAllowRefraction] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const update = () => {
      setAllowRefraction(refraction && window.innerWidth >= 768);
    };
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, [refraction]);

  return (
    <div
      className={`relative overflow-hidden rounded-full border border-white/25 bg-[#2B1D12]/45 shadow-lg ${
        allowRefraction ? "backdrop-blur-md" : "backdrop-blur-xs"
      } ${className}`}
    >
      {allowRefraction && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/10 via-transparent to-[#D4A83C]/15"
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
