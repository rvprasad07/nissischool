"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  BookOpen,
  ShieldCheck,
  Info,
  Images,
  Sparkles,
  LogIn,
} from "lucide-react";

interface DockItem {
  id: string;
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DOCK_ITEMS: DockItem[] = [
  { id: "home", href: "/", label: "Home", shortLabel: "Home", icon: Home },
  { id: "academics", href: "/#academics", label: "Academics", shortLabel: "Study", icon: BookOpen },
  { id: "ncc", href: "/#ncc", label: "NCC", shortLabel: "NCC", icon: ShieldCheck },
  { id: "about", href: "/#about", label: "About", shortLabel: "About", icon: Info },
  { id: "gallery", href: "/#gallery", label: "Gallery", shortLabel: "Photos", icon: Images },
  { id: "kids", href: "/kids", label: "Kids Zone", shortLabel: "Kids", icon: Sparkles },
  { id: "login", href: "/login", label: "Portal Login", shortLabel: "Login", icon: LogIn },
];

export function FloatingDock() {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState<string>("home");

  // Sync active pill with route changes (/kids, /login, etc.)
  useEffect(() => {
    if (pathname === "/kids") {
      setActiveId("kids");
      return;
    }
    if (pathname === "/login") {
      setActiveId("login");
      return;
    }
    if (pathname === "/") {
      const hash = typeof window !== "undefined" ? window.location.hash.replace("#", "") : "";
      if (hash && ["academics", "ncc", "about", "gallery"].includes(hash)) {
        setActiveId(hash);
      } else {
        setActiveId("home");
      }
    } else {
      setActiveId("");
    }
  }, [pathname]);

  // Track visible homepage section on scroll so the mobile pill toggles automatically
  useEffect(() => {
    if (pathname !== "/" || typeof window === "undefined") return;

    const sectionIds = ["academics", "ncc", "about", "gallery"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    const onScroll = () => {
      if (window.scrollY < 220) {
        setActiveId("home");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="fixed bottom-4 left-1/2 z-50 w-max max-w-[94vw] -translate-x-1/2 md:hidden"
    >
      <div className="flex items-center gap-0.5 rounded-full border border-[#00A5CF]/35 bg-white/90 px-2 py-1.5 shadow-2xl backdrop-blur-lg">
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeId === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              aria-label={item.label}
              onClick={() => setActiveId(item.id)}
              className={`flex flex-col items-center justify-center rounded-full px-2 py-1 transition-all duration-200 active:scale-95 ${
                active
                  ? "bg-[#ED6A5A] text-white shadow-xs"
                  : "text-[#011638] hover:bg-[#FFD5C2]/40"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="mt-0.5 text-[9px] font-bold leading-none">
                {item.shortLabel}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
