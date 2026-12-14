"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  UserCheck,
  BookOpen,
  Calendar,
  Award,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { StatusMark } from "@/components/ui/StatusMark";
import { useSchoolStore, SUBJECTS } from "@/lib/mockStore";

export default function ParentPortalPage() {
  const { data } = useSchoolStore();
  const [selectedId, setSelectedId] = useState(data.students[0]?.id ?? "stu-1");

  const child = useMemo(
    () => data.students.find((s) => s.id === selectedId) ?? data.students[0],
    [data.students, selectedId]
  );

  const classHomework = useMemo(
    () => data.homework.filter((h) => h.grade === child?.grade),
    [data.homework, child?.grade]
  );

  const classSyllabus = useMemo(
    () => data.syllabus.filter((s) => s.grade === child?.grade),
    [data.syllabus, child?.grade]
  );

  const averageMarks = useMemo(() => {
    if (!child) return 0;
    const vals = Object.values(child.marks);
    return vals.length
      ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length)
      : 0;
  }, [child]);

  if (!child) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] text-[#011638]">
        <SiteHeader />
        <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="glass-light rounded-3xl p-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED6A5A]">
              Parent Companion Portal
            </p>
            <h1 className="font-heading mt-2 text-2xl font-bold text-[#011638] sm:text-3xl">
              No student profiles linked yet
            </h1>
            <p className="mt-2 text-sm text-[#4A5B75]">
              Once a student is enrolled, you will see daily attendance, homework,
              test marks, and upcoming school dates here.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/principal"
                className="rounded-full bg-[#011638] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Add Student in Principal Portal
              </Link>
              <Link
                href="/kids"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/50 bg-[#F0F9FF] px-5 py-2.5 text-xs font-semibold text-[#0369A1]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FACC15]" />
                Open Kids Zone
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#011638]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header + Child Selector */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED6A5A]">
              Parent Companion Portal
            </p>
            <h1 className="font-heading mt-1 text-2xl font-bold text-[#011638] sm:text-3xl">
              Hello, {child.parentName}
            </h1>
            <p className="mt-1 text-sm text-[#4A5B75]">
              Follow your child&apos;s daily attendance, homework, marks, and
              upcoming school dates.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={child.id}
              onChange={(e) => setSelectedId(e.target.value)}
              aria-label="Select Child"
              className="rounded-full border border-[#00A5CF]/35 bg-white px-4 py-2 text-xs font-semibold text-[#011638] outline-none focus:border-[#ED6A5A]"
            >
              {data.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {s.grade} ({s.rollNo})
                </option>
              ))}
            </select>

            <Link
              href="/kids"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/50 bg-[#F0F9FF] px-4 py-2 text-xs font-semibold text-[#0369A1]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FACC15]" />
              Open Kids Zone
            </Link>
          </div>
        </div>

        {/* Child Summary + Attendance Calendar */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-light rounded-3xl p-6 lg:col-span-5">
            <div className="flex items-start justify-between">
              <div>
                <span className="rounded-full border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#ED6A5A]">
                  {child.grade} • {child.rollNo}
                </span>
                <h2 className="font-heading mt-3 text-2xl font-bold text-[#011638]">
                  {child.name}
                </h2>
                <p className="mt-1 text-xs text-[#4A5B75]">
                  Teacher Note: {child.remarks}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusMark
                  status={child.presentToday ? "done" : "warning"}
                  size={24}
                />
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    child.presentToday
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {child.presentToday ? "In School Today" : "Absent Today"}
                </span>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#00A5CF]/35 bg-[#FFFFFF] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#011638]">
                  <UserCheck className="h-4 w-4 text-[#ED6A5A]" />
                  This Week&apos;s Attendance
                </span>
                <span className="font-bold text-[#011638]">
                  {child.attendancePercent}% Overall
                </span>
              </div>

              <div className="mt-3 grid grid-cols-6 gap-2">
                {child.attendanceDays.map((day) => (
                  <div
                    key={day.date}
                    className="flex flex-col items-center rounded-xl border border-[#00A5CF]/35 bg-white py-2 text-xs"
                  >
                    <span className="text-[10px] text-[#4A5B75]">
                      {day.date}
                    </span>
                    <span
                      className={`mt-1 font-bold ${
                        day.status === "P"
                          ? "text-emerald-600"
                          : day.status === "A"
                          ? "text-rose-600"
                          : "text-[#ED6A5A]"
                      }`}
                    >
                      {day.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Progress Report & Test Marks */}
          <div className="glass-light rounded-3xl p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-[#ED6A5A]" />
                <h2 className="font-heading text-lg font-bold text-[#011638]">
                  Progress Report & Test Marks
                </h2>
              </div>
              <span className="rounded-full bg-[#011638] px-3 py-1 text-xs font-semibold text-[#FFFFFF]">
                Overall Average: {averageMarks}%
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {SUBJECTS.map((subject) => {
                const score = child.marks[subject] ?? 0;
                return (
                  <div key={subject} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#011638]">
                        {subject}
                      </span>
                      <span className="font-bold text-[#ED6A5A]">
                        {score} / 100
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FFFFFF]">
                      <div
                        className="h-full rounded-full bg-[#011638] transition-all duration-300"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Homework & Class Progress + Important Dates */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="glass-light rounded-3xl p-6 lg:col-span-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#ED6A5A]" />
              <h2 className="font-heading text-lg font-bold text-[#011638]">
                Today&apos;s Homework & Class Progress
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              {classHomework.length === 0 ? (
                <p className="rounded-2xl border border-[#00A5CF]/35 bg-[#FFFFFF] p-4 text-xs text-[#4A5B75]">
                  No new homework posted for {child.grade} yet today.
                </p>
              ) : (
                classHomework.map((hw) => (
                  <div
                    key={hw.id}
                    className="rounded-2xl border border-[#00A5CF]/35 bg-[#FFFFFF] p-4"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#ED6A5A]">
                        {hw.subject}
                      </span>
                      <span className="text-[#4A5B75]">
                        {hw.teacher} • {hw.date}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#011638]">
                      {hw.note}
                    </p>
                  </div>
                ))
              )}

              {classSyllabus.length > 0 && (
                <div className="pt-2">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#4A5B75]">
                    Recent Topics Covered in {child.grade}
                  </p>
                  <div className="space-y-2">
                    {classSyllabus.map((syl) => (
                      <div
                        key={syl.id}
                        className="flex items-center justify-between rounded-xl border border-[#00A5CF]/35 bg-white px-3.5 py-2.5 text-xs"
                      >
                        <span className="inline-flex items-center gap-2 font-medium text-[#011638]">
                          <StatusMark
                            status={syl.coveragePercent >= 100 ? "done" : "running"}
                            progress={syl.coveragePercent / 100}
                            size={22}
                          />
                          {syl.subject}: {syl.lastTopic}
                        </span>
                        <span className="font-bold text-[#ED6A5A]">
                          {syl.coveragePercent}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Upcoming Important Dates & Holidays */}
          <div className="glass-light rounded-3xl p-6 lg:col-span-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#ED6A5A]" />
              <h2 className="font-heading text-lg font-bold text-[#011638]">
                Upcoming Important Dates & Holidays
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              {data.calendar.length === 0 ? (
                <p className="rounded-2xl border border-[#00A5CF]/35 bg-[#FFFFFF] p-4 text-xs text-[#4A5B75]">
                  No upcoming events or holidays scheduled yet.
                </p>
              ) : (
                data.calendar.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-start justify-between gap-4 rounded-2xl border border-[#00A5CF]/35 bg-[#FFFFFF] p-4"
                  >
                    <div>
                      <span className="inline-block rounded-full border border-[#00A5CF]/35 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#ED6A5A]">
                        {ev.category}
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-[#011638]">
                        {ev.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#4A5B75]">
                        {ev.description}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-bold text-[#011638]">
                      {ev.date}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
