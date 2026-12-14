"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  BookOpen,
  ClipboardList,
  Award,
  CalendarClock,
  Send,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { StatusMark } from "@/components/ui/StatusMark";
import {
  useSchoolStore,
  GRADE_LEVELS,
  SUBJECTS,
  GradeLevel,
  SubjectName,
} from "@/lib/mockStore";

export default function StaffWorkspacePage() {
  const {
    data,
    toggleStudentAttendance,
    toggleStaffPresence,
    logPeriodAndTopic,
    addHomework,
    updateStudentMark,
    submitLeaveRequest,
  } = useSchoolStore();

  const currentTeacher = data.staff[1] ?? data.staff[0];

  // Log Period & Topic state
  const [periodGrade, setPeriodGrade] = useState<GradeLevel>("Class V");
  const [periodSubject, setPeriodSubject] = useState<SubjectName>("Mathematics");
  const [topicText, setTopicText] = useState("");
  const [periodSaved, setPeriodSaved] = useState(false);

  // Homework state
  const [hwGrade, setHwGrade] = useState<GradeLevel>("Class V");
  const [hwSubject, setHwSubject] = useState<SubjectName>("Mathematics");
  const [hwNote, setHwNote] = useState("");
  const [hwSaved, setHwSaved] = useState(false);

  // Test Marks state
  const [markStudentId, setMarkStudentId] = useState(data.students[0]?.id ?? "");
  const [markSubject, setMarkSubject] = useState<SubjectName>("Mathematics");
  const [markScore, setMarkScore] = useState("92");
  const [markSaved, setMarkSaved] = useState(false);

  // Leave request state
  const [leaveDate, setLeaveDate] = useState("2026-12-18");
  const [leaveReason, setLeaveReason] = useState("");
  const [leaveSaved, setLeaveSaved] = useState(false);

  const handleLogPeriod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicText.trim()) return;
    logPeriodAndTopic({
      staffId: currentTeacher.id,
      grade: periodGrade,
      subject: periodSubject,
      topic: topicText.trim(),
    });
    setTopicText("");
    setPeriodSaved(true);
    setTimeout(() => setPeriodSaved(false), 3000);
  };

  const handlePostHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwNote.trim()) return;
    addHomework({
      grade: hwGrade,
      subject: hwSubject,
      note: hwNote.trim(),
      teacher: currentTeacher.name,
    });
    setHwNote("");
    setHwSaved(true);
    setTimeout(() => setHwSaved(false), 3000);
  };

  const handleUpdateMark = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(markScore);
    if (!markStudentId || Number.isNaN(numeric)) return;
    updateStudentMark(markStudentId, markSubject, numeric);
    setMarkSaved(true);
    setTimeout(() => setMarkSaved(false), 3000);
  };

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) return;
    submitLeaveRequest({
      staffId: currentTeacher.id,
      staffName: currentTeacher.name,
      date: leaveDate,
      reason: leaveReason.trim(),
    });
    setLeaveReason("");
    setLeaveSaved(true);
    setTimeout(() => setLeaveSaved(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#2B1D12]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B92B27]">
              Teacher Daily Workspace
            </p>
            <h1 className="font-heading mt-1 text-2xl font-bold text-[#2B1D12] sm:text-3xl">
              Welcome, {currentTeacher.name}
            </h1>
            <p className="mt-1 text-sm text-[#6B5847]">
              {currentTeacher.role} • All updates sync live to Principal & Parent
              portals.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/principal"
              className="rounded-full border border-[#D4A83C]/35 bg-white px-4 py-2 text-xs font-semibold text-[#2B1D12]"
            >
              Principal View
            </Link>
            <Link
              href="/parent"
              className="rounded-full border border-[#D4A83C]/35 bg-white px-4 py-2 text-xs font-semibold text-[#2B1D12]"
            >
              Parent View
            </Link>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 1. Quick 1-Tap Class Attendance Checklist */}
          <section className="glass-light rounded-3xl p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-[#B92B27]" />
                <h2 className="font-heading text-lg font-bold text-[#2B1D12]">
                  1-Tap Class Attendance
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#6B5847]">
                {data.students.filter((s) => s.presentToday).length}/
                {data.students.length} Present
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {data.students.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between rounded-2xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#2B1D12]">
                      {student.name}
                    </p>
                    <p className="text-xs text-[#6B5847]">
                      {student.grade} • {student.rollNo}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <StatusMark
                      status={student.presentToday ? "done" : "warning"}
                      size={24}
                    />
                    <button
                      type="button"
                      onClick={() => toggleStudentAttendance(student.id)}
                      data-cursor="pointer"
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                        student.presentToday
                          ? "bg-emerald-600 text-white"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {student.presentToday ? "Present ✓" : "Absent"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Right Column: Log Period + Post Homework */}
          <div className="space-y-6 lg:col-span-6">
            {/* 2. Log Today's Period & Topic Taught */}
            <section className="glass-light rounded-3xl p-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#B92B27]" />
                <h2 className="font-heading text-lg font-bold text-[#2B1D12]">
                  Log Today&apos;s Period & Topic Taught
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#6B5847]">
                Automatically bumps syllabus coverage % in the Principal dashboard.
              </p>

              <form onSubmit={handleLogPeriod} className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={periodGrade}
                    onChange={(e) => setPeriodGrade(e.target.value as GradeLevel)}
                    className="rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#B92B27]"
                  >
                    {GRADE_LEVELS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  <select
                    value={periodSubject}
                    onChange={(e) => setPeriodSubject(e.target.value as SubjectName)}
                    className="rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#B92B27]"
                  >
                    {SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  required
                  value={topicText}
                  onChange={(e) => setTopicText(e.target.value)}
                  placeholder="Topic taught today (e.g. Multiplying Fractions)"
                  className="w-full rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-2.5 text-sm outline-none focus:border-[#B92B27]"
                />
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="submit"
                    data-cursor="pointer"
                    className="rounded-full bg-[#2B1D12] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    Log Period (+4% Syllabus)
                  </button>
                  {periodSaved && (
                    <span className="text-xs font-semibold text-emerald-700">
                      Logged & synced!
                    </span>
                  )}
                </div>
              </form>
            </section>

            {/* 3. Post Daily Homework */}
            <section className="glass-light rounded-3xl p-6">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-[#B92B27]" />
                <h2 className="font-heading text-lg font-bold text-[#2B1D12]">
                  Post Daily Homework
                </h2>
              </div>

              <form onSubmit={handlePostHomework} className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={hwGrade}
                    onChange={(e) => setHwGrade(e.target.value as GradeLevel)}
                    className="rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#B92B27]"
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
                    className="rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#B92B27]"
                  >
                    {SUBJECTS.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  required
                  value={hwNote}
                  onChange={(e) => setHwNote(e.target.value)}
                  placeholder="Write a clear homework note for students and parents..."
                  className="w-full rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-4 py-2.5 text-sm outline-none focus:border-[#B92B27]"
                />
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="submit"
                    data-cursor="pointer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2B1D12] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <Send className="h-3.5 w-3.5 text-[#B92B27]" />
                    Publish Homework
                  </button>
                  {hwSaved && (
                    <StatusMark status="done" size={22} label="Visible in Parent Portal!" />
                  )}
                </div>
              </form>
            </section>
          </div>

          {/* 4. Enter Test Marks */}
          <section className="glass-light rounded-3xl p-6 lg:col-span-6">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-[#B92B27]" />
              <h2 className="font-heading text-lg font-bold text-[#2B1D12]">
                Enter Test Marks
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#6B5847]">
              Updates the student&apos;s live Progress Report in the Parent Portal.
            </p>

            <form onSubmit={handleUpdateMark} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <select
                  value={markStudentId}
                  onChange={(e) => setMarkStudentId(e.target.value)}
                  className="rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#B92B27]"
                >
                  {data.students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.grade})
                    </option>
                  ))}
                </select>
                <select
                  value={markSubject}
                  onChange={(e) => setMarkSubject(e.target.value as SubjectName)}
                  className="rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#B92B27]"
                >
                  {SUBJECTS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  max={100}
                  required
                  value={markScore}
                  onChange={(e) => setMarkScore(e.target.value)}
                  placeholder="Marks / 100"
                  className="rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3 py-2.5 text-sm font-bold outline-none focus:border-[#B92B27]"
                />
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  data-cursor="pointer"
                  className="rounded-full bg-[#2B1D12] px-5 py-2.5 text-xs font-semibold text-white"
                >
                  Save Test Mark
                </button>
                {markSaved && (
                  <span className="text-xs font-semibold text-emerald-700">
                    Progress card updated!
                  </span>
                )}
              </div>
            </form>
          </section>

          {/* 5. Self Attendance & Leave Request Card */}
          <section className="glass-light rounded-3xl p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-[#B92B27]" />
                <h2 className="font-heading text-lg font-bold text-[#2B1D12]">
                  My Attendance & Leave Request
                </h2>
              </div>
              <button
                type="button"
                onClick={() => toggleStaffPresence(currentTeacher.id)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                  currentTeacher.present
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                {currentTeacher.present ? "Marked Present" : "Marked Absent"}
              </button>
            </div>

            <form onSubmit={handleLeaveSubmit} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="date"
                  value={leaveDate}
                  onChange={(e) => setLeaveDate(e.target.value)}
                  className="rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#B92B27]"
                />
                <input
                  type="text"
                  required
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="Reason for leave"
                  className="rounded-xl border border-[#D4A83C]/35 bg-[#FAF6EE] px-3.5 py-2.5 text-sm outline-none focus:border-[#B92B27]"
                />
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="submit"
                  data-cursor="pointer"
                  className="rounded-full border border-[#2B1D12] bg-white px-5 py-2 text-xs font-semibold text-[#2B1D12] hover:bg-[#2B1D12] hover:text-white"
                >
                  Submit Leave Request
                </button>
                {leaveSaved && (
                  <span className="text-xs font-semibold text-emerald-700">
                    Sent to Principal!
                  </span>
                )}
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
