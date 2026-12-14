"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Sparkles, CheckCircle2, HelpCircle, Star } from "lucide-react";
import { GRADE_LEVELS } from "@/lib/mockStore";
import { supabase, KidsActivityRow } from "@/lib/supabase";

interface PublishedActivitiesSectionProps {
  onEarnStars: (stars: number, badge?: string) => void;
}

export function PublishedActivitiesSection({
  onEarnStars,
}: PublishedActivitiesSectionProps) {
  const [activities, setActivities] = useState<KidsActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [gradeFilter, setGradeFilter] = useState<string>("All");

  // Per-activity interactive state
  const [mcqChoice, setMcqChoice] = useState<Record<string, number>>({});
  const [blankInput, setBlankInput] = useState<Record<string, string>>({});
  const [blankResult, setBlankResult] = useState<Record<string, "correct" | "wrong">>({});
  const [saqInput, setSaqInput] = useState<Record<string, string>>({});
  const [saqRevealed, setSaqRevealed] = useState<Record<string, boolean>>({});
  const [matchSelectedLeft, setMatchSelectedLeft] = useState<Record<string, string | null>>({});
  const [matchSolved, setMatchSolved] = useState<Record<string, string[]>>({});
  const [funResult, setFunResult] = useState<Record<string, "correct" | "wrong">>({});
  const [rewardedIds, setRewardedIds] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("kids_activities")
          .select("*")
          .eq("is_published", true)
          .order("created_at", { ascending: false });
        if (!error && data) {
          setActivities(data as KidsActivityRow[]);
        }
      } catch {
        // Keep empty state gracefully
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const filtered = useMemo(() => {
    if (gradeFilter === "All") return activities;
    return activities.filter((a) => a.grade === gradeFilter);
  }, [activities, gradeFilter]);

  const awardOnce = (id: string, stars: number, badge?: string) => {
    if (rewardedIds.includes(id)) return;
    setRewardedIds((prev) => [...prev, id]);
    onEarnStars(stars || 10, badge);
  };

  return (
    <section className="mt-8 rounded-3xl border-2 border-[#BAE6FD] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E0F2FE] px-3 py-1 text-xs font-extrabold text-[#0369A1]">
            <Sparkles className="h-3.5 w-3.5" />
            Teacher-Published Class Activities
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-[#0F172A]">
            📚 Classroom Challenges
          </h2>
          <p className="text-sm font-semibold text-[#475569]">
            Pick your class and solve MCQs, Fill in the Blanks, Match pairs, SAQs, and Fun Puzzles!
          </p>
        </div>
      </div>

      {/* Grade Filter */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setGradeFilter("All")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold ${
            gradeFilter === "All"
              ? "bg-[#38BDF8] text-white"
              : "bg-[#F0F9FF] text-[#0369A1]"
          }`}
        >
          All Classes
        </button>
        {GRADE_LEVELS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGradeFilter(g)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold ${
              gradeFilter === g
                ? "bg-[#38BDF8] text-white"
                : "bg-[#F0F9FF] text-[#0369A1]"
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-6 text-sm font-semibold text-[#475569]">
          Loading published activities...
        </p>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border-2 border-dashed border-[#BAE6FD] bg-[#F0F9FF] p-6 text-center">
          <p className="text-sm font-extrabold text-[#0F172A]">
            No published classroom activities for {gradeFilter} yet!
          </p>
          <p className="mt-1 text-xs font-semibold text-[#475569]">
            Play the Quiz Arena, Pattern Builder, and Future Tech Match below to earn stars.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filtered.map((act) => {
            const p = act.payload || {};
            const isRewarded = rewardedIds.includes(act.id);

            return (
              <div
                key={act.id}
                className="rounded-3xl border-2 border-[#BAE6FD] bg-[#F0F9FF]/60 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#0369A1]">
                      {act.grade}
                    </span>
                    <span className="text-xs font-extrabold text-[#FB7185]">
                      {act.subject}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF08A] px-2.5 py-0.5 text-xs font-extrabold text-[#854D0E]">
                    <Star className="h-3 w-3 fill-[#FACC15] text-[#CA8A04]" />
                    +{act.stars || 10} Stars
                  </span>
                </div>

                <h3 className="mt-2 text-lg font-extrabold text-[#0F172A]">
                  {act.title}
                </h3>

                {/* 1. MCQ */}
                {act.activity_type === "mcq" && (
                  <div className="mt-3 space-y-2.5">
                    <p className="text-sm font-bold text-[#0F172A]">
                      {p.question}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {(p.options || []).map((opt, idx) => {
                        const chosen = mcqChoice[act.id];
                        const isChosen = chosen === idx;
                        const isCorrect = idx === p.correctIndex;
                        let cls = "border-[#BAE6FD] bg-white text-[#0F172A]";
                        if (chosen !== undefined) {
                          if (isCorrect)
                            cls = "border-[#34D399] bg-[#ECFDF5] text-[#065F46]";
                          else if (isChosen)
                            cls = "border-[#FB7185] bg-[#FFF1F2] text-[#9F1239]";
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              if (chosen !== undefined) return;
                              setMcqChoice((prev) => ({ ...prev, [act.id]: idx }));
                              if (isCorrect) {
                                awardOnce(act.id, act.stars, "Class Star");
                              }
                            }}
                            className={`rounded-2xl border-2 px-3.5 py-2.5 text-left text-xs font-bold ${cls}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {mcqChoice[act.id] !== undefined && p.funFact && (
                      <p className="rounded-xl bg-white p-3 text-xs font-bold text-[#0369A1]">
                        💡 {p.funFact}
                      </p>
                    )}
                  </div>
                )}

                {/* 2. FILL IN THE BLANK */}
                {act.activity_type === "fill_blank" && (
                  <div className="mt-3 space-y-2.5">
                    <p className="text-sm font-bold text-[#0F172A]">
                      {p.sentence}
                    </p>
                    {p.hint && (
                      <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569]">
                        <HelpCircle className="h-3.5 w-3.5 text-[#0369A1]" />
                        Hint: {p.hint}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={blankInput[act.id] || ""}
                        onChange={(e) =>
                          setBlankInput((prev) => ({
                            ...prev,
                            [act.id]: e.target.value,
                          }))
                        }
                        placeholder="Type your answer..."
                        className="flex-1 rounded-xl border-2 border-[#BAE6FD] bg-white px-3 py-2 text-sm font-bold outline-none focus:border-[#38BDF8]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const guess = (blankInput[act.id] || "").trim().toLowerCase();
                          const expected = (p.answer || "").trim().toLowerCase();
                          if (guess && guess === expected) {
                            setBlankResult((prev) => ({ ...prev, [act.id]: "correct" }));
                            awardOnce(act.id, act.stars, "Word Whiz");
                          } else {
                            setBlankResult((prev) => ({ ...prev, [act.id]: "wrong" }));
                          }
                        }}
                        className="rounded-full bg-[#38BDF8] px-4 py-2 text-xs font-extrabold text-white"
                      >
                        Check
                      </button>
                    </div>
                    {blankResult[act.id] === "correct" && (
                      <p className="rounded-xl bg-[#ECFDF5] px-3 py-2 text-xs font-extrabold text-[#065F46]">
                        🎉 Correct! +{act.stars} Stars earned!
                      </p>
                    )}
                    {blankResult[act.id] === "wrong" && (
                      <p className="rounded-xl bg-[#FFF1F2] px-3 py-2 text-xs font-bold text-[#9F1239]">
                        Not quite — check your spelling or hint and try again!
                      </p>
                    )}
                  </div>
                )}

                {/* 3. MATCH THE FOLLOWING */}
                {act.activity_type === "match" && (
                  <div className="mt-3 space-y-2.5">
                    <p className="text-xs font-bold text-[#475569]">
                      Tap an item on the left, then tap its match on the right:
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        {(p.pairs || []).map((pair, idx) => {
                          const solved = (matchSolved[act.id] || []).includes(pair.left);
                          const selected = matchSelectedLeft[act.id] === pair.left;
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={solved}
                              onClick={() =>
                                setMatchSelectedLeft((prev) => ({
                                  ...prev,
                                  [act.id]: pair.left,
                                }))
                              }
                              className={`w-full rounded-xl border-2 px-3 py-2 text-left text-xs font-bold ${
                                solved
                                  ? "border-[#34D399] bg-[#ECFDF5] text-[#065F46]"
                                  : selected
                                  ? "border-[#38BDF8] bg-[#E0F2FE] text-[#0369A1]"
                                  : "border-[#BAE6FD] bg-white text-[#0F172A]"
                              }`}
                            >
                              {pair.left}
                            </button>
                          );
                        })}
                      </div>
                      <div className="space-y-2">
                        {[...(p.pairs || [])]
                          .reverse()
                          .map((pair, idx) => {
                            const solved = (matchSolved[act.id] || []).includes(pair.left);
                            return (
                              <button
                                key={idx}
                                type="button"
                                disabled={solved}
                                onClick={() => {
                                  const pickedLeft = matchSelectedLeft[act.id];
                                  if (!pickedLeft) return;
                                  if (pickedLeft === pair.left) {
                                    const nextSolved = [
                                      ...(matchSolved[act.id] || []),
                                      pair.left,
                                    ];
                                    setMatchSolved((prev) => ({
                                      ...prev,
                                      [act.id]: nextSolved,
                                    }));
                                    setMatchSelectedLeft((prev) => ({
                                      ...prev,
                                      [act.id]: null,
                                    }));
                                    if (nextSolved.length === (p.pairs || []).length) {
                                      awardOnce(act.id, act.stars, "Match Master");
                                    }
                                  }
                                }}
                                className={`w-full rounded-xl border-2 px-3 py-2 text-left text-xs font-bold ${
                                  solved
                                    ? "border-[#34D399] bg-[#ECFDF5] text-[#065F46]"
                                    : "border-[#BAE6FD] bg-white text-[#0F172A] hover:border-[#38BDF8]"
                                }`}
                              >
                                {pair.right}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. SHORT ANSWER QUESTION (SAQ) */}
                {act.activity_type === "saq" && (
                  <div className="mt-3 space-y-2.5">
                    <p className="text-sm font-bold text-[#0F172A]">{p.prompt}</p>
                    {p.hint && (
                      <p className="text-xs font-semibold text-[#475569]">
                        💡 Hint: {p.hint}
                      </p>
                    )}
                    <textarea
                      rows={2}
                      value={saqInput[act.id] || ""}
                      onChange={(e) =>
                        setSaqInput((prev) => ({ ...prev, [act.id]: e.target.value }))
                      }
                      placeholder="Write your short answer here..."
                      className="w-full rounded-xl border-2 border-[#BAE6FD] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#38BDF8]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSaqRevealed((prev) => ({ ...prev, [act.id]: true }));
                        if ((saqInput[act.id] || "").trim().length > 0) {
                          awardOnce(act.id, act.stars, "Bright Thinker");
                        }
                      }}
                      className="rounded-full bg-[#38BDF8] px-4 py-2 text-xs font-extrabold text-white"
                    >
                      Submit &amp; Compare Answer
                    </button>
                    {saqRevealed[act.id] && (
                      <div className="rounded-xl bg-[#ECFDF5] p-3 text-xs font-bold text-[#065F46]">
                        Model Answer: {p.modelAnswer}
                      </div>
                    )}
                  </div>
                )}

                {/* 5. FUN PUZZLE / LOGIC GAME */}
                {act.activity_type === "fun_game" && (
                  <div className="mt-3 space-y-3">
                    <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-[#FEFCE8] p-3">
                      {(p.sequence || []).map((tile, idx) => (
                        <span
                          key={idx}
                          className={`flex h-10 min-w-[2.5rem] items-center justify-center rounded-xl px-2 text-sm font-extrabold ${
                            tile === "?"
                              ? "border-2 border-dashed border-[#EAB308] bg-white text-[#CA8A04]"
                              : "bg-white text-[#0F172A]"
                          }`}
                        >
                          {tile}
                        </span>
                      ))}
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {(p.choices || []).map((choice, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (choice === p.puzzleAnswer) {
                              setFunResult((prev) => ({ ...prev, [act.id]: "correct" }));
                              awardOnce(act.id, act.stars, "Puzzle Pro");
                            } else {
                              setFunResult((prev) => ({ ...prev, [act.id]: "wrong" }));
                            }
                          }}
                          className="rounded-xl border-2 border-[#BAE6FD] bg-white py-2 text-xs font-extrabold text-[#0F172A] hover:border-[#38BDF8]"
                        >
                          {choice}
                        </button>
                      ))}
                    </div>
                    {funResult[act.id] === "correct" && (
                      <p className="rounded-xl bg-[#ECFDF5] px-3 py-2 text-xs font-extrabold text-[#065F46]">
                        🎉 Spot on! +{act.stars} Stars earned!
                      </p>
                    )}
                    {funResult[act.id] === "wrong" && (
                      <p className="rounded-xl bg-[#FFF1F2] px-3 py-2 text-xs font-bold text-[#9F1239]">
                        {p.hint ? `Hint: ${p.hint}` : "Try another tile!"}
                      </p>
                    )}
                  </div>
                )}

                {isRewarded && (
                  <div className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-[#065F46]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                    Completed!
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
