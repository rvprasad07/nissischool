"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  Sparkles,
  Lock,
} from "lucide-react";
import { GRADE_LEVELS, SUBJECTS } from "@/lib/mockStore";
import {
  supabase,
  getErrorMessage,
  KidsActivityRow,
  KidsActivityType,
  KidsActivityPayload,
} from "@/lib/supabase";

const ACTIVITY_LABELS: Record<KidsActivityType, string> = {
  mcq: "MCQ (4 Options)",
  fill_blank: "Fill in the Blank",
  match: "Match the Following",
  saq: "Short Answer (SAQ)",
  fun_game: "Fun Puzzle / Logic Game",
};

export function KidsActivityBuilderTab() {
  const [activities, setActivities] = useState<KidsActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [grade, setGrade] = useState<string>("Class I");
  const [subject, setSubject] = useState<string>("Mathematics");
  const [activityType, setActivityType] = useState<KidsActivityType>("mcq");
  const [title, setTitle] = useState("");
  const [stars, setStars] = useState(10);
  const [isPublished, setIsPublished] = useState(true);
  const [isLiveTest] = useState(false);

  // MCQ fields
  const [mcqQuestion, setMcqQuestion] = useState("");
  const [mcqOpts, setMcqOpts] = useState(["", "", "", ""]);
  const [mcqCorrect, setMcqCorrect] = useState(0);
  const [mcqFunFact, setMcqFunFact] = useState("");

  // Fill in the Blank fields
  const [blankSentence, setBlankSentence] = useState("");
  const [blankAnswer, setBlankAnswer] = useState("");
  const [blankHint, setBlankHint] = useState("");

  // Match fields
  const [matchPairs, setMatchPairs] = useState<{ left: string; right: string }[]>([
    { left: "", right: "" },
    { left: "", right: "" },
  ]);

  // SAQ fields
  const [saqPrompt, setSaqPrompt] = useState("");
  const [saqModelAnswer, setSaqModelAnswer] = useState("");
  const [saqHint, setSaqHint] = useState("");

  // Fun Game fields
  const [funSequence, setFunSequence] = useState("2, 4, 6, 8, ?");
  const [funChoices, setFunChoices] = useState("9, 10, 12, 14");
  const [funAnswer, setFunAnswer] = useState("10");
  const [funHint, setFunHint] = useState("Add 2 each time!");

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("kids_activities")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setActivities((data as KidsActivityRow[]) || []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not load kids activities."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadActivities();
  }, [loadActivities]);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setStars(10);
    setIsPublished(true);
    setMcqQuestion("");
    setMcqOpts(["", "", "", ""]);
    setMcqCorrect(0);
    setMcqFunFact("");
    setBlankSentence("");
    setBlankAnswer("");
    setBlankHint("");
    setMatchPairs([
      { left: "", right: "" },
      { left: "", right: "" },
    ]);
    setSaqPrompt("");
    setSaqModelAnswer("");
    setSaqHint("");
    setFunSequence("2, 4, 6, 8, ?");
    setFunChoices("9, 10, 12, 14");
    setFunAnswer("10");
    setFunHint("Add 2 each time!");
  };

  const buildPayload = (): KidsActivityPayload => {
    switch (activityType) {
      case "mcq":
        return {
          question: mcqQuestion.trim(),
          options: mcqOpts.map((o) => o.trim()),
          correctIndex: mcqCorrect,
          funFact: mcqFunFact.trim() || undefined,
        };
      case "fill_blank":
        return {
          sentence: blankSentence.trim(),
          answer: blankAnswer.trim(),
          hint: blankHint.trim() || undefined,
        };
      case "match":
        return {
          pairs: matchPairs
            .filter((p) => p.left.trim() && p.right.trim())
            .map((p) => ({ left: p.left.trim(), right: p.right.trim() })),
        };
      case "saq":
        return {
          prompt: saqPrompt.trim(),
          modelAnswer: saqModelAnswer.trim(),
          hint: saqHint.trim() || undefined,
        };
      case "fun_game":
        return {
          puzzleTitle: title.trim() || "Pattern Challenge",
          sequence: funSequence
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          choices: funChoices
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          puzzleAnswer: funAnswer.trim(),
          hint: funHint.trim() || undefined,
        };
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSaving(true);
    try {
      const payload = buildPayload();
      const rowData = {
        grade,
        subject,
        activity_type: activityType,
        title: title.trim() || `${subject} ${ACTIVITY_LABELS[activityType]}`,
        payload,
        stars,
        is_published: isPublished,
        is_live_test: isLiveTest,
      };

      if (editingId) {
        const { error } = await supabase
          .from("kids_activities")
          .update(rowData)
          .eq("id", editingId);
        if (error) throw error;
        setSuccessMsg("Activity updated!");
      } else {
        const { error } = await supabase.from("kids_activities").insert(rowData);
        if (error) throw error;
        setSuccessMsg("Activity created!");
      }

      resetForm();
      await loadActivities();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      setErrorMsg(getErrorMessage(err, "Failed to save activity."));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (row: KidsActivityRow) => {
    setEditingId(row.id);
    setGrade(row.grade);
    setSubject(row.subject);
    setActivityType(row.activity_type);
    setTitle(row.title);
    setStars(row.stars ?? 10);
    setIsPublished(Boolean(row.is_published));

    const p = row.payload || {};
    if (row.activity_type === "mcq") {
      setMcqQuestion(p.question || "");
      setMcqOpts([
        p.options?.[0] || "",
        p.options?.[1] || "",
        p.options?.[2] || "",
        p.options?.[3] || "",
      ]);
      setMcqCorrect(p.correctIndex ?? 0);
      setMcqFunFact(p.funFact || "");
    } else if (row.activity_type === "fill_blank") {
      setBlankSentence(p.sentence || "");
      setBlankAnswer(p.answer || "");
      setBlankHint(p.hint || "");
    } else if (row.activity_type === "match") {
      setMatchPairs(
        p.pairs?.length
          ? p.pairs
          : [
              { left: "", right: "" },
              { left: "", right: "" },
            ]
      );
    } else if (row.activity_type === "saq") {
      setSaqPrompt(p.prompt || "");
      setSaqModelAnswer(p.modelAnswer || "");
      setSaqHint(p.hint || "");
    } else if (row.activity_type === "fun_game") {
      setFunSequence((p.sequence || []).join(", "));
      setFunChoices((p.choices || []).join(", "));
      setFunAnswer(p.puzzleAnswer || "");
      setFunHint(p.hint || "");
    }
  };

  const togglePublish = async (row: KidsActivityRow) => {
    const { error } = await supabase
      .from("kids_activities")
      .update({ is_published: !row.is_published })
      .eq("id", row.id);
    if (!error) await loadActivities();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("kids_activities").delete().eq("id", id);
    if (!error) await loadActivities();
  };

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {successMsg}
        </div>
      )}

      {/* Builder Form */}
      <form onSubmit={handleSave} className="glass-light rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#011638]">
              {editingId ? "Edit Kids Zone Activity" : "Create Kids Zone Activity"}
            </h2>
            <p className="text-xs text-[#4A5B75]">
              Build class-wise MCQs, Fill in the Blanks, Match pairs, SAQs, and Fun Puzzles for /kids.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#00A5CF]/30 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-[#4A5B75]">
            <Lock className="h-3.5 w-3.5 text-[#00A5CF]" />
            Live Online Test Mode (Coming Soon)
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          >
            {GRADE_LEVELS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={activityType}
            onChange={(e) => setActivityType(e.target.value as KidsActivityType)}
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#ED6A5A]"
          >
            {(Object.keys(ACTIVITY_LABELS) as KidsActivityType[]).map((key) => (
              <option key={key} value={key}>
                {ACTIVITY_LABELS[key]}
              </option>
            ))}
          </select>

          <input
            type="number"
            min={5}
            max={50}
            value={stars}
            onChange={(e) => setStars(Number(e.target.value) || 10)}
            placeholder="Stars reward"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
          />
        </div>

        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Activity title (e.g. Fraction Challenge / Solar System Match)"
          className="w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
        />

        {/* Type-specific fields */}
        {activityType === "mcq" && (
          <div className="space-y-3 rounded-2xl border border-[#00A5CF]/25 bg-white p-4">
            <input
              type="text"
              required
              value={mcqQuestion}
              onChange={(e) => setMcqQuestion(e.target.value)}
              placeholder="Enter MCQ question..."
              className="w-full rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {mcqOpts.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="mcq-correct"
                    checked={mcqCorrect === idx}
                    onChange={() => setMcqCorrect(idx)}
                    aria-label={`Mark option ${idx + 1} as correct`}
                  />
                  <input
                    type="text"
                    required
                    value={opt}
                    onChange={(e) => {
                      const next = [...mcqOpts];
                      next[idx] = e.target.value;
                      setMcqOpts(next);
                    }}
                    placeholder={`Option ${idx + 1}`}
                    className="w-full rounded-xl border border-[#00A5CF]/35 px-3 py-2 text-sm outline-none focus:border-[#ED6A5A]"
                  />
                </div>
              ))}
            </div>
            <input
              type="text"
              value={mcqFunFact}
              onChange={(e) => setMcqFunFact(e.target.value)}
              placeholder="Fun fact / explanation shown after answering (optional)"
              className="w-full rounded-xl border border-[#00A5CF]/35 px-3.5 py-2 text-xs outline-none focus:border-[#ED6A5A]"
            />
          </div>
        )}

        {activityType === "fill_blank" && (
          <div className="space-y-3 rounded-2xl border border-[#00A5CF]/25 bg-white p-4">
            <input
              type="text"
              required
              value={blankSentence}
              onChange={(e) => setBlankSentence(e.target.value)}
              placeholder="Sentence with blank (e.g. Water boils at ___ degrees Celsius.)"
              className="w-full rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={blankAnswer}
                onChange={(e) => setBlankAnswer(e.target.value)}
                placeholder="Exact answer (e.g. 100)"
                className="rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
              />
              <input
                type="text"
                value={blankHint}
                onChange={(e) => setBlankHint(e.target.value)}
                placeholder="Hint (optional)"
                className="rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
              />
            </div>
          </div>
        )}

        {activityType === "match" && (
          <div className="space-y-2.5 rounded-2xl border border-[#00A5CF]/25 bg-white p-4">
            <p className="text-xs font-semibold text-[#4A5B75]">
              Add matching pairs (Left item → Right item):
            </p>
            {matchPairs.map((pair, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  required
                  value={pair.left}
                  onChange={(e) => {
                    const next = [...matchPairs];
                    next[idx] = { ...next[idx], left: e.target.value };
                    setMatchPairs(next);
                  }}
                  placeholder={`Left ${idx + 1}`}
                  className="rounded-xl border border-[#00A5CF]/35 px-3 py-2 text-sm sm:col-span-5"
                />
                <input
                  type="text"
                  required
                  value={pair.right}
                  onChange={(e) => {
                    const next = [...matchPairs];
                    next[idx] = { ...next[idx], right: e.target.value };
                    setMatchPairs(next);
                  }}
                  placeholder={`Right ${idx + 1}`}
                  className="rounded-xl border border-[#00A5CF]/35 px-3 py-2 text-sm sm:col-span-6"
                />
                <button
                  type="button"
                  disabled={matchPairs.length <= 2}
                  onClick={() =>
                    setMatchPairs((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 disabled:opacity-40 sm:col-span-1"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                setMatchPairs((prev) => [...prev, { left: "", right: "" }])
              }
              className="inline-flex items-center gap-1 rounded-full border border-[#00A5CF]/40 px-3.5 py-1.5 text-xs font-semibold text-[#011638]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Pair
            </button>
          </div>
        )}

        {activityType === "saq" && (
          <div className="space-y-3 rounded-2xl border border-[#00A5CF]/25 bg-white p-4">
            <textarea
              rows={2}
              required
              value={saqPrompt}
              onChange={(e) => setSaqPrompt(e.target.value)}
              placeholder="Short Answer Question prompt..."
              className="w-full rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
            <textarea
              rows={2}
              required
              value={saqModelAnswer}
              onChange={(e) => setSaqModelAnswer(e.target.value)}
              placeholder="Model answer shown to student after they submit..."
              className="w-full rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
            />
            <input
              type="text"
              value={saqHint}
              onChange={(e) => setSaqHint(e.target.value)}
              placeholder="Thinking hint (optional)"
              className="w-full rounded-xl border border-[#00A5CF]/35 px-3.5 py-2 text-xs outline-none focus:border-[#ED6A5A]"
            />
          </div>
        )}

        {activityType === "fun_game" && (
          <div className="space-y-3 rounded-2xl border border-[#00A5CF]/25 bg-white p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={funSequence}
                onChange={(e) => setFunSequence(e.target.value)}
                placeholder="Comma-separated sequence (e.g. 2, 4, 6, 8, ?)"
                className="rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
              />
              <input
                type="text"
                required
                value={funChoices}
                onChange={(e) => setFunChoices(e.target.value)}
                placeholder="Comma-separated choices (e.g. 9, 10, 12, 14)"
                className="rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
              />
              <input
                type="text"
                required
                value={funAnswer}
                onChange={(e) => setFunAnswer(e.target.value)}
                placeholder="Correct answer tile (e.g. 10)"
                className="rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
              />
              <input
                type="text"
                value={funHint}
                onChange={(e) => setFunHint(e.target.value)}
                placeholder="Hint (e.g. Add 2 each time!)"
                className="rounded-xl border border-[#00A5CF]/35 px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#011638]">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded accent-[#ED6A5A]"
            />
            Publish immediately to Kids Zone (`/kids`)
          </label>

          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-full border border-[#00A5CF]/35 px-4 py-2 text-xs font-semibold text-[#4A5B75]"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#011638] px-5 py-2.5 text-xs font-bold text-white disabled:opacity-65"
            >
              <Sparkles className="h-4 w-4 text-[#00A5CF]" />
              {saving
                ? "Saving..."
                : editingId
                ? "Update Activity"
                : "Create Activity"}
            </button>
          </div>
        </div>
      </form>

      {/* Activity List */}
      <div className="glass-light rounded-3xl p-6">
        <h3 className="font-heading text-base font-bold text-[#011638]">
          All Kids Zone Activities ({activities.length})
        </h3>
        {loading ? (
          <p className="mt-4 text-xs text-[#4A5B75]">Loading activities...</p>
        ) : activities.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[#00A5CF]/25 bg-white p-6 text-center text-xs text-[#4A5B75]">
            No Kids Zone activities created yet. Use the builder above to publish your first activity!
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {activities.map((act) => (
              <div
                key={act.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#00A5CF]/30 bg-white px-4 py-3 text-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#00A5CF]/15 px-2.5 py-0.5 font-bold text-[#011638]">
                      {act.grade}
                    </span>
                    <span className="font-semibold text-[#ED6A5A]">
                      {act.subject}
                    </span>
                    <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase text-[#4A5B75]">
                      {ACTIVITY_LABELS[act.activity_type] || act.activity_type}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#011638]">
                    {act.title}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublish(act)}
                    className={`rounded-full px-3 py-1 font-semibold ${
                      act.is_published
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {act.is_published ? "Published" : "Draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(act)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#00A5CF]/35 px-3 py-1 font-semibold text-[#011638]"
                  >
                    <Edit3 className="h-3 w-3 text-[#ED6A5A]" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(act.id)}
                    aria-label="Delete activity"
                    className="rounded-full bg-rose-50 p-1.5 text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
