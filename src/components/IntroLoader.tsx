'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SkipForward } from 'lucide-react';
import AnimatedSchoolBus from './loader/AnimatedSchoolBus';
import { NissiSchoolGateBack, NissiSchoolGateFront } from './loader/NissiSchoolGate';
import './loader/IntroLoader.css';

gsap.registerPlugin(ScrollTrigger);

type LoaderStage = 'bus' | 'tagline' | 'exiting' | 'done';

const TAGLINE_TEXT = 'Preparing Your Child for Tomorrow';

let hasPlayedThisLoad = false;

export function IntroLoader() {
  const [stage, setStage] = useState<LoaderStage>(() =>
    hasPlayedThisLoad ? 'done' : 'bus'
  );
  const [progress, setProgress] = useState(0);
  const [gateOpen, setGateOpen] = useState(false);
  const [busEntering, setBusEntering] = useState(false);
  const [typedCount, setTypedCount] = useState(0);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const busStageRef = useRef<HTMLDivElement | null>(null);
  const busCorridorRef = useRef<HTMLDivElement | null>(null);
  const busWrapperRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const trackLineRef = useRef<HTMLDivElement | null>(null);
  const textZoomRef = useRef<HTMLDivElement | null>(null);
  const underlineRef = useRef<HTMLDivElement | null>(null);

  const finishCleanup = useCallback(() => {
    hasPlayedThisLoad = true;
    if (typeof document !== 'undefined') {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    setStage('done');
    window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 50);
  }, []);

  const triggerExit = useCallback(() => {
    setStage((prev) => (prev === 'done' || prev === 'exiting' ? prev : 'exiting'));
  }, []);

  // Lock scroll while loader is active; always restore on unmount
  useEffect(() => {
    if (stage === 'done') return undefined;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [stage]);

  // Global hard safety fallback timer so loader can NEVER get stuck
  useEffect(() => {
    if (stage === 'done') return undefined;
    const hardTimer = window.setTimeout(() => {
      finishCleanup();
    }, 5500);
    return () => window.clearTimeout(hardTimer);
  }, [stage, finishCleanup]);

  // STAGE 1 ("bus"): Drive 0% -> 100%, enter gate, then advance -> "tagline"
  useEffect(() => {
    if (stage !== 'bus') return undefined;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduceMotion) {
      setProgress(100);
      setGateOpen(true);
      const t = window.setTimeout(() => setStage('tagline'), 100);
      return () => window.clearTimeout(t);
    }

    const corridor = busCorridorRef.current;
    const busEl = busWrapperRef.current;
    const fillEl = progressFillRef.current;
    const trackEl = trackLineRef.current;
    const stageEl = busStageRef.current;

    if (!corridor || !busEl || !fillEl || !trackEl || !stageEl) {
      const t = window.setTimeout(() => setStage('tagline'), 100);
      return () => window.clearTimeout(t);
    }

    let advanceTimer: number | null = null;
    const corridorWidth = corridor.clientWidth;
    const busWidth = busEl.clientWidth || 120;
    const stopBeforeGateX = Math.max(24, corridorWidth - busWidth - 88);
    const insideGateX = corridorWidth + 24;

    const proxy = { p: 0 };
    let opened = false;

    gsap.set(busEl, { x: 0 });
    gsap.set(fillEl, { scaleX: 0, transformOrigin: 'left center', opacity: 1 });
    gsap.set(trackEl, { opacity: 1 });
    gsap.set(stageEl, { opacity: 1, scale: 1 });

    const tl = gsap.timeline({
      onComplete: () => {
        advanceTimer = window.setTimeout(() => {
          setStage('tagline');
        }, 80);
      },
    });

    tl.to(proxy, {
      p: 1,
      duration: 1.45,
      ease: 'power2.inOut',
      onUpdate: () => {
        const val = proxy.p;
        setProgress(Math.round(val * 100));
        gsap.set(busEl, { x: val * stopBeforeGateX });
        gsap.set(fillEl, { scaleX: val });
        if (!opened && val >= 0.65) {
          opened = true;
          setGateOpen(true);
        }
      },
    });

    tl.call(() => {
      setBusEntering(true);
      setGateOpen(true);
    });

    tl.to(
      fillEl,
      {
        scaleX: 0,
        transformOrigin: 'right center',
        opacity: 0,
        duration: 0.28,
        ease: 'power3.in',
      },
      'enter'
    );

    tl.to(
      trackEl,
      {
        opacity: 0,
        duration: 0.24,
        ease: 'power2.out',
      },
      'enter+=0.04'
    );

    tl.to(
      busEl,
      {
        x: insideGateX,
        duration: 0.48,
        ease: 'power2.in',
      },
      'enter'
    );

    tl.to(stageEl, {
      opacity: 0,
      scale: 1.03,
      duration: 0.22,
      ease: 'power2.inOut',
    });

    return () => {
      tl.kill();
      if (advanceTimer) window.clearTimeout(advanceTimer);
    };
  }, [stage]);

  // STAGE 2 ("tagline"): Crisp typewriter + upward glide + underline sweep, then directly enter website
  useEffect(() => {
    if (stage !== 'tagline') return undefined;

    setTypedCount(0);
    const textEl = textZoomRef.current;
    const lineEl = underlineRef.current;

    if (textEl) {
      gsap.fromTo(
        textEl,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' }
      );
    }

    if (lineEl) {
      gsap.fromTo(
        lineEl,
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.9, ease: 'power2.out' }
      );
    }

    let current = 0;
    const interval = window.setInterval(() => {
      current += 1;
      setTypedCount(current);
      if (current >= TAGLINE_TEXT.length) {
        window.clearInterval(interval);
        window.setTimeout(() => {
          setStage((prev) => (prev === 'tagline' ? 'exiting' : prev));
        }, 180);
      }
    }, 26);

    const fallbackTimer = window.setTimeout(() => {
      setStage((prev) => (prev === 'tagline' ? 'exiting' : prev));
    }, 1500);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(fallbackTimer);
    };
  }, [stage]);

  // STAGE 3 ("exiting"): Fast 0.35s curtain-out -> "done"
  useEffect(() => {
    if (stage !== 'exiting') return undefined;

    const overlayEl = overlayRef.current;
    const textEl = textZoomRef.current;

    if (!overlayEl) {
      finishCleanup();
      return undefined;
    }

    const tl = gsap.timeline({
      onComplete: finishCleanup,
    });

    if (textEl) {
      tl.to(
        textEl,
        {
          y: -16,
          scale: 1.06,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
        },
        0
      );
    }

    tl.to(
      overlayEl,
      {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.inOut',
      },
      0
    );

    return () => {
      tl.kill();
    };
  }, [stage, finishCleanup]);

  if (stage === 'done') return null;

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label="Nissi School entrance animation"
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#011638] text-[#FFFFFF] ${
        stage === 'exiting' ? 'pointer-events-none' : ''
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 58% at 50% 52%, rgba(0, 165, 207, 0.22) 0%, rgba(237, 106, 90, 0.14) 45%, rgba(1, 22, 56, 1) 100%)',
        }}
      />

      {stage !== 'exiting' && (
        <button
          type="button"
          onClick={triggerExit}
          className="fixed top-5 right-5 z-40 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-[#FFD5C2] transition-colors hover:bg-[#00A5CF]/20 hover:text-white whitespace-nowrap cursor-pointer"
        >
          <span>Skip intro</span>
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}

      {/* STAGE 1: Bus driving to Nissi School Gate */}
      {stage === 'bus' && (
        <div
          ref={busStageRef}
          className="relative z-10 w-full max-w-4xl px-4 sm:px-10 will-change-transform"
        >
          <div className="mb-8 flex items-end justify-end px-1 sm:mb-10">
            <p className="text-xs font-bold tabular-nums text-[#00A5CF] sm:text-sm">
              {progress}%
            </p>
          </div>

          <div className="relative h-[168px] w-full sm:h-[224px]">
            <div
              ref={trackLineRef}
              className="absolute bottom-[30px] left-0 right-[68px] z-10 sm:bottom-[42px] sm:right-[108px]"
            >
              <div className="relative h-[4px] w-full overflow-hidden rounded-full bg-white/15">
                <div
                  ref={progressFillRef}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#ED6A5A] via-[#FFD5C2] to-[#00A5CF] shadow-[0_0_16px_rgba(0,165,207,0.65)] will-change-transform"
                />
              </div>
              <div className="mt-2 h-px w-full border-b border-dashed border-[#00A5CF]/40" />
            </div>

            <div className="absolute right-0 bottom-[22px] z-10 h-[130px] w-[142px] sm:bottom-[30px] sm:h-[190px] sm:w-[210px]">
              <NissiSchoolGateBack
                isOpen={gateOpen}
                isBusEntering={busEntering}
              />
            </div>

            <div
              ref={busCorridorRef}
              className="absolute inset-y-0 left-0 right-[18px] z-20 overflow-hidden sm:right-[30px]"
            >
              <div
                ref={busWrapperRef}
                className="absolute bottom-[28px] left-0 w-[104px] will-change-transform sm:bottom-[40px] sm:w-[152px]"
              >
                <AnimatedSchoolBus
                  isDriving={true}
                  isEnteringGate={busEntering}
                />
              </div>
            </div>

            <div className="pointer-events-none absolute right-0 bottom-[22px] z-30 h-[130px] w-[142px] sm:bottom-[30px] sm:h-[190px] sm:w-[210px]">
              <NissiSchoolGateFront isBusEntering={busEntering} />
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2 & 3: Typewriter + Glide Tagline Transition */}
      {(stage === 'tagline' || stage === 'exiting') && (
        <div
          ref={textZoomRef}
          className="relative z-20 flex w-full max-w-4xl flex-col items-center justify-center px-5 text-center sm:px-10 will-change-transform"
        >
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#00A5CF]/40 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD5C2] sm:text-xs">
            Nissi School • Pakala
          </span>

          <h1 className="min-h-[3.5rem] text-2xl font-extrabold leading-tight tracking-tight text-white sm:min-h-[4.5rem] sm:text-5xl md:text-6xl">
            <span>{TAGLINE_TEXT.slice(0, typedCount)}</span>
            <span
              aria-hidden="true"
              className="ml-1 inline-block h-[0.9em] w-[3px] translate-y-1 animate-pulse rounded-full bg-[#00A5CF]"
            />
          </h1>

          <div
            ref={underlineRef}
            className="mt-4 h-1 w-40 rounded-full bg-gradient-to-r from-[#ED6A5A] via-[#FFD5C2] to-[#00A5CF] sm:w-64 will-change-transform"
          />
        </div>
      )}
    </div>
  );
}
