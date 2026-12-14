"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Users,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Award,
  AlertCircle,
  Plus,
  Edit3,
  RotateCcw,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { RubberSegment } from "@/components/ui/RubberSegment";
import { StatusMark } from "@/components/ui/StatusMark";
import {
  useSchoolStore,
  GRADE_LEVELS,
  CalendarEvent,
} from "@/lib/mockStore";

type TabId = "staff" | "students" | "syllabus" | "calendar";

export default function PrincipalPage() {
  const {
    data,
    toggleStaffPresence,
    addCalendarEvent,
    updateCalendarEvent,
    approveLeaveRequest,
    resetDemoData,
  } = useSchoolStore();

  const [activeTab, setActiveTab] = useState<TabId>("staff");
  const [gradeFilter, setGradeFilter] = useState<string>("All");

  // Calendar add/edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState("");
  const [evDate, setEvDate] = useState("2026-12-28");
  const [evCategory, setEvCategory] =
    useState<CalendarEvent["category"]>("Celebration");
  const [evDesc, setEvDesc] = useState("");

  // KPI calculations
  const studentAttendancePct = useMemo(() => {
    if (!data.students.length) return 0;
    const presentCount = data.students.filter((s) => s.presentToday).length;
    return Math.round((presentCount / data.students.length) * 100);
  }, [data.students]);

  const staffPresentCount = useMemo(
    () => data.staff.filter((s) => s.present).length,
    [data.staff]
  );

  const overallSyllabusPct = useMemo(() => {
    if (!data.syllabus.length) return 0;
    const sum = data.syllabus.reduce((acc, s) => acc + s.coveragePercent, 0);
    return Math.round(sum / data.syllabus.length);
  }, [data.syllabus]);

  const nextEvent = useMemo(() => {
    const sorted = [...data.calendar].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    return sorted[0] ?? null;
  }, [data.calendar]);

  const daysUntilNextEvent = useMemo(() => {
    if (!nextEvent) return 0;
    const now = new Date("2026-12-13T00:00:00");
    const target = new Date(`${nextEvent.date}T00:00:00`);
    const diff = Math.ceil(
      (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    return Math.max(0, diff);
  }, [nextEvent]);

  const studentsWithAverage = useMemo(() => {
    return data.students.map((s) => {
      const vals = Object.values(s.marks);
      const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      return { ...s, avg };
    });
  }, [data.students]);

  const topPerformers = useMemo(
    () => [...studentsWithAverage].sort((a, b) => b.avg - a.avg).slice(0, 3),
    [studentsWithAverage]
  );

  const needsSupport = useMemo(
    () => studentsWithAverage.filter((s) => s.avg < 75 || s.attendancePercent < 87),
    [studentsWithAverage]
  );

  const filteredSyllabus = useMemo(() => {
    if (gradeFilter === "All") return data.syllabus;
    return data.syllabus.filter((s) => s.grade === gradeFilter);
  }, [data.syllabus, gradeFilter]);

  const handleCalendarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDate) return;
    if (editingId) {
      updateCalendarEvent(editingId, {
        title: evTitle.trim(),
        date: evDate,
        category: evCategory,
        description: evDesc.trim() || "School event scheduled by Principal.",
      });
      setEditingId(null);
    } else {
      addCalendarEvent({
        title: evTitle.trim(),
        date: evDate,
        category: evCategory,
        description: evDesc.trim() || "School event scheduled by Principal.",
      });
    }
    setEvTitle("");
    setEvDesc("");
  };

  const startEditEvent = (ev: CalendarEvent) => {
    setEditingId(ev.id);
    setEvTitle(ev.title);
    setEvDate(ev.date);
    setEvCategory(ev.category);
    setEvDesc(ev.description);
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#011638]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED6A5A]">
              Principal Command Center
            </p>
            <h1 className="font-heading mt-1 text-2xl font-bold text-[#011638] sm:text-3xl">
              Nissi School Operations Overview
            </h1>
            <p className="mt-1 text-sm text-[#4A5B75]">
              Live sync across Staff Workspace and Parent Portal.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/staff"
              className="rounded-full border border-[#00A5CF]/35 bg-white px-4 py-2 text-xs font-semibold text-[#011638] hover:border-[#ED6A5A]"
            >
              Open Staff View
            </Link>
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#00A5CF]/35 bg-white px-4 py-2 text-xs font-semibold text-[#4A5B75] hover:text-[#011638]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>

        {/* Top KPI Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="glass-light rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#4A5B75]">
                Today&apos;s Student Attendance
              </span>
              <Users className="h-4 w-4 text-[#ED6A5A]" />
            </div>
            <p className="font-heading mt-2 text-3xl font-bold text-[#011638]">
              {studentAttendancePct}%
            </p>
            <p className="mt-1 text-xs text-[#4A5B75]">
              {data.students.filter((s) => s.presentToday).length} of{" "}
              {data.students.length} tracked students present
            </p>
          </div>

          <div className="glass-light rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#4A5B75]">
                Staff Present / Absent
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="font-heading mt-2 text-3xl font-bold text-[#011638]">
              {staffPresentCount}{" "}
              <span className="text-lg font-normal text-[#4A5B75]">
                / {data.staff.length - staffPresentCount} absent
              </span>
            </p>
            <p className="mt-1 text-xs text-[#4A5B75]">
              {data.leaveRequests.filter((r) => r.status === "Pending").length}{" "}
              pending leave request(s)
            </p>
          </div>

          <div className="glass-light rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#4A5B75]">
                Overall Syllabus Coverage
              </span>
              <BookOpen className="h-4 w-4 text-[#ED6A5A]" />
            </div>
            <p className="font-heading mt-2 text-3xl font-bold text-[#011638]">
              {overallSyllabusPct}%
            </p>
            <p className="mt-1 text-xs text-[#4A5B75]">
              Across {data.syllabus.length} active class subjects
            </p>
          </div>

          <div className="glass-light rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#4A5B75]">
                Upcoming Event Countdown
              </span>
              <CalendarIcon className="h-4 w-4 text-[#ED6A5A]" />
            </div>
            <p className="font-heading mt-2 text-3xl font-bold text-[#011638]">
              {daysUntilNextEvent} Days
            </p>
            <p className="mt-1 truncate text-xs text-[#4A5B75]">
              {nextEvent ? `${nextEvent.title} (${nextEvent.date})` : "No events"}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 border-b border-[#00A5CF]/30 pb-4">
          <RubberSegment
            value={activeTab}
            onChange={(val) => setActiveTab(val as TabId)}
            options={[
              { value: "staff", label: "Staff Tracker" },
              { value: "students", label: "Student & Marks Overview" },
              { value: "syllabus", label: "Syllabus Coverage" },
              { value: "calendar", label: "School Calendar" },
            ]}
            trackColor="#FFD5C2"
            thumbColor="#ED6A5A"
            textColor="#011638"
            activeTextColor="#FFFFFF"
          />
        </div>

        {/* TAB 1: STAFF TRACKER */}
        {activeTab === "staff" && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {data.staff.map((member) => (
                <div key={member.id} className="glass-light rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-[#011638]">
                        {member.name}
                      </h2>
                      <p className="text-xs text-[#4A5B75]">{member.role}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStaffPresence(member.id)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        member.present
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {member.present ? "Present" : "Absent"}
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#FFFFFF] p-3 text-xs">
                    <div>
                      <span className="text-[#4A5B75]">Periods Today</span>
                      <p className="mt-0.5 font-bold text-[#011638]">
                        {member.periodsToday} / {member.maxPeriods}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#4A5B75]">Working Hours</span>
                      <p className="mt-0.5 font-bold text-[#011638]">
                        {member.workingHoursToday} hrs
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 text-xs text-[#4A5B75]">
                    <span className="font-semibold text-[#011638]">Classes: </span>
                    {member.classes.join(", ")}
                  </div>

                  <div className="mt-3 border-t border-[#00A5CF]/35 pt-3 text-xs">
                    <span className="font-semibold text-[#011638]">
                      Leave History:{" "}
                    </span>
                    {member.leaveHistory.length === 0 ? (
                      <span className="text-[#4A5B75]">No recent leave</span>
                    ) : (
                      <span className="text-[#4A5B75]">
                        {member.leaveHistory[0].date} —{" "}
                        {member.leaveHistory[0].reason} (
                        {member.leaveHistory[0].status})
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Leave Requests Queue */}
            <div className="glass-light rounded-2xl p-5">
              <h3 className="font-heading text-base font-bold text-[#011638]">
                Staff Leave Requests
              </h3>
              <div className="mt-3 space-y-2.5">
                {data.leaveRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-3 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#011638]">
                        {req.staffName}
                      </span>{" "}
                      <span className="text-[#4A5B75]">
                        • {req.date} — {req.reason}
                      </span>
                    </div>
                    {req.status === "Pending" ? (
                      <button
                        type="button"
                        onClick={() => approveLeaveRequest(req.id)}
                        className="rounded-full bg-[#011638] px-3.5 py-1.5 font-semibold text-white"
                      >
                        Approve Leave
                      </button>
                    ) : (
                      <span className="rounded-full bg-emerald-100 px-3 py-1 font-semibold text-emerald-800">
                        Approved
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STUDENT & MARKS OVERVIEW */}
        {activeTab === "students" && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="glass-light rounded-2xl p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#011638]">
                  <Award className="h-4 w-4 text-[#ED6A5A]" />
                  Top Performers
                </div>
                <div className="mt-3 space-y-2.5">
                  {topPerformers.map((stu, idx) => (
                    <div
                      key={stu.id}
                      className="flex items-center justify-between rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#ED6A5A]">
                          #{idx + 1}{" "}
                        </span>
                        <span className="font-bold text-[#011638]">
                          {stu.name}
                        </span>{" "}
                        <span className="text-[#4A5B75]">({stu.grade})</span>
                      </div>
                      <span className="font-bold text-emerald-700">
                        {stu.avg}% Avg
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-light rounded-2xl p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#011638]">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  Students Needing Extra Help
                </div>
                <div className="mt-3 space-y-2.5">
                  {needsSupport.length === 0 ? (
                    <p className="text-xs text-[#4A5B75]">
                      All students are currently above 75% average!
                    </p>
                  ) : (
                    needsSupport.map((stu) => (
                      <div
                        key={stu.id}
                        className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3 text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#011638]">
                            {stu.name}
                          </span>{" "}
                          <span className="text-[#4A5B75]">
                            ({stu.grade}) — {stu.remarks}
                          </span>
                        </div>
                        <span className="shrink-0 font-bold text-amber-800">
                          {stu.avg}% Avg
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Full Student Table */}
            <div className="glass-light overflow-x-auto rounded-2xl p-5">
              <h3 className="font-heading mb-4 text-base font-bold text-[#011638]">
                Class-Wise Attendance & Test Results
              </h3>
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#00A5CF]/35 text-[#4A5B75]">
                    <th className="pb-2.5 font-semibold">Roll No</th>
                    <th className="pb-2.5 font-semibold">Student</th>
                    <th className="pb-2.5 font-semibold">Class</th>
                    <th className="pb-2.5 font-semibold">Today</th>
                    <th className="pb-2.5 font-semibold">Attendance %</th>
                    <th className="pb-2.5 font-semibold">Test Avg</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#00A5CF]/35">
                  {studentsWithAverage.map((stu) => (
                    <tr key={stu.id}>
                      <td className="py-3 font-medium text-[#4A5B75]">
                        {stu.rollNo}
                      </td>
                      <td className="py-3 font-bold text-[#011638]">
                        {stu.name}
                      </td>
                      <td className="py-3 text-[#4A5B75]">{stu.grade}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-semibold ${
                            stu.presentToday
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {stu.presentToday ? "Present" : "Absent"}
                        </span>
                      </td>
                      <td className="py-3 font-semibold text-[#011638]">
                        {stu.attendancePercent}%
                      </td>
                      <td className="py-3 font-bold text-[#ED6A5A]">
                        {stu.avg}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SYLLABUS COVERAGE */}
        {activeTab === "syllabus" && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setGradeFilter("All")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  gradeFilter === "All"
                    ? "bg-[#011638] text-white"
                    : "border border-[#00A5CF]/35 bg-white text-[#4A5B75]"
                }`}
              >
                All Classes
              </button>
              {GRADE_LEVELS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                    gradeFilter === g
                      ? "bg-[#011638] text-white"
                      : "border border-[#00A5CF]/35 bg-white text-[#4A5B75]"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredSyllabus.map((item) => (
                <div key={item.id} className="glass-light rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-[#ED6A5A]">
                        {item.grade}
                      </span>
                      <h3 className="text-sm font-bold text-[#011638]">
                        {item.subject}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <StatusMark
                        status={item.coveragePercent >= 100 ? "done" : "running"}
                        progress={item.coveragePercent / 100}
                        size={30}
                      />
                      <span className="font-heading text-lg font-bold text-[#011638]">
                        {item.coveragePercent}%
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#FFFFFF]">
                    <div
                      className="h-full rounded-full bg-[#ED6A5A] transition-all duration-300"
                      style={{ width: `${item.coveragePercent}%` }}
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-[#4A5B75]">
                    <span>Last topic: {item.lastTopic}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {item.updatedAt}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SCHOOL CALENDAR */}
        {activeTab === "calendar" && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCalendarSubmit}
              className="glass-light h-fit rounded-2xl p-5 lg:col-span-5"
            >
              <h2 className="font-heading text-base font-bold text-[#011638]">
                {editingId ? "Edit School Event" : "Add Holiday or School Event"}
              </h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#011638]">
                    Event Title
                  </label>
                  <input
                    type="text"
                    required
                    value={evTitle}
                    onChange={(e) => setEvTitle(e.target.value)}
                    placeholder="e.g. Science Fair / PTM / Holiday"
                    className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#011638]">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={evDate}
                      onChange={(e) => setEvDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#011638]">
                      Category
                    </label>
                    <select
                      value={evCategory}
                      onChange={(e) =>
                        setEvCategory(e.target.value as CalendarEvent["category"])
                      }
                      className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                    >
                      <option value="PTM">PTM</option>
                      <option value="Holiday">Holiday</option>
                      <option value="Celebration">Celebration</option>
                      <option value="Exam">Exam</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#011638]">
                    Short Note for Parents
                  </label>
                  <textarea
                    rows={2}
                    value={evDesc}
                    onChange={(e) => setEvDesc(e.target.value)}
                    placeholder="Timings or instructions..."
                    className="mt-1 w-full rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3.5 py-2 text-sm outline-none focus:border-[#ED6A5A]"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#011638] py-2.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-4 w-4 text-[#ED6A5A]" />
                    {editingId ? "Save Changes" : "Add to Calendar"}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setEvTitle("");
                        setEvDesc("");
                      }}
                      className="rounded-full border border-[#00A5CF]/35 px-4 py-2.5 text-xs font-semibold text-[#4A5B75]"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {data.calendar.map((ev) => (
                <div
                  key={ev.id}
                  className="glass-light flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#FFFFFF] border border-[#00A5CF]/35 px-2.5 py-0.5 text-[11px] font-semibold text-[#ED6A5A]">
                        {ev.category}
                      </span>
                      <span className="text-xs font-semibold text-[#4A5B75]">
                        {ev.date}
                      </span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-[#011638]">
                      {ev.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#4A5B75]">
                      {ev.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startEditEvent(ev)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#011638]"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-[#ED6A5A]" />
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
