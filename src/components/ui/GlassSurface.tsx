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
      className={`relative overflow-hidden rounded-full border border-[#00A5CF]/40 bg-[#011638]/55 shadow-lg ${
        allowRefraction ? "backdrop-blur-md" : "backdrop-blur-xs"
      } ${className}`}
    >
      {allowRefraction && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#00A5CF]/15 via-transparent to-[#FFD5C2]/15"
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
