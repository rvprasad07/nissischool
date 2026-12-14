"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { DropInImage } from "@/components/DropInImage";

export interface MasonryItem {
  id: string;
  src: string;
  title: string;
  category: string;
  caption?: string;
  aspect?: "portrait" | "landscape" | "square";
}

interface MasonryProps {
  items: MasonryItem[];
  hoverEffect?: "zoom" | "none";
  captions?: "hover" | "always" | "none";
  lightbox?: boolean;
  draggable?: boolean;
  focusOnHover?: boolean;
  columnWidth?: number;
  gap?: number;
  radius?: number;
}

export function Masonry({
  items,
  hoverEffect = "zoom",
  captions = "hover",
  lightbox = true,
  focusOnHover = true,
  columnWidth = 280,
  gap = 16,
  radius = 16,
}: MasonryProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activeItem = useMemo(
    () => (activeIndex !== null ? items[activeIndex] ?? null : null),
    [activeIndex, items]
  );

  const goPrev = () => {
    if (activeIndex === null) return;
    setActiveIndex((activeIndex - 1 + items.length) % items.length);
  };

  const goNext = () => {
    if (activeIndex === null) return;
    setActiveIndex((activeIndex + 1) % items.length);
  };

  return (
    <>
      <div
        style={{
          columnWidth: `${columnWidth}px`,
          columnGap: `${gap}px`,
        }}
        className="w-full"
      >
        {items.map((item, idx) => {
          const dimmed =
            focusOnHover && hoveredId !== null && hoveredId !== item.id;
          const heightClass =
            item.aspect === "portrait"
              ? "aspect-[3/4]"
              : item.aspect === "square"
              ? "aspect-square"
              : "aspect-[4/3]";

          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: dimmed ? 0.55 : 1, y: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                borderRadius: `${radius}px`,
                marginBottom: `${gap}px`,
              }}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => lightbox && setActiveIndex(idx)}
              data-cursor="pointer"
              className={`group relative break-inside-avoid overflow-hidden border border-[#D4A83C]/30 bg-white shadow-sm transition-opacity duration-200 ${
                lightbox ? "cursor-pointer" : ""
              }`}
            >
              <div className={`w-full overflow-hidden ${heightClass}`}>
                <DropInImage
                  src={item.src}
                  alt={item.title}
                  fallbackTitle={item.title}
                  fallbackSubtitle={item.category}
                  imgClassName={`h-full w-full object-cover ${
                    hoverEffect === "zoom"
                      ? "transition-transform duration-500 group-hover:scale-105"
                      : ""
                  }`}
                />
              </div>

              {captions !== "none" && (
                <div
                  className={`absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-[#2B1D12]/90 via-[#2B1D12]/50 to-transparent p-4 transition-opacity duration-200 ${
                    captions === "hover"
                      ? "opacity-0 group-hover:opacity-100"
                      : "opacity-100"
                  }`}
                >
                  <div>
                    <span className="glass-dark inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold text-[#D4A83C]">
                      {item.category}
                    </span>
                    <h3 className="mt-1 text-sm font-bold text-white">
                      {item.title}
                    </h3>
                  </div>
                  {lightbox && (
                    <span className="glass-dark flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  )}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1D12]/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-light relative w-full max-w-3xl overflow-hidden rounded-3xl bg-white p-3 sm:p-4"
            >
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close photo"
                className="absolute right-6 top-6 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#2B1D12]/85 text-white hover:bg-[#B92B27]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-video w-full overflow-hidden rounded-2xl">
                <DropInImage
                  src={activeItem.src}
                  alt={activeItem.title}
                  fallbackTitle={activeItem.title}
                  fallbackSubtitle={activeItem.caption || activeItem.category}
                />

                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#2B1D12]/80 p-2 text-white hover:bg-[#B92B27]"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#2B1D12]/80 p-2 text-white hover:bg-[#B92B27]"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-3 sm:p-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#B92B27]">
                  {activeItem.category}
                </span>
                <h3 className="mt-1 text-lg font-extrabold text-[#2B1D12]">
                  {activeItem.title}
                </h3>
                {activeItem.caption && (
                  <p className="mt-1 text-sm text-[#6B5847]">
                    {activeItem.caption}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
