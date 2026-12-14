'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SkipForward } from 'lucide-react';
import AnimatedSchoolBus from './loader/AnimatedSchoolBus';
import { NissiSchoolGateBack, NissiSchoolGateFront } from './loader/NissiSchoolGate';
import MaskedHeading from './loader/MaskedHeading';
import './loader/IntroLoader.css';

gsap.registerPlugin(ScrollTrigger);

type LoaderStage = 'bus' | 'tagline' | 'exiting' | 'done';

let hasPlayedThisLoad = false;

export function IntroLoader() {
  const [stage, setStage] = useState<LoaderStage>(() =>
    hasPlayedThisLoad ? 'done' : 'bus'
  );
  const [progress, setProgress] = useState(0);
  const [gateOpen, setGateOpen] = useState(false);
  const [busEntering, setBusEntering] = useState(false);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const busStageRef = useRef<HTMLDivElement | null>(null);
  const busCorridorRef = useRef<HTMLDivElement | null>(null);
  const busWrapperRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const trackLineRef = useRef<HTMLDivElement | null>(null);
  const textZoomRef = useRef<HTMLDivElement | null>(null);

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
    }, 9500);
    return () => window.clearTimeout(hardTimer);
  }, [stage, finishCleanup]);

  // STAGE 1 ("bus"): Drive 0% -> 100%, enter gate, then wait 250ms -> "tagline"
  useEffect(() => {
    if (stage !== 'bus') return undefined;

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduceMotion) {
      setProgress(100);
      setGateOpen(true);
      const t = window.setTimeout(() => setStage('tagline'), 250);
      return () => window.clearTimeout(t);
    }

    const corridor = busCorridorRef.current;
    const busEl = busWrapperRef.current;
    const fillEl = progressFillRef.current;
    const trackEl = trackLineRef.current;
    const stageEl = busStageRef.current;

    if (!corridor || !busEl || !fillEl || !trackEl || !stageEl) {
      const t = window.setTimeout(() => setStage('tagline'), 250);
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
        }, 250);
      },
    });

    tl.to(proxy, {
      p: 1,
      duration: 1.9,
      ease: 'power2.inOut',
      onUpdate: () => {
        const val = proxy.p;
        setProgress(Math.round(val * 100));
        gsap.set(busEl, { x: val * stopBeforeGateX });
        gsap.set(fillEl, { scaleX: val });
        if (!opened && val >= 0.68) {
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
        duration: 0.36,
        ease: 'power3.in',
      },
      'enter'
    );

    tl.to(
      trackEl,
      {
        opacity: 0,
        duration: 0.32,
        ease: 'power2.out',
      },
      'enter+=0.06'
    );

    tl.to(
      busEl,
      {
        x: insideGateX,
        duration: 0.65,
        ease: 'power2.in',
      },
      'enter'
    );

    tl.to(stageEl, {
      opacity: 0,
      scale: 1.03,
      duration: 0.28,
      ease: 'power2.inOut',
    });

    return () => {
      tl.kill();
      if (advanceTimer) window.clearTimeout(advanceTimer);
    };
  }, [stage]);

  // STAGE 2 ("tagline"): Hold completed text ~1.6s then advance to "exiting"
  useEffect(() => {
    if (stage !== 'tagline') return undefined;

    // Fallback timer in case MaskedHeading reveal callback is skipped
    const fallbackTimer = window.setTimeout(() => {
      setStage('exiting');
    }, 2900);

    return () => window.clearTimeout(fallbackTimer);
  }, [stage]);

  const handleTaglineRevealed = useCallback(() => {
    window.setTimeout(() => {
      setStage((prev) => (prev === 'tagline' ? 'exiting' : prev));
    }, 1600);
  }, []);

  // STAGE 3 ("exiting"): Smooth 0.5s curtain-out then -> "done"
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
          scale: 1.15,
          opacity: 0,
          duration: 0.42,
          ease: 'power2.in',
        },
        0
      );
    }

    tl.to(
      overlayEl,
      {
        opacity: 0,
        duration: 0.5,
        ease: 'power3.inOut',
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
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#1A120A] text-[#FAF6EE] ${
        stage === 'exiting' ? 'pointer-events-none' : ''
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 56% at 50% 52%, rgba(212, 168, 60, 0.14) 0%, rgba(185, 43, 39, 0.08) 44%, rgba(26, 18, 10, 1) 100%)',
        }}
      />

      {stage !== 'exiting' && (
        <button
          type="button"
          onClick={triggerExit}
          className="fixed top-5 right-5 z-40 inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-[#D6C7AE] transition-colors hover:bg-[#D4A83C]/15 hover:text-[#FAF6EE] whitespace-nowrap cursor-pointer"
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
            <p className="text-xs font-semibold tabular-nums text-[#D4A83C] sm:text-sm">
              {progress}%
            </p>
          </div>

          <div className="relative h-[168px] w-full sm:h-[224px]">
            <div
              ref={trackLineRef}
              className="absolute bottom-[30px] left-0 right-[68px] z-10 sm:bottom-[42px] sm:right-[108px]"
            >
              <div className="relative h-[4px] w-full overflow-hidden rounded-full bg-[#362718]">
                <div
                  ref={progressFillRef}
                  className="h-full w-full rounded-full bg-gradient-to-r from-[#B92B27] via-[#D49424] to-[#F2D87C] shadow-[0_0_16px_rgba(212,168,60,0.55)] will-change-transform"
                />
              </div>
              <div className="mt-2 h-px w-full border-b border-dashed border-[#574129]/70" />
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

      {/* STAGE 2 & 3: MaskedHeading ("Preparing Your Child for Tomorrow") */}
      {(stage === 'tagline' || stage === 'exiting') && (
        <div
          ref={textZoomRef}
          className="relative z-20 flex w-full max-w-6xl flex-col items-center justify-center px-4 sm:px-12 will-change-transform"
          style={{ transformOrigin: '50% 50%' }}
        >
          <MaskedHeading
            text="Preparing Your Child for Tomorrow"
            tag="h1"
            mediaType="image"
            src="/images/nissi-masked-bg.jpg"
            fillScale={1.3}
            parallax={24}
            drift={16}
            brightness={1.15}
            saturation={1.2}
            reveal="scale"
            trigger="mount"
            duration={0.95}
            stagger={0.055}
            spotlight
            spotlightRadius={260}
            outline
            outlineColor="rgba(212, 168, 60, 0.55)"
            outlineWidth={1.2}
            align="center"
            weight={800}
            tracking={-0.03}
            lineHeight={1.08}
            textScale={0.082}
            className="select-none"
            onRevealComplete={handleTaglineRevealed}
          />
        </div>
      )}
    </div>
  );
}
