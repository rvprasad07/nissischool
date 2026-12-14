"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";

export function DesktopCursor() {
  const pathname = usePathname();
  const isKids = pathname?.startsWith("/kids") ?? false;
  const [enabled, setEnabled] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isPointer, setIsPointer] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setEnabled(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!enabled || !dotRef.current || !ringRef.current) return;

    const dot = dotRef.current;
    const ring = ringRef.current;

    gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });

    const xDot = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const yDot = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const xRing = gsap.quickTo(ring, "x", { duration: 0.3, ease: "power3.out" });
    const yRing = gsap.quickTo(ring, "y", { duration: 0.3, ease: "power3.out" });

    let visible = false;

    const onMove = (e: MouseEvent) => {
      if (!visible) {
        visible = true;
        gsap.to([dot, ring], { opacity: 1, duration: 0.25 });
      }
      xDot(e.clientX);
      yDot(e.clientY);
      xRing(e.clientX);
      yRing(e.clientY);
    };

    const onOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        'a, button, [data-cursor="pointer"]'
      ) as HTMLElement | null;
      if (target) {
        setIsPointer(true);
        setHoverLabel(target.getAttribute("data-cursor-label"));
      } else {
        setIsPointer(false);
        setHoverLabel(null);
      }
    };

    const onLeave = () => {
      visible = false;
      gsap.to([dot, ring], { opacity: 0, duration: 0.2 });
    };

    const onClick = (e: MouseEvent) => {
      if (!isKids || !burstRef.current) return;
      const stars = burstRef.current.children;
      gsap.set(burstRef.current, { x: e.clientX, y: e.clientY, opacity: 1 });
      Array.from(stars).forEach((el, idx) => {
        const angle = (idx / stars.length) * Math.PI * 2;
        const dist = 28 + (idx % 2) * 14;
        gsap.fromTo(
          el,
          { x: 0, y: 0, scale: 0.5, opacity: 1 },
          {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist,
            scale: 1.15,
            opacity: 0,
            duration: 0.55,
            ease: "power2.out",
          }
        );
      });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("mousedown", onClick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("mousedown", onClick);
    };
  }, [enabled, isKids]);

  useEffect(() => {
    if (!enabled || !ringRef.current || !dotRef.current) return;
    gsap.to(ringRef.current, {
      scale: isPointer ? 1.65 : 1,
      duration: 0.22,
      ease: "power2.out",
    });
    gsap.to(dotRef.current, {
      scale: isPointer ? 0.55 : 1,
      duration: 0.22,
      ease: "power2.out",
    });
  }, [enabled, isPointer]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      {/* Trailing Ring */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center rounded-full border transition-colors duration-200 will-change-transform ${
          isKids
            ? "h-10 w-10 border-2 border-[#38BDF8] bg-[#FACC15]/15"
            : isPointer
            ? "h-10 w-10 border-[#D4A83C] bg-[#B92B27]/10"
            : "h-8 w-8 border-[#D4A83C]/65 bg-transparent"
        }`}
      >
        {hoverLabel && (
          <span className="text-[9px] font-bold uppercase tracking-wider text-[#2B1D12]">
            {hoverLabel}
          </span>
        )}
      </div>

      {/* Precision Dot */}
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 h-2 w-2 rounded-full will-change-transform ${
          isKids ? "bg-[#FB7185]" : "bg-[#B92B27]"
        }`}
      />

      {/* Kids Star Burst Pool (Desktop Only) */}
      <div
        ref={burstRef}
        className="fixed top-0 left-0 opacity-0 will-change-transform"
      >
        {["#FACC15", "#FB7185", "#34D399", "#38BDF8", "#FACC15", "#FB7185"].map(
          (color, i) => (
            <span
              key={i}
              style={{ backgroundColor: color }}
              className="absolute -top-1 -left-1 h-2.5 w-2.5 rounded-full will-change-transform"
            />
          )
        )}
      </div>
    </div>
  );
}
