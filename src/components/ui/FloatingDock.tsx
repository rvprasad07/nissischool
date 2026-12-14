"use client";

import React from "react";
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
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DOCK_ITEMS: DockItem[] = [
  { href: "/", label: "Home", shortLabel: "Home", icon: Home },
  { href: "/#academics", label: "Academics", shortLabel: "Study", icon: BookOpen },
  { href: "/#ncc", label: "NCC", shortLabel: "NCC", icon: ShieldCheck },
  { href: "/#about", label: "About", shortLabel: "About", icon: Info },
  { href: "/#gallery", label: "Gallery", shortLabel: "Photos", icon: Images },
  { href: "/kids", label: "Kids Zone", shortLabel: "Kids", icon: Sparkles },
  { href: "/login", label: "Portal Login", shortLabel: "Login", icon: LogIn },
];

export function FloatingDock() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="fixed bottom-4 left-1/2 z-50 w-max max-w-[94vw] -translate-x-1/2 md:hidden"
    >
      <div className="flex items-center gap-0.5 rounded-full border border-[#D4A83C]/40 bg-[#FAF6EE]/85 px-2 py-1.5 shadow-2xl backdrop-blur-lg">
        {DOCK_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              aria-label={item.label}
              className={`flex flex-col items-center justify-center rounded-full px-2 py-1 transition-transform active:scale-95 ${
                active
                  ? "bg-[#B92B27] text-white shadow-xs"
                  : "text-[#2B1D12] hover:bg-white/70"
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
