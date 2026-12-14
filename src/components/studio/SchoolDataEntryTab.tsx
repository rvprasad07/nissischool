"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { GRADE_LEVELS, SUBJECTS, GradeLevel, SubjectName } from "@/lib/mockStore";
import {
  supabase,
  StudentRow,
  HomeworkRow,
  SyllabusLogRow,
  MarkRow,
  CalendarEventRow,
} from "@/lib/supabase";

export function SchoolDataEntryTab() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [homework, setHomework] = useState<HomeworkRow[]>([]);
  const [syllabus, setSyllabus] = useState<SyllabusLogRow[]>([]);
  const [marks, setMarks] = useState<MarkRow[]>([]);
  const [calendar, setCalendar] = useState<CalendarEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Student form
  const [stuName, setStuName] = useState("");
  const [stuRoll, setStuRoll] = useState("");
  const [stuGrade, setStuGrade] = useState<GradeLevel>("Class I");
  const [stuParent, setStuParent] = useState("");
  const [stuPhone, setStuPhone] = useState("");

  // Homework form
  const [hwGrade, setHwGrade] = useState<GradeLevel>("Class I");
  const [hwSubject, setHwSubject] = useState<SubjectName>("Mathematics");
  const [hwNote, setHwNote] = useState("");
  const [hwTeacher, setHwTeacher] = useState("");

  // Syllabus form
  const [sylGrade, setSylGrade] = useState<GradeLevel>("Class I");
  const [sylSubject, setSylSubject] = useState<SubjectName>("Mathematics");
  const [sylTopic, setSylTopic] = useState("");
  const [sylPct, setSylPct] = useState("25");

  // Marks form
  const [markStudentId, setMarkStudentId] = useState("");
  const [markSubject, setMarkSubject] = useState<SubjectName>("Mathematics");
  const [markExam, setMarkExam] = useState("Unit Test 1");
  const [markScore, setMarkScore] = useState("90");

  // Calendar form
  const [evTitle, setEvTitle] = useState("");
  const [evDate, setEvDate] = useState("");
  const [evCategory, setEvCategory] = useState("Celebration");
  const [evDesc, setEvDesc] = useState("");

  useEffect(() => {
    setEvDate((prev) => prev || new Date().toISOString().slice(0, 10));
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, hRes, syRes, mRes, cRes] = await Promise.all([
        supabase.from("students").select("*").order("created_at", { ascending: false }),
        supabase.from("homework").select("*").order("created_at", { ascending: false }),
        supabase.from("syllabus_logs").select("*").order("updated_at", { ascending: false }),
        supabase.from("marks").select("*").order("created_at", { ascending: false }),
        supabase.from("calendar_events").select("*").order("event_date", { ascending: true }),
      ]);
      if (sRes.data) setStudents(sRes.data as StudentRow[]);
      if (hRes.data) setHomework(hRes.data as HomeworkRow[]);
      if (syRes.data) setSyllabus(syRes.data as SyllabusLogRow[]);
      if (mRes.data) setMarks(mRes.data as MarkRow[]);
      if (cRes.data) setCalendar(cRes.data as CalendarEventRow[]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const addStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim() || !stuRoll.trim()) return;
    setErrorMsg(null);
    const { error } = await supabase.from("students").insert({
      roll_no: stuRoll.trim(),
      admission_no: stuRoll.trim(),
      name: stuName.trim(),
      grade: stuGrade,
      parent_name: stuParent.trim() || null,
      parent_phone: stuPhone.trim() || null,
    });
    if (error) return setErrorMsg(error.message);
    setStuName("");
    setStuRoll("");
    setStuParent("");
    setStuPhone("");
    await loadAll();
  };

  const addHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwNote.trim()) return;
    setErrorMsg(null);
    const { error } = await supabase.from("homework").insert({
      grade: hwGrade,
      subject: hwSubject,
      note: hwNote.trim(),
      teacher_name: hwTeacher.trim() || "Principal",
    });
    if (error) return setErrorMsg(error.message);
    setHwNote("");
    await loadAll();
  };

  const addSyllabus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sylTopic.trim()) return;
    setErrorMsg(null);
    const pct = Math.max(0, Math.min(100, Number(sylPct) || 0));
    const { error } = await supabase.from("syllabus_logs").insert({
      grade: sylGrade,
      subject: sylSubject,
      topic: sylTopic.trim(),
      coverage_percent: pct,
    });
    if (error) return setErrorMsg(error.message);
    setSylTopic("");
    await loadAll();
  };

  const addMark = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = markStudentId || students[0]?.id;
    if (!targetId) return;
    setErrorMsg(null);
    const score = Math.max(0, Math.min(100, Number(markScore) || 0));
    const { error } = await supabase.from("marks").insert({
      student_id: targetId,
      subject: markSubject,
      exam_name: markExam.trim() || "Assessment",
      score,
      max_score: 100,
    });
    if (error) return setErrorMsg(error.message);
    await loadAll();
  };

  const addEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    setErrorMsg(null);
    const baseEvent = {
      title: evTitle.trim(),
      event_date: evDate,
      category: evCategory,
      description: evDesc.trim() || null,
    };
    let { error } = await supabase.from("calendar_events").insert(baseEvent);
    if (error && error.message?.includes("calendar_events_event_type_check")) {
      const retry = await supabase.from("calendar_events").insert({
        ...baseEvent,
        event_type: evCategory.toLowerCase(),
      });
      error = retry.error;
    }
    if (error) return setErrorMsg(error.message);
    setEvTitle("");
    setEvDesc("");
    await loadAll();
  };

  const deleteRow = async (table: string, id: string) => {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return setErrorMsg(error.message);
    await loadAll();
  };

  if (loading) {
    return (
      <div className="glass-light rounded-2xl p-8 text-center text-sm text-[#4A5B75]">
        Loading live Supabase school records...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* 1. Students */}
      <div className="glass-light rounded-3xl p-6">
        <h2 className="font-heading text-base font-bold text-[#011638]">
          Students ({students.length})
        </h2>
        <form onSubmit={addStudent} className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <input
            type="text"
            required
            value={stuName}
            onChange={(e) => setStuName(e.target.value)}
            placeholder="Student name"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            value={stuRoll}
            onChange={(e) => setStuRoll(e.target.value)}
            placeholder="Roll No"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
          />
          <select
            value={stuGrade}
            onChange={(e) => setStuGrade(e.target.value as GradeLevel)}
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
          >
            {GRADE_LEVELS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={stuParent}
            onChange={(e) => setStuParent(e.target.value)}
            placeholder="Parent name"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
          />
          <input
            type="tel"
            value={stuPhone}
            onChange={(e) => setStuPhone(e.target.value)}
            placeholder="Parent phone"
            className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5 text-[#ED6A5A]" />
            Add Student
          </button>
        </form>
        {students.length === 0 ? (
          <p className="mt-3 text-xs text-[#4A5B75]">No students enrolled yet.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {students.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-xl border border-[#00A5CF]/25 bg-white px-3.5 py-2 text-xs"
              >
                <span>
                  <strong className="text-[#011638]">{s.name}</strong> ({s.grade} •{" "}
                  {s.roll_no})
                </span>
                <button
                  type="button"
                  onClick={() => deleteRow("students", s.id)}
                  className="text-rose-600"
                  aria-label="Delete student"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Homework & Syllabus */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-light rounded-3xl p-6">
          <h2 className="font-heading text-base font-bold text-[#011638]">
            Homework ({homework.length})
          </h2>
          <form onSubmit={addHomework} className="mt-3 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={hwGrade}
                onChange={(e) => setHwGrade(e.target.value as GradeLevel)}
                className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                value={hwSubject}
                onChange={(e) => setHwSubject(e.target.value as SubjectName)}
                className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={hwTeacher}
              onChange={(e) => setHwTeacher(e.target.value)}
              placeholder="Teacher name (optional)"
              className="w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
            />
            <textarea
              rows={2}
              required
              value={hwNote}
              onChange={(e) => setHwNote(e.target.value)}
              placeholder="Homework note..."
              className="w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
            >
              Post Homework
            </button>
          </form>
          {homework.length === 0 ? (
            <p className="mt-3 text-xs text-[#4A5B75]">No homework posted yet.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {homework.map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-xl border border-[#00A5CF]/25 bg-white px-3 py-2 text-xs"
                >
                  <span>
                    <strong>{h.grade}</strong> ({h.subject}): {h.note}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteRow("homework", h.id)}
                    className="text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-light rounded-3xl p-6">
          <h2 className="font-heading text-base font-bold text-[#011638]">
            Syllabus Logs ({syllabus.length})
          </h2>
          <form onSubmit={addSyllabus} className="mt-3 space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              <select
                value={sylGrade}
                onChange={(e) => setSylGrade(e.target.value as GradeLevel)}
                className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
              <select
                value={sylSubject}
                onChange={(e) => setSylSubject(e.target.value as SubjectName)}
                className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
              >
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                max={100}
                value={sylPct}
                onChange={(e) => setSylPct(e.target.value)}
                placeholder="%"
                className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
              />
            </div>
            <input
              type="text"
              required
              value={sylTopic}
              onChange={(e) => setSylTopic(e.target.value)}
              placeholder="Topic covered"
              className="w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
            >
              Log Syllabus Progress
            </button>
          </form>
          {syllabus.length === 0 ? (
            <p className="mt-3 text-xs text-[#4A5B75]">No syllabus logs yet.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {syllabus.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl border border-[#00A5CF]/25 bg-white px-3 py-2 text-xs"
                >
                  <span>
                    <strong>{s.grade}</strong> • {s.subject}: {s.topic} (
                    {s.coverage_percent}%)
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteRow("syllabus_logs", s.id)}
                    className="text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 3. Test Marks & Calendar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-light rounded-3xl p-6">
          <h2 className="font-heading text-base font-bold text-[#011638]">
            Test Marks ({marks.length})
          </h2>
          {students.length === 0 ? (
            <p className="mt-3 text-xs text-[#4A5B75]">
              Add a student first to record test marks.
            </p>
          ) : (
            <form onSubmit={addMark} className="mt-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={markStudentId || students[0]?.id || ""}
                  onChange={(e) => setMarkStudentId(e.target.value)}
                  className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.grade})
                    </option>
                  ))}
                </select>
                <select
                  value={markSubject}
                  onChange={(e) => setMarkSubject(e.target.value as SubjectName)}
                  className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={markExam}
                  onChange={(e) => setMarkExam(e.target.value)}
                  placeholder="Exam name"
                  className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={markScore}
                  onChange={(e) => setMarkScore(e.target.value)}
                  placeholder="Score / 100"
                  className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Mark
              </button>
            </form>
          )}
        </div>

        <div className="glass-light rounded-3xl p-6">
          <h2 className="font-heading text-base font-bold text-[#011638]">
            Calendar Events ({calendar.length})
          </h2>
          <form onSubmit={addEvent} className="mt-3 space-y-2.5">
            <input
              type="text"
              required
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Event title"
              className="w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                required
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
              />
              <select
                value={evCategory}
                onChange={(e) => setEvCategory(e.target.value)}
                className="rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
              >
                <option value="Celebration">Celebration</option>
                <option value="PTM">PTM</option>
                <option value="Holiday">Holiday</option>
                <option value="Exam">Exam</option>
              </select>
            </div>
            <input
              type="text"
              value={evDesc}
              onChange={(e) => setEvDesc(e.target.value)}
              placeholder="Short description (optional)"
              className="w-full rounded-xl border border-[#00A5CF]/35 bg-white px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
            >
              Add Event
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
