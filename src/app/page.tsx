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
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { VideoSlot } from "@/components/VideoSlot";
import { DropInImage } from "@/components/DropInImage";
import { usePwaInstall } from "@/components/Providers";
import { SCHOOL_INFO } from "@/lib/mockStore";
import { GlassSurface } from "@/components/ui/GlassSurface";
import { Magnet } from "@/components/ui/Magnet";
import { StarBorder } from "@/components/ui/StarBorder";
import { ScrollVelocity } from "@/components/ui/ScrollVelocity";
import { AnimatedContent } from "@/components/ui/AnimatedContent";
import { RubberSegment } from "@/components/ui/RubberSegment";
import { Masonry, MasonryItem } from "@/components/ui/Masonry";

const TRUST_ITEMS = [
  {
    icon: Star,
    title: "4.9★ Parent Rating",
    detail: "Trusted by families across Pakala & nearby villages",
  },
  {
    icon: BookOpen,
    title: "Kindergarten to Class VII",
    detail: "Strong early foundation & upper primary excellence",
  },
  {
    icon: ShieldCheck,
    title: "12-Point NCC Training",
    detail: "Discipline, leadership, fitness & civic pride",
  },
  {
    icon: Cpu,
    title: "Modern Tech & Sports",
    detail: "Computer skills, science labs & outdoor athletics",
  },
];

const ACADEMICS_DATA = {
  kindergarten: {
    badge: "Ages 3.5 – 6 Years",
    title: "Kindergarten (Nursery, LKG & UKG)",
    summary:
      "A warm, joyful start where children learn through stories, music, phonics, hands-on play, and friendly guidance.",
    subjects: ["Phonics & English", "Number Sense", "Rhymes & Art", "Nature Play"],
    highlights: [
      "Phonics-first English reading and confident speaking",
      "Number sense through wooden blocks, shapes, and puzzles",
      "Nature walks, drawing, clay work, and rhymes",
      "Gentle daily habits, sharing, and caring for others",
    ],
    rhythm: "9:00 AM Circle Time • Play & Phonics • Mid-Day Story • Outdoor Games",
  },
  primary: {
    badge: "Classes I to V",
    title: "Lower & Middle Primary (Classes I – V)",
    summary:
      "Building clear thinking in English, Mathematics, Science, Telugu/Hindi, and everyday Computer Basics.",
    subjects: ["English", "Mathematics", "Science / EVS", "Telugu / Hindi", "Computers"],
    highlights: [
      "Concept-based Maths with real-world word problems",
      "Hands-on Science models and curiosity projects",
      "Guided computer lab sessions from Class II onwards",
      "Morning NCC drill, team sports, and public speaking",
    ],
    rhythm: "Morning Assembly • Core Academics • Lab / Activity • Sports & NCC",
  },
  upper: {
    badge: "Classes VI & VII",
    title: "Upper Primary (Classes VI – VII)",
    summary:
      "Preparing students for high school with analytical reasoning, science experiments, coding logic, and leadership.",
    subjects: ["English", "Algebra & Geometry", "General Science", "Social Studies", "Coding & AI"],
    highlights: [
      "Strong foundation in Algebra, Geometry & General Science",
      "Block coding, digital safety, and future-tech awareness",
      "NCC cadet leadership, parade practice, and community service",
      "Personal mentoring and regular parent progress updates",
    ],
    rhythm: "Concept Mastery • Practical Labs • Tech & Coding • NCC Leadership",
  },
};

const NCC_BENEFITS = [
  { num: "01", img: "/images/ncc-01.jpg", title: "Daily Discipline", text: "Builds punctual habits, neatness, and self-control every morning." },
  { num: "02", img: "/images/ncc-02.jpg", title: "Team Leadership", text: "Students learn to guide, listen, and support their classmates." },
  { num: "03", img: "/images/ncc-03.jpg", title: "Physical Fitness", text: "Morning drills, stamina, and healthy posture in open air." },
  { num: "04", img: "/images/ncc-04.jpg", title: "National Pride", text: "Respect for the flag, Constitution, and Indian heritage." },
  { num: "05", img: "/images/ncc-05.jpg", title: "Confidence on Stage", text: "Overcoming shyness through clear parade commands." },
  { num: "06", img: "/images/ncc-06.jpg", title: "Community Service", text: "Clean campus drives and helping neighbours with care." },
  { num: "07", img: "/images/ncc-07.jpg", title: "First-Aid Awareness", text: "Practical safety skills for emergencies at home or school." },
  { num: "08", img: "/images/ncc-08.jpg", title: "Time Management", text: "Balancing study, play, and responsibilities calmly." },
  { num: "09", img: "/images/ncc-09.jpg", title: "Calm Under Pressure", text: "Staying focused during exams, sports, and school events." },
  { num: "10", img: "/images/ncc-10.jpg", title: "Respect & Manners", text: "Polite speech toward elders, teachers, and peers." },
  { num: "11", img: "/images/ncc-11.jpg", title: "Environmental Care", text: "Tree planting, water saving, and zero-litter habits." },
  { num: "12", img: "/images/ncc-12.jpg", title: "Future Readiness", text: "A strong base for Sainik, Navodaya & higher studies." },
];

const SCHOOL_GOALS = [
  {
    icon: Sparkles,
    title: "Joyful Curiosity",
    text: "Children learn deeply when classrooms feel safe, warm, and encouraging—never fearful.",
  },
  {
    icon: Cpu,
    title: "Modern Computer & Tech Skills",
    text: "Early computer literacy and logical thinking prepare students for tomorrow's digital world.",
  },
  {
    icon: Trophy,
    title: "Daily Sports & Fitness",
    text: "Active outdoor play, athletics, and NCC drills keep every child energetic and healthy.",
  },
  {
    icon: HeartHandshake,
    title: "Values of Love & Care",
    text: "Guided by our motto 'We Trust in God • Love & Care', we nurture kindness and honesty.",
  },
];

type GalleryCategory = "All" | "Campus" | "Classrooms" | "NCC" | "Sports" | "Events";

const GALLERY_PHOTOS: MasonryItem[] = [
  {
    id: "g1",
    src: "/images/photo-1.jpg",
    title: "Nissi School Main Campus",
    category: "Campus",
    caption: "Clean, sunlit campus welcoming students every morning in Pakala.",
    aspect: "portrait",
  },
  {
    id: "g2",
    src: "/images/photo-2.jpg",
    title: "Interactive Primary Classroom",
    category: "Classrooms",
    caption: "Small, attentive classes with hands-on visual learning aids.",
    aspect: "landscape",
  },
  {
    id: "g3",
    src: "/images/photo-3.jpg",
    title: "Morning NCC Parade Drill",
    category: "NCC",
    caption: "Cadets practicing synchronized march-past and team leadership.",
    aspect: "square",
  },
  {
    id: "g4",
    src: "/images/photo-4.jpg",
    title: "Playground & Athletics",
    category: "Sports",
    caption: "Outdoor track games, relays, and daily evening sports.",
    aspect: "portrait",
  },
  {
    id: "g5",
    src: "/images/photo-5.jpg",
    title: "Computer & Future-Tech Lab",
    category: "Classrooms",
    caption: "Students exploring typing, logic puzzles, and beginner coding.",
    aspect: "landscape",
  },
  {
    id: "g6",
    src: "/images/photo-6.jpg",
    title: "Annual Day Cultural Stage",
    category: "Events",
    caption: "Every child shines on stage with dance, skits, and awards.",
    aspect: "landscape",
  },
  {
    id: "g7",
    src: "/images/photo-7.jpg",
    title: "Kindergarten Activity Corner",
    category: "Campus",
    caption: "Bright, safe play-and-learn spaces for Nursery, LKG & UKG.",
    aspect: "square",
  },
  {
    id: "g8",
    src: "/images/photo-8.jpg",
    title: "Independence Day Celebration",
    category: "Events",
    caption: "Flag hoisting, patriotic songs, and NCC guard of honour.",
    aspect: "portrait",
  },
];

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { canInstall, isInstalled, promptInstall } = usePwaInstall();

  const [activeStage, setActiveStage] = useState<"kindergarten" | "primary" | "upper">(
    "kindergarten"
  );
  const [installNote, setInstallNote] = useState<string | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<GalleryCategory>("All");

  const filteredGallery = useMemo(() => {
    if (galleryFilter === "All") return GALLERY_PHOTOS;
    return GALLERY_PHOTOS.filter((p) => p.category === galleryFilter);
  }, [galleryFilter]);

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

  const stage = ACADEMICS_DATA[activeStage];

  return (
    <div ref={containerRef} className="min-h-screen bg-[#FFFFFF] text-[#011638]">
      <SiteHeader />

      {/* SECTION 1 — FULL-BLEED HERO (min-h-screen w-full) */}
      <section className="relative -mt-[65px] w-full">
        <VideoSlot
          slotNumber={1}
          title="Aerial Campus Overview"
          subtitle="5–8 second drone flyover of Nissi School, Pakala."
          videoSrc="/videos/hero-campus.mp4"
          className="min-h-screen w-full"
        >
          <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-between px-4 pb-8 pt-28 sm:px-6 sm:pb-10 lg:px-8">
            <div className="my-auto max-w-3xl py-6">
              {/* Top recognition pill wrapped in GlassSurface */}
              <div className="gsap-hero-stagger mb-5 inline-block">
                <GlassSurface refraction={true} className="px-4 py-1.5">
                  <div className="inline-flex flex-wrap items-center gap-2 text-xs font-semibold text-[#FFFFFF]">
                    <span className="h-2 w-2 rounded-full bg-[#00A5CF]" />
                    <span>Govt. of AP Recognised</span>
                    <span className="text-[#00A5CF]">•</span>
                    <span>{SCHOOL_INFO.recognition}</span>
                    <span className="text-[#00A5CF]">•</span>
                    <span>UDISE: {SCHOOL_INFO.udise}</span>
                  </div>
                </GlassSurface>
              </div>

              <h1 className="gsap-hero-stagger text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-[3.4rem]">
                Nissi School —{" "}
                <span className="text-[#00A5CF]">
                  Preparing Your Child for Tomorrow
                </span>
              </h1>

              <p className="gsap-hero-stagger mt-3 text-base font-bold tracking-wide text-[#FFFFFF] sm:text-lg">
                We Trust in God • Love &amp; Care
              </p>

              <p className="gsap-hero-stagger mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                A joyful, disciplined learning home in Pakala from Kindergarten to
                Class VII. Combining strong academics, 12-point NCC character
                training, computer skills, and outdoor sports.
              </p>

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
                      <span>Explore Campus</span>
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
                      <span>Portal Login</span>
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

              {installNote && (
                <p className="mt-3 text-xs font-semibold text-[#00A5CF]">
                  {installNote}
                </p>
              )}
            </div>

            {/* 4 Floating Glassmorphism Trust Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST_ITEMS.map((item) => {
                const Icon = item.icon;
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
          texts={[
            "NISSI SCHOOL • PAKALA • WE TRUST IN GOD • LOVE & CARE •",
            "KINDERGARTEN TO CLASS VII • 12-POINT NCC • MODERN TECH & SPORTS •",
          ]}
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
                Academics • Kindergarten to Class VII
              </p>
              <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#011638] sm:text-4xl">
                Clear Learning at Every Stage
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A5B75] sm:text-base">
                Tap a stage below to see how we help every child build strong reading,
                maths, science, and computer skills with confidence.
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
                Daily School Rhythm
              </p>
              <p className="mt-3 text-sm font-bold leading-relaxed text-[#011638]">
                {stage.rhythm}
              </p>
              <p className="mt-4 text-xs leading-relaxed text-[#4A5B75]">
                Parents receive live daily homework, attendance updates, and term
                progress cards right inside the Nissi Parent Portal.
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
              12-Point NCC Character Training
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#011638] sm:text-4xl">
              Discipline, Fitness &amp; Civic Pride
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
              Our NCC program builds confident, respectful young citizens through 12
              practical life strengths practiced every week.
            </p>
          </div>
        </AnimatedContent>

        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {NCC_BENEFITS.map((item) => (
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
              About Nissi School
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#011638] sm:text-4xl">
              Our Goals, Values &amp; Leadership
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
              Guided by faith, joyful effort, and close partnership with every
              parent in Pakala.
            </p>
          </div>
        </AnimatedContent>

        {/* Sub-block 1: Our School Goals & Values */}
        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SCHOOL_GOALS.map((goal) => {
              const Icon = goal.icon;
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
            <div className="lg:col-span-4">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#00A5CF]/40">
                <DropInImage
                  src="/images/correspondent.png"
                  alt="Correspondent M. Ganapathi"
                  fallbackTitle="M. Ganapathi"
                  fallbackSubtitle="Correspondent, Nissi School"
                  imgClassName="h-full w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ED6A5A]/10 px-3.5 py-1 text-xs font-bold text-[#ED6A5A]">
                <Compass className="h-3.5 w-3.5" />
                Correspondent&apos;s Vision
              </span>
              <h3 className="mt-3 text-2xl font-extrabold text-[#011638] sm:text-3xl">
                {SCHOOL_INFO.correspondent}
              </h3>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
                <p>
                  When we founded Nissi School in Pakala, our dream was simple:
                  children should walk into school with a smile, not fear. True
                  education happens through joyful effort—asking questions,
                  building projects, running on the playground, and discovering what
                  you are good at.
                </p>
                <p>
                  Today&apos;s world moves fast with computers, automation, and new
                  technology. We make sure every child learns modern computer skills
                  early, while keeping human wisdom, honesty, and respect at the
                  center of their character from Kindergarten through Class VII.
                </p>
              </div>
            </div>
          </div>
        </AnimatedContent>

        {/* Sub-block 3: Headmistress — Shyba Mathew */}
        <AnimatedContent distance={50} duration={0.7} stagger={0.08} once={true} blur={0}>
          <div className="glass-light mt-6 grid grid-cols-1 items-center gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00A5CF]/20 px-3.5 py-1 text-xs font-bold text-[#011638]">
                <HeartHandshake className="h-3.5 w-3.5 text-[#ED6A5A]" />
                Headmistress&apos;s Message
              </span>
              <h3 className="mt-3 text-2xl font-extrabold text-[#011638] sm:text-3xl">
                {SCHOOL_INFO.headmistress}
              </h3>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#4A5B75] sm:text-base">
                <p>
                  Every child learns at their own pace, and our job as teachers is
                  to notice each student&apos;s strengths and gently help where they
                  need support. We mentor our teachers every week so lessons stay
                  clear, practical, and engaging.
                </p>
                <p>
                  By balancing strong classroom academics with morning NCC discipline,
                  daily sports, and open communication with parents, we help our
                  students grow into confident, kind young leaders ready for high
                  school and beyond.
                </p>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-4">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl border border-[#00A5CF]/40">
                <DropInImage
                  src="/images/headmistress.png"
                  alt="Headmistress Shyba Mathew"
                  fallbackTitle="Shyba Mathew"
                  fallbackSubtitle="Headmistress, Nissi School"
                  imgClassName="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </div>
        </AnimatedContent>
      </section>

      {/* SECTION 5 — SCHOOL PHOTO GALLERY (#gallery) */}
      <section id="gallery" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ED6A5A]">
              Campus Life
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#011638] sm:text-4xl">
              School Photo Gallery
            </h2>
            <p className="mt-2 text-sm text-[#4A5B75] sm:text-base">
              Tap any photo to view it full-screen.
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

      {/* FOOTER */}
      <footer className="mt-8 border-t border-[#00A5CF]/30 bg-[#011638] text-[#FFFFFF]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00A5CF]">
                Admissions Open • KG to Class VII
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
                Visit Nissi School, Pakala
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80">
                Walk in with your child to meet our Headmistress, tour our
                classrooms and sports ground, and see how we nurture confident
                learners.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`https://wa.me/91${SCHOOL_INFO.phone}?text=Hello%20Nissi%20School%2C%20I%20would%20like%20to%20know%20about%20admissions%20in%20Pakala.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="pointer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-[#011638] transition-transform hover:scale-[1.02]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
                <a
                  href={`tel:+91${SCHOOL_INFO.phone}`}
                  data-cursor="pointer"
                  className="glass-dark inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold text-white"
                >
                  <Phone className="h-4 w-4 text-[#00A5CF]" />
                  Call {SCHOOL_INFO.phone}
                </a>
              </div>
            </div>

            <div className="space-y-3 text-sm text-white/85 md:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#00A5CF]">
                Campus Address
              </h3>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00A5CF]" />
                <span>{SCHOOL_INFO.address}</span>
              </p>
              <p className="text-xs text-white/65">
                Govt. of AP: {SCHOOL_INFO.recognition}
                <br />
                UDISE Code: {SCHOOL_INFO.udise}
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
            © 2026 Nissi School, Pakala, Tirupati District, Andhra Pradesh. All
            rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
