"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, CheckCircle2, Sparkles, Shield } from "lucide-react";
import { usePwaInstall } from "./Providers";

export function SiteHeader() {
  const pathname = usePathname();
  const { isInstalled, promptInstall } = usePwaInstall();
  const [installFeedback, setInstallFeedback] = useState<string | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  const handleInstall = async () => {
    const result = await promptInstall();
    if (result === "unavailable") {
      setInstallFeedback("Open in Android Chrome menu (⋮) → Install app");
      setTimeout(() => setInstallFeedback(null), 4000);
    }
  };

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/#academics", label: "Academics" },
    { href: "/#ncc", label: "NCC" },
    { href: "/#about", label: "About" },
    { href: "/#gallery", label: "Gallery" },
    { href: "/login", label: "Portal Login" },
    { href: "/kids", label: "Kids Zone", highlight: true },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#00A5CF]/25 bg-white/80 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6 md:py-3 lg:px-8">
        {/* Brand */}
        <Link href="/" data-cursor="pointer" className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#00A5CF]/40 bg-white md:h-10 md:w-10">
            {logoFailed ? (
              <Shield className="h-5 w-5 text-[#00A5CF]" />
            ) : (
              <img
                src="/images/nissi-logo.png"
                alt="Nissi School Crest"
                onError={() => setLogoFailed(true)}
                className="h-full w-full rounded-full object-cover"
              />
            )}
          </div>
          <div>
            <span className="block text-sm font-extrabold tracking-tight text-[#011638] sm:text-base md:text-lg">
              Nissi School
            </span>
            <span className="hidden text-[11px] font-semibold text-[#4A5B75] md:block">
              Pakala • Tirupati Dt.
            </span>
          </div>
        </Link>

        {/* Desktop & Tablet Nav (>= 768px) */}
        <nav className="hidden items-center gap-4 md:flex lg:gap-5">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                data-cursor="pointer"
                className={`text-xs font-semibold transition-colors lg:text-sm ${
                  item.highlight
                    ? "inline-flex items-center gap-1.5 rounded-full border border-[#00A5CF]/40 bg-[#00A5CF]/10 px-3 py-1.5 text-[#011638] hover:bg-[#00A5CF]/20"
                    : active
                    ? "text-[#ED6A5A]"
                    : "text-[#4A5B75] hover:text-[#00A5CF]"
                }`}
              >
                {item.highlight && <Sparkles className="h-3.5 w-3.5 text-[#00A5CF]" />}
                {item.label}
              </Link>
            );
          })}

          {isInstalled ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00A5CF]/30 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#4A5B75]">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              App Installed
            </span>
          ) : (
            <button
              type="button"
              onClick={handleInstall}
              data-cursor="pointer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ED6A5A] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-transform hover:scale-[1.02] hover:bg-[#DC5646] active:scale-[0.98]"
            >
              <Download className="h-3.5 w-3.5 text-white" />
              Install App
            </button>
          )}
        </nav>

        {/* Mobile Slim Action (< 768px) */}
        <div className="flex items-center md:hidden">
          {isInstalled ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#00A5CF]/30 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-[#4A5B75]">
              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
              Installed
            </span>
          ) : (
            <button
              type="button"
              onClick={handleInstall}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#ED6A5A] px-3 py-1.5 text-xs font-bold text-white shadow-xs"
            >
              <Download className="h-3.5 w-3.5" />
              Install App
            </button>
          )}
        </div>
      </div>

      {/* Android Install Tip Banner */}
      {installFeedback && (
        <div className="border-t border-[#00A5CF]/30 bg-[#011638] px-4 py-2 text-center text-xs font-medium text-white">
          {installFeedback}
        </div>
      )}
    </header>
  );
}
