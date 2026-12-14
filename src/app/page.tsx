"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Cpu,
  Download,
  HeartHandshake,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Trophy,
  X,
  FileText,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { VideoSlot } from "@/components/VideoSlot";
import { DropInImage } from "@/components/DropInImage";
import { usePwaInstall } from "@/components/Providers";
import { siteConfig, AcademicStageKey } from "@/lib/siteConfig";
import {
  supabase,
  SiteContentData,
  SiteMediaRow,
  BrochureItem,
  CustomSectionItem,
} from "@/lib/supabase";
import { GlassSurface } from "@/components/ui/GlassSurface";
import { Magnet } from "@/components/ui/Magnet";
import { StarBorder } from "@/components/ui/StarBorder";
import { ScrollVelocity } from "@/components/ui/ScrollVelocity";
import { AnimatedContent } from "@/components/ui/AnimatedContent";
import { RubberSegment } from "@/components/ui/RubberSegment";
import { Masonry, MasonryItem } from "@/components/ui/Masonry";

const TRUST_ICON_MAP = {
  star: Star,
  book: BookOpen,
  shield: ShieldCheck,
  cpu: Cpu,
};

const GOAL_ICON_MAP = {
  sparkles: Sparkles,
  cpu: Cpu,
  trophy: Trophy,
  heart: HeartHandshake,
};

type GalleryCategory = "All" | "Campus" | "Classrooms" | "NCC" | "Sports" | "Events";

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  const [activeStage, setActiveStage] = useState<AcademicStageKey>("kindergarten");
  const [installNote, setInstallNote] = useState<string | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<GalleryCategory>("All");
  const [liveContent, setLiveContent] = useState<SiteContentData | null>(null);
  const [liveMedia, setLiveMedia] = useState<SiteMediaRow[]>([]);
  const [activeBrochure, setActiveBrochure] = useState<BrochureItem | null>(null);

  useEffect(() => {
    const fetchLive = async () => {
      try {
        const [contentRes, mediaRes] = await Promise.all([
          supabase.from("site_content").select("*").eq("id", "main").maybeSingle(),
          supabase.from("site_media").select("*").order("created_at", { ascending: false }),
        ]);
        if (contentRes.data) setLiveContent(contentRes.data as SiteContentData);
        if (mediaRes.data) setLiveMedia(mediaRes.data as SiteMediaRow[]);
      } catch {
        // Fallback silently to siteConfig defaults
      }
    };
    void fetchLive();
  }, []);

  const mergedGallery = useMemo<MasonryItem[]>(() => {
    const baseGallery: MasonryItem[] = liveContent?.gallery_items
      ? liveContent.gallery_items.map((g) => ({
          id: g.id,
          src: g.src,
          title: g.title,
          category: g.category,
          caption: g.caption,
          aspect: g.aspect || "landscape",
        }))
      : siteConfig.gallery.photos;

    const uploaded: MasonryItem[] = liveMedia
      .filter((m) => m.section === "gallery")
      .map((m) => ({
        id: m.id,
        src: m.image_url,
        title: m.title,
        category: m.category || "Campus",
        caption: m.caption || "",
        aspect: "landscape",
      }));
    return [...uploaded, ...baseGallery];
  }, [liveMedia, liveContent]);

  const mergedNcc = useMemo(() => {
    const baseNcc = liveContent?.ncc_items ?? siteConfig.ncc.benefits;
    const uploaded = liveMedia
      .filter((m) => m.section === "ncc")
      .map((m, idx) => ({
        num: String(baseNcc.length + idx + 1).padStart(2, "0"),
        img: m.image_url,
        title: m.title,
        text: m.caption || "NCC Character & Leadership Training",
      }));
    return [...baseNcc, ...uploaded];
  }, [liveMedia, liveContent]);

  const activeBrochures = useMemo(
    () => (liveContent?.brochures || []).filter((b) => b.active),
    [liveContent]
  );

  const sortedCustomSections = useMemo<CustomSectionItem[]>(
    () =>
      [...(liveContent?.custom_sections || [])].sort(
        (a, b) => (a.order ?? 0) - (b.order ?? 0)
      ),
    [liveContent]
  );

  const filteredGallery = useMemo(() => {
    if (galleryFilter === "All") return mergedGallery;
    return mergedGallery.filter((p) => p.category === galleryFilter);
  }, [galleryFilter, mergedGallery]);

  useEffect(() => {
    if (typeof window === "undefined" || !containerRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(".gsap-hero-stagger", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
      });

      gsap.from(".gsap-trust-card", {
        y: 18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        delay: 0.35,
        ease: "power2.out",
        clearProps: "transform",
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleHeroInstall = async () => {
    const res = await promptInstall();
    if (res === "unavailable") {
      setInstallNote("On Android Chrome, tap the browser menu (⋮) → Install app.");
      setTimeout(() => setInstallNote(null), 4500);
    }
  };

  const stage = siteConfig.academics.stages[activeStage];

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FFFFFF] text-[#011638]">
      <SiteHeader />

      {/* SECTION 1 — FULL-BLEED HERO (min-h-screen w-full) */}
      <section className="relative -mt-[65px] w-full">
        <VideoSlot
          slotNumber={1}
          title={siteConfig.hero.videoTitle}
          subtitle={siteConfig.hero.videoSubtitle}
          videoSrc={siteConfig.schoolInfo.heroVideoPath}
          className="min-h-screen w-full"
        >
          <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-between px-4 pb-8 pt-28 sm:px-6 sm:pb-10 lg:px-8">
            <div className="my-auto max-w-3xl py-6">
              {/* Top recognition pill wrapped in GlassSurface */}
              <div className="gsap-hero-stagger mb-5 inline-block">
                <GlassSurface refraction={true} className="px-4 py-1.5">
                  <div className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold text-[#FFFFFF]">
                    <span className="h-2 w-2 rounded-full bg-[#00A5CF]" />
                    <span>{liveContent?.hero_badge || siteConfig.hero.recognitionLabel}</span>
                    <span className="text-[#00A5CF]">•</span>
                    <span>{siteConfig.schoolInfo.recognition}</span>
                    <span className="text-[#00A5CF]">•</span>
                    <span>UDISE: {siteConfig.schoolInfo.udise}</span>
                  </div>
                </GlassSurface>
              </div>

              <h1 className="gsap-hero-stagger text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                {liveContent?.hero_title_prefix !== undefined
                  ? liveContent.hero_title_prefix
                  : siteConfig.hero.titlePrefix}
                <span className="text-[#00A5CF]">
                  {liveContent?.hero_title_highlight !== undefined
                    ? liveContent.hero_title_highlight
                    : siteConfig.hero.titleHighlight}
                </span>
              </h1>

              {(liveContent?.hero_motto !== undefined
                ? liveContent.hero_motto
                : siteConfig.hero.motto) && (
                <p className="gsap-hero-stagger mt-3 text-base font-bold tracking-wide text-[#FFFFFF] sm:text-lg">
                  {liveContent?.hero_motto !== undefined
                    ? liveContent.hero_motto
                    : siteConfig.hero.motto}
                </p>
              )}

              {(liveContent?.hero_subtitle !== undefined
                ? liveContent.hero_subtitle
                : siteConfig.hero.description) && (
                <p className="gsap-hero-stagger mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                  {liveContent?.hero_subtitle !== undefined
                    ? liveContent.hero_subtitle
                    : siteConfig.hero.description}
                </p>
              )}

              {/* Main Hero CTAs with Magnet + StarBorder */}
              <div className="gsap-hero-stagger mt-7 flex flex-wrap items-center gap-4">
                <Magnet>
                  <a href="#academics" data-cursor="pointer">
                    <StarBorder
                      backgroundColor="#011638"
                      color="#00A5CF"
                      trailColor="#ED6A5A"
                      sparkle={true}
                      hover="lap"
                    >
                      <span>{siteConfig.hero.primaryCtaLabel}</span>
                      <ArrowRight className="h-4 w-4 text-[#00A5CF]" />
                    </StarBorder>
                  </a>
                </Magnet>

                <Magnet>
                  <Link href="/login" data-cursor="pointer">
                    <StarBorder
                      backgroundColor="#011638"
                      color="#00A5CF"
                      trailColor="#ED6A5A"
                      sparkle={true}
                      hover="lap"
                    >
                      <span>{siteConfig.hero.secondaryCtaLabel}</span>
                    </StarBorder>
                  </Link>
                </Magnet>

                {!isInstalled && (
                  <button
                    type="button"
                    onClick={handleHeroInstall}
                    data-cursor="pointer"
                    className="glass-dark inline-flex items-center gap-2 rounded-full border-[#00A5CF]/50 px-5 py-2.5 text-sm font-bold text-[#FFFFFF] transition-transform hover:scale-[1.02]"
                  >
                    <Download className="h-4 w-4 text-[#00A5CF]" />
                    {canInstall ? "Install App" : "Install Android App"}
                  </button>
                )}
              </div>

              {activeBrochures.length > 0 && (
                <div className="gsap-hero-stagger mt-5 flex flex-wrap gap-3">
                  {activeBrochures.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setActiveBrochure(doc)}
                      data-cursor="pointer"
                      className="glass-dark inline-flex items-center gap-2.5 rounded-2xl border border-[#00A5CF]/50 px-4 py-2.5 text-left text-xs font-semibold text-white transition-transform hover:scale-[1.02]"
                    >
                      <FileText className="h-4 w-4 shrink-0 text-[#00A5CF]" />
                      <div>
                        <span className="block font-bold">{doc.title}</span>
                        <span className="text-[11px] text-[#00A5CF]">
                          {doc.cta_label || "View Details"} →
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {installNote && (
                <p className="mt-3 text-xs font-semibold text-[#00A5CF]">
                  {installNote}
                </p>
              )}
            </div>

            {/* 4 Floating Glassmorphism Trust Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {siteConfig.hero.trustItems.map((item) => {
                const Icon = TRUST_ICON_MAP[item.iconKey];
                return (
                  <div
                    key={item.title}
                    className="gsap-trust-card glass-dark rounded-2xl p-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#00A5CF]/40 bg-white/10 text-[#00A5CF]">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-white">
                          {item.title}
                        </h2>
                        <p className="mt-0.5 text-xs leading-snug text-white/75">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </VideoSlot>
      </section>

      {/* KINETIC BRAND STRIP (Between Hero & Academics) */}
      <section className="border-y border-[#00A5CF]/30 bg-[#FFFFFF]">
        <ScrollVelocity
          texts={siteConfig.marqueeTexts}
          velocity={45}
          fadeEdges={true}
          outlineAlternate={true}
          pauseOnHover={true}
          color="#011638"
        />
      </section>

      {/* SECTION 2 — ACADEMICS (#academics) */}
      <section id="academics" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ED6A5A]">
                {siteConfig.academics.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#011638] sm:text-4xl">
                {siteConfig.academics.heading}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A5B75] sm:text-base">
                {siteConfig.academics.subheading}
              </p>
            </div>

            <RubberSegment
              value={activeStage}
              onChange={(v) =>
                setActiveStage(v as "kindergarten" | "primary" | "upper")
              }
              options={[
                { value: "kindergarten", label: "Kindergarten" },
                { value: "primary", label: "Classes I – V" },
                { value: "upper", label: "Classes VI – VII" },
              ]}
              trackColor="#FFD5C2"
              thumbColor="#ED6A5A"
              textColor="#011638"
              activeTextColor="#FFFFFF"
            />
          </div>
        </AnimatedContent>

        <motion.div
          key={activeStage}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-light mt-8 grid grid-cols-1 gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full border border-[#00A5CF]/40 bg-[#FFFFFF] px-3.5 py-1 text-xs font-bold text-[#ED6A5A]">
              {stage.badge}
            </span>
            <h3 className="mt-4 text-2xl font-extrabold text-[#011638] sm:text-3xl">
              {stage.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
              {stage.summary}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {stage.subjects.map((sub) => (
                <span
                  key={sub}
                  className="rounded-full border border-[#00A5CF]/35 bg-white/80 px-3 py-1 text-xs font-bold text-[#011638]"
                >
                  {sub}
                </span>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {stage.highlights.map((point) => (
                <div
                  key={point}
                  className="flex items-start gap-2.5 rounded-2xl border border-[#00A5CF]/25 bg-white/75 p-3.5 transition-transform hover:-translate-y-0.5"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ED6A5A]" />
                  <span className="text-xs font-semibold leading-relaxed text-[#011638] sm:text-sm">
                    {point}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#00A5CF]/30 bg-white/70 p-6 lg:col-span-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ED6A5A]">
                {siteConfig.academics.dailyRhythmLabel}
              </p>
              <p className="mt-3 text-sm font-bold leading-relaxed text-[#011638]">
                {stage.rhythm}
              </p>
              <p className="mt-4 text-xs leading-relaxed text-[#4A5B75]">
                {siteConfig.academics.dailyRhythmNote}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/login"
                data-cursor="pointer"
                className="inline-flex items-center gap-2 rounded-full bg-[#ED6A5A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#DC5646]"
              >
                View Parent Portal
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/kids"
                data-cursor="pointer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00A5CF]/40 bg-white px-4 py-2.5 text-xs font-bold text-[#011638]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#00A5CF]" />
                Try Kids Zone
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      {/* SECTION 3 — NCC SECTION (#ncc) WITH 12 IMAGES */}
      <section id="ncc" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ED6A5A]">
              {siteConfig.ncc.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#011638] sm:text-4xl">
              {siteConfig.ncc.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
              {siteConfig.ncc.subheading}
            </p>
          </div>
        </AnimatedContent>

        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {mergedNcc.map((item) => (
              <div
                key={item.num}
                className="glass-light group overflow-hidden rounded-2xl transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-video w-full overflow-hidden">
                  <DropInImage
                    src={item.img}
                    alt={`NCC Training — ${item.title}`}
                    fallbackTitle={`NCC ${item.num}`}
                    fallbackSubtitle={item.title}
                    imgClassName="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="glass-dark absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-extrabold text-[#FFFFFF]">
                    {item.num}
                  </span>
                </div>

                <div className="p-4">
                  <h3 className="text-base font-extrabold text-[#011638]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4A5B75]">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </AnimatedContent>
      </section>

      {/* SECTION 4 — ABOUT SECTION (#about) */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ED6A5A]">
              {siteConfig.about.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#011638] sm:text-4xl">
              {liveContent?.about_heading || siteConfig.about.heading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
              {liveContent?.about_subheading || siteConfig.about.subheading}
            </p>
          </div>
        </AnimatedContent>

        {/* Sub-block 1: Our School Goals & Values */}
        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {siteConfig.about.goals.map((goal) => {
              const Icon = GOAL_ICON_MAP[goal.iconKey];
              return (
                <div key={goal.title} className="glass-light rounded-2xl p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ED6A5A]/10 text-[#ED6A5A]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-base font-extrabold text-[#011638]">
                    {goal.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4A5B75]">
                    {goal.text}
                  </p>
                </div>
              );
            })}
          </div>
        </AnimatedContent>

        {/* Sub-block 2: Correspondent — M. Ganapathi */}
        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="glass-light mt-8 grid grid-cols-1 items-center gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12">
            {(liveContent?.correspondent_image !== undefined
              ? liveContent.correspondent_image
              : siteConfig.about.correspondent.image) && (
              <div className="lg:col-span-4">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#00A5CF]/40">
                  <DropInImage
                    src={
                      liveContent?.correspondent_image !== undefined
                        ? liveContent.correspondent_image
                        : siteConfig.about.correspondent.image
                    }
                    alt={`Correspondent ${
                      liveContent?.correspondent_name ||
                      siteConfig.about.correspondent.name
                    }`}
                    fallbackTitle={
                      liveContent?.correspondent_name ||
                      siteConfig.about.correspondent.name
                    }
                    fallbackSubtitle={siteConfig.about.correspondent.fallbackSubtitle}
                    imgClassName="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            )}

            <div
              className={
                (liveContent?.correspondent_image !== undefined
                  ? liveContent.correspondent_image
                  : siteConfig.about.correspondent.image)
                  ? "lg:col-span-8"
                  : "lg:col-span-12"
              }
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ED6A5A]/10 px-3.5 py-1 text-xs font-bold text-[#ED6A5A]">
                <Compass className="h-3.5 w-3.5" />
                {siteConfig.about.correspondent.badge}
              </span>
              <h3 className="mt-3 text-2xl font-extrabold text-[#011638] sm:text-3xl">
                {liveContent?.correspondent_name !== undefined
                  ? liveContent.correspondent_name
                  : siteConfig.about.correspondent.name}
              </h3>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
                {(liveContent?.correspondent_bio !== undefined
                  ? liveContent.correspondent_bio
                  : siteConfig.about.correspondent.paragraphs
                ).map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </AnimatedContent>

        {/* Sub-block 3: Headmistress — Shyba Mathew */}
        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="glass-light mt-6 grid grid-cols-1 items-center gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12">
            <div
              className={
                (liveContent?.headmistress_image !== undefined
                  ? liveContent.headmistress_image
                  : siteConfig.about.headmistress.image)
                  ? "order-2 lg:order-1 lg:col-span-8"
                  : "order-2 lg:order-1 lg:col-span-12"
              }
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00A5CF]/20 px-3.5 py-1 text-xs font-bold text-[#011638]">
                <HeartHandshake className="h-3.5 w-3.5 text-[#ED6A5A]" />
                {siteConfig.about.headmistress.badge}
              </span>
              <h3 className="mt-3 text-2xl font-extrabold text-[#011638] sm:text-3xl">
                {liveContent?.headmistress_name !== undefined
                  ? liveContent.headmistress_name
                  : siteConfig.about.headmistress.name}
              </h3>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
                {(liveContent?.headmistress_bio !== undefined
                  ? liveContent.headmistress_bio
                  : siteConfig.about.headmistress.paragraphs
                ).map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </div>

            {(liveContent?.headmistress_image !== undefined
              ? liveContent.headmistress_image
              : siteConfig.about.headmistress.image) && (
              <div className="order-1 lg:order-2 lg:col-span-4">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#00A5CF]/40">
                  <DropInImage
                    src={
                      liveContent?.headmistress_image !== undefined
                        ? liveContent.headmistress_image
                        : siteConfig.about.headmistress.image
                    }
                    alt={`Headmistress ${
                      liveContent?.headmistress_name ||
                      siteConfig.about.headmistress.name
                    }`}
                    fallbackTitle={
                      liveContent?.headmistress_name ||
                      siteConfig.about.headmistress.name
                    }
                    fallbackSubtitle={siteConfig.about.headmistress.fallbackSubtitle}
                    imgClassName="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            )}
          </div>
        </AnimatedContent>
      </section>

      {/* SECTION 5 — SCHOOL PHOTO GALLERY (#gallery) */}
      <section id="gallery" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ED6A5A]">
              {siteConfig.gallery.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#011638] sm:text-4xl">
              {siteConfig.gallery.heading}
            </h2>
            <p className="mt-2 text-sm text-[#4A5B75] sm:text-base">
              {siteConfig.gallery.subheading}
            </p>
          </div>

          <RubberSegment
            value={galleryFilter}
            onChange={(v) => setGalleryFilter(v as GalleryCategory)}
            options={[
              { value: "All", label: "All" },
              { value: "Campus", label: "Campus" },
              { value: "Classrooms", label: "Classrooms" },
              { value: "NCC", label: "NCC" },
              { value: "Sports", label: "Sports" },
              { value: "Events", label: "Events" },
            ]}
            trackColor="#FFD5C2"
            thumbColor="#ED6A5A"
            textColor="#011638"
            activeTextColor="#FFFFFF"
          />
        </div>

        <div className="mt-8">
          <Masonry
            items={filteredGallery}
            hoverEffect="zoom"
            captions="hover"
            lightbox={true}
            draggable={false}
            focusOnHover={true}
            columnWidth={280}
            gap={16}
            radius={16}
          />
        </div>
      </section>

      {/* CUSTOM SECTIONS FROM SUPABASE (site_content.custom_sections) */}
      {sortedCustomSections.map((sec) => (
        <section
          key={sec.id}
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
        >
          {sec.layout === "Announcement Banner" && (
            <div className="glass-dark rounded-3xl border border-[#00A5CF]/40 p-6 text-white sm:p-8">
              {sec.subheading && (
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00A5CF]">
                  {sec.subheading}
                </p>
              )}
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                {sec.title}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/85 sm:text-base">
                {sec.body}
              </p>
            </div>
          )}

          {sec.layout === "Image + Text" && (
            <div className="glass-light grid grid-cols-1 items-center gap-6 rounded-3xl p-6 sm:p-8 lg:grid-cols-12">
              {sec.image_url && (
                <div className="overflow-hidden rounded-2xl border border-[#00A5CF]/30 lg:col-span-5">
                  <img
                    src={sec.image_url}
                    alt={sec.title}
                    className="h-full max-h-80 w-full object-cover"
                  />
                </div>
              )}
              <div className={sec.image_url ? "lg:col-span-7" : "lg:col-span-12"}>
                {sec.subheading && (
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ED6A5A]">
                    {sec.subheading}
                  </p>
                )}
                <h2 className="mt-2 text-2xl font-extrabold text-[#011638] sm:text-3xl">
                  {sec.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
                  {sec.body}
                </p>
              </div>
            </div>
          )}

          {sec.layout === "Notice Cards" && (
            <div className="glass-light rounded-3xl border-l-4 border-l-[#ED6A5A] p-6 sm:p-8">
              {sec.subheading && (
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ED6A5A]">
                  {sec.subheading}
                </p>
              )}
              <h2 className="mt-2 text-xl font-extrabold text-[#011638] sm:text-2xl">
                {sec.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#4A5B75]">
                {sec.body}
              </p>
            </div>
          )}
        </section>
      ))}

      {/* HERO BROCHURE / INVITATION MODAL */}
      {activeBrochure && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#011638]/65 p-4 backdrop-blur-sm"
          onClick={() => setActiveBrochure(null)}
        >
          <div
            className="glass-light relative w-full max-w-2xl rounded-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-extrabold text-[#011638]">
                  {activeBrochure.title}
                </h3>
                {activeBrochure.subtitle && (
                  <p className="mt-1 text-xs text-[#4A5B75]">
                    {activeBrochure.subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveBrochure(null)}
                className="rounded-full bg-white p-1.5 text-[#011638]"
                aria-label="Close brochure"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-[#00A5CF]/30 bg-white">
              {activeBrochure.file_type === "pdf" ? (
                <div className="p-8 text-center">
                  <FileText className="mx-auto h-10 w-10 text-[#00A5CF]" />
                  <p className="mt-2 text-sm font-bold text-[#011638]">
                    PDF Brochure Ready
                  </p>
                  <a
                    href={activeBrochure.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#ED6A5A] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    <Download className="h-4 w-4" />
                    {activeBrochure.cta_label || "Open PDF"}
                  </a>
                </div>
              ) : (
                <img
                  src={activeBrochure.file_url}
                  alt={activeBrochure.title}
                  className="max-h-[65vh] w-full object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-8 border-t border-[#00A5CF]/30 bg-[#011638] text-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00A5CF]">
                {siteConfig.footer.eyebrow}
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                {siteConfig.footer.heading}
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
                {siteConfig.footer.description}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/91${siteConfig.schoolInfo.phone}?text=${encodeURIComponent(
                    siteConfig.footer.whatsappMessage
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="pointer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-[#011638] transition-transform hover:scale-[1.02]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
                <a
                  href={`tel:+91${siteConfig.schoolInfo.phone}`}
                  data-cursor="pointer"
                  className="glass-dark inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white"
                >
                  <Phone className="h-4 w-4 text-[#00A5CF]" />
                  Call {siteConfig.schoolInfo.phone}
                </a>
              </div>
            </div>

            <div className="space-y-3 text-sm text-white/85 md:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#00A5CF]">
                Campus Address
              </h3>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00A5CF]" />
                <span>{siteConfig.schoolInfo.address}</span>
              </p>
              <p className="text-xs text-white/65">
                Govt. of AP: {siteConfig.schoolInfo.recognition}
                <br />
                UDISE Code: {siteConfig.schoolInfo.udise}
              </p>
            </div>

            <div className="space-y-2.5 text-sm md:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#00A5CF]">
                School Portals
              </h3>
              <div className="flex flex-col gap-2 text-white/85">
                <Link href="/login" className="hover:text-[#00A5CF]">
                  Portal Login (Principal / Student / Parent)
                </Link>
                <Link href="/principal" className="hover:text-[#00A5CF]">
                  Principal Command Center
                </Link>
                <Link href="/staff" className="hover:text-[#00A5CF]">
                  Teacher Daily Workspace
                </Link>
                <Link href="/parent" className="hover:text-[#00A5CF]">
                  Parent Companion Portal
                </Link>
                <Link href="/kids" className="hover:text-[#00A5CF]">
                  Children&apos;s Play &amp; Future-Tech Hub
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-white/55">
            {siteConfig.footer.copyright}
          </div>
        </div>
      </footer>
    </div>
  );
}
