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

  const currentTeacher = data.staff[1] ?? data.staff[0] ?? null;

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
  const [markStudentId, setMarkStudentId] = useState("");
  const activeMarkStudentId = markStudentId || data.students[0]?.id || "";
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
      staffId: currentTeacher?.id ?? "staff-unassigned",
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
      teacher: currentTeacher?.name ?? "Class Teacher",
    });
    setHwNote("");
    setHwSaved(true);
    setTimeout(() => setHwSaved(false), 3000);
  };

  const handleUpdateMark = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(markScore);
    if (!activeMarkStudentId || Number.isNaN(numeric)) return;
    updateStudentMark(activeMarkStudentId, markSubject, numeric);
    setMarkSaved(true);
    setTimeout(() => setMarkSaved(false), 3000);
  };

  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTeacher || !leaveReason.trim()) return;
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
    <div className="min-h-screen bg-[#FFFFFF] text-[#011638]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED6A5A]">
              Teacher Daily Workspace
            </p>
            <h1 className="font-heading mt-1 text-2xl font-bold text-[#011638] sm:text-3xl">
              {currentTeacher
                ? `Welcome, ${currentTeacher.name}`
                : "Teacher Daily Workspace"}
            </h1>
            <p className="mt-1 text-sm text-[#4A5B75]">
              {currentTeacher
                ? `${currentTeacher.role} • All updates sync live to Principal & Parent portals.`
                : "No staff profile selected yet — add staff in the Principal Portal."}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/principal"
              className="rounded-full border border-[#00A5CF]/35 bg-white px-4 py-2 text-xs font-semibold text-[#011638]"
            >
              Principal View
            </Link>
            <Link
              href="/parent"
              className="rounded-full border border-[#00A5CF]/35 bg-white px-4 py-2 text-xs font-semibold text-[#011638]"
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
                <CheckCircle2 className="h-5 w-5 text-[#ED6A5A]" />
                <h2 className="font-heading text-lg font-bold text-[#011638]">
                  1-Tap Class Attendance
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#4A5B75]">
                {data.students.filter((s) => s.presentToday).length}/
                {data.students.length} Present
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {data.students.length === 0 ? (
                <div className="rounded-2xl border border-[#00A5CF]/35 bg-[#FFFFFF] p-6 text-center">
                  <p className="text-sm font-bold text-[#011638]">
                    No students enrolled yet
                  </p>
                  <p className="mt-1 text-xs text-[#4A5B75]">
                    Enroll students in the Principal Portal to take 1-tap daily attendance.
                  </p>
                  <Link
                    href="/principal"
                    className="mt-4 inline-flex items-center rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Add Student
                  </Link>
                </div>
              ) : (
                data.students.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between rounded-2xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[#011638]">
                      {student.name}
                    </p>
                    <p className="text-xs text-[#4A5B75]">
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
                ))
              )}
            </div>
          </section>

          {/* Right Column: Log Period + Post Homework */}
          <div className="space-y-6 lg:col-span-6">
            {/* 2. Log Today's Period & Topic Taught */}
            <section className="glass-light rounded-3xl p-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#ED6A5A]" />
                <h2 className="font-heading text-lg font-bold text-[#011638]">
                  Log Today&apos;s Period & Topic Taught
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#4A5B75]">
                Automatically bumps syllabus coverage % in the Principal dashboard.
              </p>

              <form onSubmit={handleLogPeriod} className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={periodGrade}
                    onChange={(e) => setPeriodGrade(e.target.value as GradeLevel)}
                    className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#ED6A5A]"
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
                    className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#ED6A5A]"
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
                  className="w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                />
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="submit"
                    data-cursor="pointer"
                    className="rounded-full bg-[#011638] px-5 py-2.5 text-xs font-semibold text-white"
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
                <ClipboardList className="h-5 w-5 text-[#ED6A5A]" />
                <h2 className="font-heading text-lg font-bold text-[#011638]">
                  Post Daily Homework
                </h2>
              </div>

              <form onSubmit={handlePostHomework} className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={hwGrade}
                    onChange={(e) => setHwGrade(e.target.value as GradeLevel)}
                    className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#ED6A5A]"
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
                    className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#ED6A5A]"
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
                  className="w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                />
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="submit"
                    data-cursor="pointer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#011638] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    <Send className="h-3.5 w-3.5 text-[#ED6A5A]" />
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
              <Award className="h-5 w-5 text-[#ED6A5A]" />
              <h2 className="font-heading text-lg font-bold text-[#011638]">
                Enter Test Marks
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#4A5B75]">
              Updates the student&apos;s live Progress Report in the Parent Portal.
            </p>

            {data.students.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-[#00A5CF]/35 bg-[#FFFFFF] p-6 text-center">
                <p className="text-sm font-bold text-[#011638]">
                  No students enrolled yet
                </p>
                <p className="mt-1 text-xs text-[#4A5B75]">
                  Add a student first to enter test marks and update progress cards.
                </p>
                <Link
                  href="/principal"
                  className="mt-4 inline-flex items-center rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
                >
                  Add Student
                </Link>
              </div>
            ) : (
              <form onSubmit={handleUpdateMark} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <select
                    value={activeMarkStudentId}
                    onChange={(e) => setMarkStudentId(e.target.value)}
                    className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#ED6A5A]"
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
                    className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#ED6A5A]"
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
                    className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-sm font-bold outline-none focus:border-[#ED6A5A]"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="submit"
                    data-cursor="pointer"
                    className="rounded-full bg-[#011638] px-5 py-2.5 text-xs font-semibold text-white"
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
            )}
          </section>

          {/* 5. Self Attendance & Leave Request Card */}
          <section className="glass-light rounded-3xl p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="h-5 w-5 text-[#ED6A5A]" />
                <h2 className="font-heading text-lg font-bold text-[#011638]">
                  My Attendance & Leave Request
                </h2>
              </div>
              {currentTeacher && (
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
              )}
            </div>

            {!currentTeacher ? (
              <div className="mt-4 rounded-2xl border border-[#00A5CF]/35 bg-[#FFFFFF] p-6 text-center">
                <p className="text-sm font-bold text-[#011638]">
                  No staff profile added yet
                </p>
                <p className="mt-1 text-xs text-[#4A5B75]">
                  Add your staff profile in the Principal Portal to mark attendance and request leave.
                </p>
                <Link
                  href="/principal"
                  className="mt-4 inline-flex items-center rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
                >
                  Add Staff Member
                </Link>
              </div>
            ) : (
              <form onSubmit={handleLeaveSubmit} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="date"
                    value={leaveDate}
                    onChange={(e) => setLeaveDate(e.target.value)}
                    className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#ED6A5A]"
                  />
                  <input
                    type="text"
                    required
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    placeholder="Reason for leave"
                    className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="submit"
                    data-cursor="pointer"
                    className="rounded-full border border-[#011638] bg-white px-5 py-2 text-xs font-semibold text-[#011638] hover:bg-[#011638] hover:text-white"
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
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
