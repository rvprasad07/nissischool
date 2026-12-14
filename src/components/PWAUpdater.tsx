"use client";

import React, { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";

export function PWAUpdater() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [updateReady, setUpdateReady] = useState(false);
  const [updating, setUpdating] = useState(false);
  const reloadingRef = useRef(false);
  const hadControllerRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    hadControllerRef.current = Boolean(navigator.serviceWorker.controller);

    const handleWaiting = (worker: ServiceWorker | null | undefined) => {
      if (!worker) return;
      setWaitingWorker(worker);
      setUpdateReady(true);
    };

    const watchRegistration = (reg: ServiceWorkerRegistration) => {
      if (reg.waiting && navigator.serviceWorker.controller) {
        handleWaiting(reg.waiting);
      }

      reg.addEventListener("updatefound", () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (
            installing.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            handleWaiting(reg.waiting ?? installing);
          }
        });
      });
    };

    const checkForUpdate = async () => {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        if (!reg) return;
        watchRegistration(reg);
        await reg.update();
      } catch {
        // Ignore transient network errors during update checks
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void checkForUpdate();
      }
    };

    const handleControllerChange = () => {
      if (!hadControllerRef.current) {
        hadControllerRef.current = true;
        return;
      }
      if (reloadingRef.current) return;
      reloadingRef.current = true;
      window.location.reload();
    };

    void checkForUpdate();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        handleControllerChange
      );
    };
  }, []);

  const handleUpdateNow = () => {
    setUpdating(true);
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
      // Fallback reload if controllerchange does not fire promptly
      window.setTimeout(() => {
        if (!reloadingRef.current) {
          reloadingRef.current = true;
          window.location.reload();
        }
      }, 1200);
      return;
    }
    if (!reloadingRef.current) {
      reloadingRef.current = true;
      window.location.reload();
    }
  };

  if (!updateReady) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-4 right-4 z-[60] sm:left-auto sm:right-6 md:bottom-6"
    >
      <div className="glass-dark flex items-center justify-between gap-4 rounded-2xl border border-[#00A5CF]/45 px-4 py-3 text-white shadow-xl">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#00A5CF]/20 text-[#00A5CF]">
            <RefreshCw className={`h-4 w-4 ${updating ? "animate-spin" : ""}`} />
          </span>
          <p className="text-xs font-semibold sm:text-sm">
            New version of Nissi OS is ready
          </p>
        </div>
        <button
          type="button"
          onClick={handleUpdateNow}
          disabled={updating}
          data-cursor="pointer"
          className="shrink-0 rounded-full bg-[#ED6A5A] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#DC5646] disabled:opacity-70"
        >
          {updating ? "Updating..." : "Update Now"}
        </button>
      </div>
    </div>
  );
}
