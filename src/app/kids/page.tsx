"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Sparkles,
  Trophy,
  Cpu,
  Shapes,
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { useSchoolStore } from "@/lib/mockStore";
import { StatusMark } from "@/components/ui/StatusMark";
import { PublishedActivitiesSection } from "@/components/kids/PublishedActivitiesSection";

type QuizTopic = "Maths" | "Science" | "GK" | "Computer Basics";

interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  funFact: string;
}

const QUIZ_BANK: Record<QuizTopic, QuizQuestion[]> = {
  Maths: [
    {
      q: "If you have 4 packs of 6 pencils each, how many pencils do you have in total?",
      options: ["18", "24", "28", "10"],
      answer: 1,
      funFact: "4 × 6 = 24! Counting in groups makes multiplication super fast.",
    },
    {
      q: "Which shape has 3 straight sides and 3 corners?",
      options: ["Square", "Circle", "Triangle", "Rectangle"],
      answer: 2,
      funFact: "Triangles are the strongest shapes used in bridges and towers!",
    },
    {
      q: "What is half of 50?",
      options: ["20", "25", "30", "15"],
      answer: 1,
      funFact: "25 + 25 = 50, so half of 50 is 25!",
    },
  ],
  Science: [
    {
      q: "Which part of a plant makes food using sunlight?",
      options: ["Roots", "Leaves", "Stem", "Seeds"],
      answer: 1,
      funFact: "Green leaves act like tiny solar kitchens using sunlight and water!",
    },
    {
      q: "What force pulls everything down toward the Earth?",
      options: ["Magnetism", "Gravity", "Friction", "Wind"],
      answer: 1,
      funFact: "Gravity keeps our feet on the ground and the Moon orbiting Earth!",
    },
    {
      q: "Which planet is closest to the Sun?",
      options: ["Mars", "Venus", "Mercury", "Jupiter"],
      answer: 2,
      funFact: "Mercury zooms around the Sun faster than any other planet!",
    },
  ],
  GK: [
    {
      q: "What do the three colours on the Indian National Flag stand for?",
      options: [
        "Courage, Peace & Truth, Growth",
        "Water, Fire, Air",
        "Morning, Noon, Night",
        "Spring, Summer, Winter",
      ],
      answer: 0,
      funFact: "Saffron stands for courage, White for peace & truth, and Green for growth!",
    },
    {
      q: "Which city is famous for Sri Venkateswara Temple near Pakala?",
      options: ["Vijayawada", "Tirupati", "Visakhapatnam", "Guntur"],
      answer: 1,
      funFact: "Tirupati is right in our district, known all over the world!",
    },
    {
      q: "What does NCC stand for in school?",
      options: [
        "National Cadet Corps",
        "New Computer Club",
        "National Cricket Cup",
        "Nature Care Circle",
      ],
      answer: 0,
      funFact: "NCC teaches discipline, teamwork, fitness, and service to our nation!",
    },
  ],
  "Computer Basics": [
    {
      q: "Which part of a computer is called its 'brain'?",
      options: ["Monitor", "Mouse", "CPU", "Keyboard"],
      answer: 2,
      funFact: "CPU stands for Central Processing Unit — it solves instructions in milliseconds!",
    },
    {
      q: "What do we call step-by-step instructions given to a computer?",
      options: ["A Program", "A Battery", "A Screen", "A Cable"],
      answer: 0,
      funFact: "Writing programs (coding) lets kids build games, apps, and robots!",
    },
    {
      q: "Which device lets you move the pointer on a computer screen?",
      options: ["Printer", "Mouse", "Speaker", "Scanner"],
      answer: 1,
      funFact: "A computer mouse was named because its cord looked like a little tail!",
    },
  ],
};

interface PatternPuzzle {
  sequence: string[];
  choices: string[];
  answer: string;
  hint: string;
}

const PATTERN_PUZZLES: PatternPuzzle[] = [
  {
    sequence: ["2", "4", "6", "8", "?"],
    choices: ["9", "10", "12", "14"],
    answer: "10",
    hint: "Add 2 each time!",
  },
  {
    sequence: ["⭐", "🌙", "⭐", "🌙", "?"],
    choices: ["☀️", "⭐", "🌙", "☁️"],
    answer: "⭐",
    hint: "Star and Moon take turns!",
  },
  {
    sequence: ["5", "10", "15", "20", "?"],
    choices: ["22", "25", "30", "21"],
    answer: "25",
    hint: "Count by 5s!",
  },
];

const TECH_TOOLS = [
  { id: "computer", label: "💻 Computer", matchId: "learn" },
  { id: "robot", label: "🤖 Robot", matchId: "heavy" },
  { id: "satellite", label: "🛰️ Satellite", matchId: "weather" },
  { id: "ai", label: "🧠 AI Helper", matchId: "translate" },
];

const TECH_USES = [
  { id: "weather", text: "Shows weather & GPS maps from space" },
  { id: "learn", text: "Helps us write, code & learn new skills" },
  { id: "translate", text: "Answers questions & translates languages" },
  { id: "heavy", text: "Builds cars & does unsafe factory work" },
];

export default function KidsZonePage() {
  const { data, addKidsStars } = useSchoolStore();

  // Quiz Arena state
  const [topic, setTopic] = useState<QuizTopic>("Maths");
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);

  // Pattern Builder state
  const [patternIdx, setPatternIdx] = useState(0);
  const [patternStatus, setPatternStatus] = useState<"idle" | "correct" | "wrong">("idle");

  // Future Tech Match state
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchFeedback, setMatchFeedback] = useState<string | null>(null);

  const questions = QUIZ_BANK[topic];
  const currentQ = questions[qIndex];
  const currentPattern = PATTERN_PUZZLES[patternIdx];

  const handleTopicChange = (nextTopic: QuizTopic) => {
    setTopic(nextTopic);
    setQIndex(0);
    setSelectedOpt(null);
    setShowCelebration(false);
  };

  const handleAnswer = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQ.answer) {
      setQuizScore((s) => s + 10);
      setShowCelebration(true);
      addKidsStars(10, topic === "Computer Basics" ? "Tech Explorer" : "Math Whiz");
      setTimeout(() => setShowCelebration(false), 1600);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOpt(null);
    setQIndex((prev) => (prev + 1) % questions.length);
  };

  const handlePatternChoice = (choice: string) => {
    if (choice === currentPattern.answer) {
      setPatternStatus("correct");
      addKidsStars(5);
    } else {
      setPatternStatus("wrong");
    }
  };

  const handleNextPattern = () => {
    setPatternStatus("idle");
    setPatternIdx((p) => (p + 1) % PATTERN_PUZZLES.length);
  };

  const handleTechMatch = (useId: string) => {
    if (!selectedTool) {
      setMatchFeedback("First tap a tech tool on the left!");
      return;
    }
    const tool = TECH_TOOLS.find((t) => t.id === selectedTool);
    if (tool && tool.matchId === useId) {
      if (!matchedIds.includes(tool.id)) {
        setMatchedIds((prev) => [...prev, tool.id]);
        addKidsStars(10, "Tech Explorer");
      }
      setSelectedTool(null);
      setMatchFeedback("Awesome match! +10 Stars ⭐");
    } else {
      setMatchFeedback("Almost! Try matching it to a different helper card.");
    }
  };

  return (
    <div className="font-kids min-h-screen bg-[#F0F9FF] text-[#141413]">
      {/* Playful Top Bar */}
      <header className="sticky top-0 z-40 border-b-2 border-[#BAE6FD] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href="/"
            data-cursor="pointer"
            className="inline-flex items-center gap-2 rounded-full bg-[#F0F9FF] px-4 py-2 text-sm font-bold text-[#0369A1] hover:bg-[#E0F2FE]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Nissi School
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF08A] px-4 py-1.5 text-sm font-extrabold text-[#854D0E]">
              <Star className="h-4 w-4 fill-[#FACC15] text-[#CA8A04]" />
              {data.kids.starPoints} Stars
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Welcome Header + Badges */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl border-2 border-[#BAE6FD] bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF08A] px-3.5 py-1 text-xs font-extrabold text-[#854D0E]">
                <Sparkles className="h-3.5 w-3.5" />
                Nissi Kids Play & Future-Tech Hub
              </span>
              <h1 className="mt-3 text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
                Learn, Play & Explore the Future!
              </h1>
              <p className="mt-2 max-w-xl text-base font-medium text-[#475569]">
                Answer fun quizzes, solve shape & number patterns, and discover how
                modern technology helps humans every day.
              </p>
            </div>

            {/* Unlocked Badges */}
            <div className="rounded-3xl bg-[#F0F9FF] p-4 sm:min-w-[270px]">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0369A1]">
                <Trophy className="h-4 w-4 text-[#FACC15]" />
                Your Unlocked Badges
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {data.kids.unlockedBadges.length === 0 ? (
                  <p className="text-xs font-semibold text-[#475569]">
                    No badges unlocked yet — complete a quiz or tech match below to earn your first badge!
                  </p>
                ) : (
                  data.kids.unlockedBadges.map((badge) => (
                    <span
                      key={badge}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399] bg-[#ECFDF5] px-3 py-1 text-xs font-extrabold text-[#065F46]"
                    >
                      <StatusMark status="done" size={18} />
                      {badge}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.section>

        {/* 0. LIVE SUPABASE TEACHER-PUBLISHED ACTIVITIES */}
        <PublishedActivitiesSection onEarnStars={addKidsStars} />

        {/* 1. INTERACTIVE QUIZ ARENA */}
        <section className="mt-8 rounded-3xl border-2 border-[#BAE6FD] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0F172A]">
                🎯 Interactive Quiz Arena
              </h2>
              <p className="text-sm font-semibold text-[#475569]">
                Pick a topic and earn +10 Stars for every right answer!
              </p>
            </div>
            <div className="rounded-full bg-[#ECFDF5] px-4 py-1.5 text-sm font-extrabold text-[#065F46]">
              Session Score: {quizScore} pts
            </div>
          </div>

          {/* Topic Selector */}
          <div className="mt-5 flex flex-wrap gap-2">
            {(["Maths", "Science", "GK", "Computer Basics"] as QuizTopic[]).map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTopicChange(t)}
                  data-cursor="pointer"
                  className={`rounded-full px-4 py-2 text-sm font-extrabold transition-transform active:scale-95 ${
                    topic === t
                      ? "bg-[#38BDF8] text-white shadow-sm"
                      : "bg-[#F0F9FF] text-[#0369A1] hover:bg-[#E0F2FE]"
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>

          {/* Question Card */}
          <div className="relative mt-6 rounded-3xl bg-[#F0F9FF] p-6">
            <AnimatePresence>
              {showCelebration && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#34D399] px-4 py-1.5 text-sm font-extrabold text-white"
                >
                  🌟 Woohoo! +10 Stars Earned!
                </motion.div>
              )}
            </AnimatePresence>

            <p className="text-xs font-extrabold uppercase tracking-wider text-[#0369A1]">
              {topic} • Question {qIndex + 1} of {questions.length}
            </p>
            <h3 className="mt-2 text-xl font-extrabold text-[#0F172A]">
              {currentQ.q}
            </h3>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {currentQ.options.map((opt, idx) => {
                const isChosen = selectedOpt === idx;
                const isCorrect = idx === currentQ.answer;
                let styleClass =
                  "border-2 border-[#BAE6FD] bg-white text-[#0F172A] hover:border-[#38BDF8]";
                if (selectedOpt !== null) {
                  if (isCorrect) {
                    styleClass =
                      "border-2 border-[#34D399] bg-[#ECFDF5] text-[#065F46]";
                  } else if (isChosen) {
                    styleClass =
                      "border-2 border-[#FB7185] bg-[#FFF1F2] text-[#9F1239]";
                  }
                }

                return (
                  <motion.button
                    key={opt}
                    type="button"
                    whileHover={{ scale: selectedOpt === null ? 1.02 : 1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswer(idx)}
                    data-cursor="pointer"
                    className={`rounded-2xl p-4 text-left text-base font-bold transition-colors ${styleClass}`}
                  >
                    {opt}
                  </motion.button>
                );
              })}
            </div>

            {selectedOpt !== null && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 flex flex-col justify-between gap-3 rounded-2xl bg-white p-4 sm:flex-row sm:items-center"
              >
                <p className="text-sm font-bold text-[#0F172A]">
                  {selectedOpt === currentQ.answer
                    ? `Great job! ${currentQ.funFact}`
                    : `Nice try! ${currentQ.funFact}`}
                </p>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  data-cursor="pointer"
                  className="shrink-0 rounded-full bg-[#FB7185] px-5 py-2 text-sm font-extrabold text-white"
                >
                  Next Question →
                </button>
              </motion.div>
            )}
          </div>
        </section>

        {/* 2. THINKING & LOGIC MINI-ACTIVITIES */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Activity A: Pattern Builder */}
          <section className="rounded-3xl border-2 border-[#FDE047] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2">
              <Shapes className="h-6 w-6 text-[#EAB308]" />
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                🧩 Pattern Builder
              </h2>
            </div>
            <p className="mt-1 text-sm font-semibold text-[#475569]">
              Look closely at the sequence. Which tile comes next?
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 rounded-3xl bg-[#FEFCE8] p-5">
              {currentPattern.sequence.map((item, i) => (
                <div
                  key={i}
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl text-xl font-extrabold ${
                    item === "?"
                      ? "border-2 border-dashed border-[#EAB308] bg-white text-[#CA8A04]"
                      : "bg-white text-[#0F172A] shadow-xs"
                  }`}
                >
                  {item}
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-4 gap-2.5">
              {currentPattern.choices.map((choice) => (
                <motion.button
                  key={choice}
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handlePatternChoice(choice)}
                  data-cursor="pointer"
                  className="rounded-2xl border-2 border-[#BAE6FD] bg-[#F0F9FF] py-3 text-lg font-extrabold text-[#0F172A] hover:border-[#38BDF8]"
                >
                  {choice}
                </motion.button>
              ))}
            </div>

            {patternStatus === "correct" && (
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#ECFDF5] px-4 py-3 text-sm font-extrabold text-[#065F46]">
                <span>🎉 Spot on! +5 Stars</span>
                <button
                  type="button"
                  onClick={handleNextPattern}
                  className="rounded-full bg-[#34D399] px-3.5 py-1 text-xs text-white"
                >
                  Next Puzzle
                </button>
              </div>
            )}

            {patternStatus === "wrong" && (
              <div className="mt-4 rounded-2xl bg-[#FFF1F2] px-4 py-3 text-sm font-bold text-[#9F1239]">
                Hint: {currentPattern.hint} Try another tile!
              </div>
            )}
          </section>

          {/* Activity B: Future Tech Match */}
          <section className="rounded-3xl border-2 border-[#6EE7B7] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="h-6 w-6 text-[#10B981]" />
                <h2 className="text-xl font-extrabold text-[#0F172A]">
                  🚀 Future Tech Match
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMatchedIds([]);
                  setSelectedTool(null);
                  setMatchFeedback(null);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[#F0F9FF] px-3 py-1 text-xs font-extrabold text-[#0369A1]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
            <p className="mt-1 text-sm font-semibold text-[#475569]">
              Tap a tech tool on the left, then tap what it helps humans do!
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2.5">
                {TECH_TOOLS.map((tool) => {
                  const done = matchedIds.includes(tool.id);
                  const active = selectedTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      disabled={done}
                      onClick={() => setSelectedTool(tool.id)}
                      data-cursor="pointer"
                      className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition-transform active:scale-98 ${
                        done
                          ? "border-[#34D399] bg-[#ECFDF5] text-[#065F46]"
                          : active
                          ? "border-[#38BDF8] bg-[#E0F2FE] text-[#0369A1]"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]"
                      }`}
                    >
                      <span>{tool.label}</span>
                      {done && <CheckCircle2 className="h-4 w-4 text-[#10B981]" />}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2.5">
                {TECH_USES.map((use) => {
                  const matchedTool = TECH_TOOLS.find(
                    (t) => t.matchId === use.id && matchedIds.includes(t.id)
                  );
                  return (
                    <button
                      key={use.id}
                      type="button"
                      disabled={Boolean(matchedTool)}
                      onClick={() => handleTechMatch(use.id)}
                      data-cursor="pointer"
                      className={`w-full rounded-2xl border-2 px-4 py-3 text-left text-xs font-bold leading-snug transition-transform active:scale-98 ${
                        matchedTool
                          ? "border-[#34D399] bg-[#ECFDF5] text-[#065F46]"
                          : "border-[#BAE6FD] bg-[#F0F9FF] text-[#0F172A] hover:border-[#38BDF8]"
                      }`}
                    >
                      {use.text}
                    </button>
                  );
                })}
              </div>
            </div>

            {matchFeedback && (
              <div className="mt-4 rounded-2xl bg-[#FEF9C3] px-4 py-2.5 text-center text-sm font-extrabold text-[#854D0E]">
                {matchFeedback}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
