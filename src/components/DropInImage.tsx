"use client";

import React, { useState } from "react";
import { ImageIcon } from "lucide-react";

interface DropInImageProps {
  src: string;
  alt: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  className?: string;
  imgClassName?: string;
}

export function DropInImage({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  className = "",
  imgClassName = "h-full w-full object-cover",
}: DropInImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#2B1D12] via-[#3E2A1B] to-[#6B211E] p-4 text-center text-[#FAF6EE] ${className}`}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4A83C]/40 bg-white/10">
          <ImageIcon className="h-5 w-5 text-[#D4A83C]" />
        </div>
        {fallbackTitle && (
          <p className="mt-2.5 text-xs font-bold tracking-wide text-white">
            {fallbackTitle}
          </p>
        )}
        {fallbackSubtitle && (
          <p className="mt-1 text-[11px] text-white/70">{fallbackSubtitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`${imgClassName} ${className}`}
      loading="lazy"
    />
  );
}
