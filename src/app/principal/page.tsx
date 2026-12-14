"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Sparkles,
  LogOut,
  Trash2,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { RubberSegment } from "@/components/ui/RubberSegment";
import { StatusMark } from "@/components/ui/StatusMark";
import { GRADE_LEVELS, GradeLevel } from "@/lib/mockStore";
import {
  supabase,
  getAuthorizedPrincipalProfile,
  getErrorMessage,
  ProfileRow,
  StudentRow,
  AttendanceRow,
  SyllabusLogRow,
  MarkRow,
  CalendarEventRow,
} from "@/lib/supabase";

type TabId = "students" | "syllabus" | "calendar" | "attendance";

export default function PrincipalPage() {
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [profile, setProfile] = useState<ProfileRow | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>("students");
  const [gradeFilter, setGradeFilter] = useState<string>("All");

  // Live Supabase data
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRow[]>([]);
  const [syllabus, setSyllabus] = useState<SyllabusLogRow[]>([]);
  const [marks, setMarks] = useState<MarkRow[]>([]);
  const [calendar, setCalendar] = useState<CalendarEventRow[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);

  // Add Student inline form
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [stuName, setStuName] = useState("");
  const [stuRoll, setStuRoll] = useState("");
  const [stuGrade, setStuGrade] = useState<GradeLevel>("Class I");
  const [stuParent, setStuParent] = useState("");
  const [stuPhone, setStuPhone] = useState("");
  const [savingStudent, setSavingStudent] = useState(false);

  // Calendar add/edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [evTitle, setEvTitle] = useState("");
  const [evDate, setEvDate] = useState("");
  const [evCategory, setEvCategory] =
    useState<CalendarEventRow["category"]>("Celebration");
  const [evDesc, setEvDesc] = useState("");
  const [savingEvent, setSavingEvent] = useState(false);

  const [todayIso, setTodayIso] = useState("");

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    setTodayIso(today);
    setEvDate((prev) => prev || today);
  }, []);

  const loadSchoolData = useCallback(async () => {
    setLoadingData(true);
    try {
      const activeDate = todayIso || new Date().toISOString().slice(0, 10);
      const [stuRes, attRes, sylRes, mrkRes, calRes] = await Promise.all([
        supabase.from("students").select("*").order("created_at", { ascending: false }),
        supabase.from("attendance").select("*").eq("date", activeDate),
        supabase.from("syllabus_logs").select("*").order("updated_at", { ascending: false }),
        supabase.from("marks").select("*"),
        supabase.from("calendar_events").select("*").order("event_date", { ascending: true }),
      ]);

      if (stuRes.data) setStudents(stuRes.data as StudentRow[]);
      if (attRes.data) setAttendance(attRes.data as AttendanceRow[]);
      if (sylRes.data) setSyllabus(sylRes.data as SyllabusLogRow[]);
      if (mrkRes.data) setMarks(mrkRes.data as MarkRow[]);
      if (calRes.data) setCalendar(calRes.data as CalendarEventRow[]);
    } catch {
      // Tables may start empty; keep clean fallback state
    } finally {
      setLoadingData(false);
    }
  }, [todayIso]);

  useEffect(() => {
    let mounted = true;

    const verify = async () => {
      const auth = await getAuthorizedPrincipalProfile();
      if (!mounted) return;
      if (!auth) {
        router.replace("/login");
        return;
      }
      setProfile(auth.profile);
      setAuthChecking(false);
      void loadSchoolData();
    };

    void verify();

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        router.replace("/login");
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [router, loadSchoolData]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace("/login");
  };

  // KPI calculations
  const attendanceMap = useMemo(() => {
    const map = new Map<string, "present" | "absent">();
    attendance.forEach((a) => map.set(a.student_id, a.status));
    return map;
  }, [attendance]);

  const presentCount = useMemo(
    () => students.filter((s) => attendanceMap.get(s.id) === "present").length,
    [students, attendanceMap]
  );

  const studentAttendancePct = useMemo(() => {
    if (!students.length) return 0;
    return Math.round((presentCount / students.length) * 100);
  }, [students.length, presentCount]);

  const overallSyllabusPct = useMemo(() => {
    if (!syllabus.length) return 0;
    const sum = syllabus.reduce((acc, s) => acc + (s.coverage_percent || 0), 0);
    return Math.round(sum / syllabus.length);
  }, [syllabus]);

  const nextEvent = useMemo(() => {
    if (!calendar.length) return null;
    const upcoming = calendar.filter((c) => c.event_date >= todayIso);
    return upcoming[0] ?? calendar[0] ?? null;
  }, [calendar, todayIso]);

  const daysUntilNextEvent = useMemo(() => {
    if (!nextEvent || !todayIso) return 0;
    const now = new Date(`${todayIso}T00:00:00`);
    const target = new Date(`${nextEvent.event_date}T00:00:00`);
    const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }, [nextEvent, todayIso]);

  const studentsWithAverage = useMemo(() => {
    return students.map((s) => {
      const stuMarks = marks.filter((m) => m.student_id === s.id);
      const avg = stuMarks.length
        ? Math.round(
            stuMarks.reduce((acc, m) => {
              const pct = m.max_score > 0 ? (m.score / m.max_score) * 100 : 0;
              return acc + pct;
            }, 0) / stuMarks.length
          )
        : 0;
      return {
        ...s,
        avg,
        presentToday: attendanceMap.get(s.id) === "present",
        marksCount: stuMarks.length,
      };
    });
  }, [students, marks, attendanceMap]);

  const topPerformers = useMemo(
    () =>
      [...studentsWithAverage]
        .filter((s) => s.marksCount > 0)
        .sort((a, b) => b.avg - a.avg)
        .slice(0, 3),
    [studentsWithAverage]
  );

  const needsSupport = useMemo(
    () => studentsWithAverage.filter((s) => s.marksCount > 0 && s.avg < 75),
    [studentsWithAverage]
  );

  const filteredSyllabus = useMemo(() => {
    if (gradeFilter === "All") return syllabus;
    return syllabus.filter((s) => s.grade === gradeFilter);
  }, [syllabus, gradeFilter]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim() || !stuRoll.trim()) return;
    setActionError(null);
    setSavingStudent(true);
    try {
      const { error } = await supabase.from("students").insert({
        roll_no: stuRoll.trim(),
        admission_no: stuRoll.trim(),
        name: stuName.trim(),
        grade: stuGrade,
        parent_name: stuParent.trim() || null,
        parent_phone: stuPhone.trim() || null,
        remarks: "Enrolled via Principal Portal",
      });
      if (error) throw error;
      setStuName("");
      setStuRoll("");
      setStuParent("");
      setStuPhone("");
      setShowAddStudent(false);
      await loadSchoolData();
    } catch (err) {
      setActionError(getErrorMessage(err, "Could not add student."));
    } finally {
      setSavingStudent(false);
    }
  };

  const handleToggleAttendance = async (studentId: string) => {
    setActionError(null);
    const current = attendanceMap.get(studentId);
    const nextStatus = current === "present" ? "absent" : "present";
    try {
      const existing = attendance.find((a) => a.student_id === studentId);
      if (existing) {
        const { error } = await supabase
          .from("attendance")
          .update({ status: nextStatus })
          .eq("id", existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("attendance").insert({
          student_id: studentId,
          date: todayIso,
          status: nextStatus,
        });
        if (error) throw error;
      }
      await loadSchoolData();
    } catch (err) {
      setActionError(getErrorMessage(err, "Could not update attendance."));
    }
  };

  const handleCalendarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evDate) return;
    setActionError(null);
    setSavingEvent(true);
    try {
      if (editingId) {
        const { error } = await supabase
          .from("calendar_events")
          .update({
            title: evTitle.trim(),
            event_date: evDate,
            category: evCategory,
            description: evDesc.trim() || null,
          })
          .eq("id", editingId);
        if (error) throw error;
        setEditingId(null);
      } else {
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
        if (error) throw error;
      }
      setEvTitle("");
      setEvDesc("");
      await loadSchoolData();
    } catch (err) {
      setActionError(getErrorMessage(err, "Could not save calendar event."));
    } finally {
      setSavingEvent(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    setActionError(null);
    const { error } = await supabase.from("calendar_events").delete().eq("id", id);
    if (error) {
      setActionError(error.message);
      return;
    }
    await loadSchoolData();
  };

  const startEditEvent = (ev: CalendarEventRow) => {
    setEditingId(ev.id);
    setEvTitle(ev.title);
    setEvDate(ev.event_date);
    setEvCategory(ev.category);
    setEvDesc(ev.description || "");
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] text-[#011638]">
        <SiteHeader />
        <main className="mx-auto max-w-7xl px-4 py-16 text-center">
          <p className="text-sm font-semibold text-[#4A5B75]">
            Verifying Principal session...
          </p>
        </main>
      </div>
    );
  }

  const isExecutive =
    profile &&
    ["correspondent", "principal"].includes(String(profile.role).toLowerCase());

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#011638]">
      <SiteHeader />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED6A5A]">
              Principal Command Center •{" "}
              {profile?.full_name || profile?.username || "Executive"}
            </p>
            <h1 className="font-heading mt-1 text-2xl font-bold text-[#011638] sm:text-3xl">
              Nissi School Operations Overview
            </h1>
            <p className="mt-1 text-sm text-[#4A5B75]">
              Connected live to Nissi Supabase Backend.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isExecutive && (
              <Link
                href="/principal/studio"
                data-cursor="pointer"
                className="inline-flex items-center gap-2 rounded-full border border-[#00A5CF]/60 bg-gradient-to-r from-[#011638] via-[#042A5E] to-[#011638] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#011638]/20 transition-transform hover:scale-[1.02]"
              >
                <Sparkles className="h-4 w-4 text-[#00A5CF]" />
                Edit Website &amp; Kids Studio
              </Link>
            )}

            <Link
              href="/staff"
              className="rounded-full border border-[#00A5CF]/35 bg-white px-4 py-2 text-xs font-semibold text-[#011638] hover:border-[#ED6A5A]"
            >
              Open Staff View
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#00A5CF]/35 bg-white px-4 py-2 text-xs font-semibold text-[#4A5B75] hover:text-[#011638]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {actionError && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {actionError}
          </div>
        )}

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
              {students.length === 0
                ? "No students enrolled yet"
                : `${presentCount} of ${students.length} tracked students present`}
            </p>
          </div>

          <div className="glass-light rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#4A5B75]">
                Total Enrolled Students
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="font-heading mt-2 text-3xl font-bold text-[#011638]">
              {students.length}
            </p>
            <p className="mt-1 text-xs text-[#4A5B75]">
              {marks.length} test mark entries recorded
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
              Across {syllabus.length} logged class subjects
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
              {nextEvent ? `${daysUntilNextEvent} Days` : "—"}
            </p>
            <p className="mt-1 truncate text-xs text-[#4A5B75]">
              {nextEvent
                ? `${nextEvent.title} (${nextEvent.event_date})`
                : "No upcoming events"}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 border-b border-[#00A5CF]/30 pb-4">
          <RubberSegment
            value={activeTab}
            onChange={(val) => setActiveTab(val as TabId)}
            options={[
              { value: "students", label: "Student & Marks Overview" },
              { value: "attendance", label: "Daily Attendance" },
              { value: "syllabus", label: "Syllabus Coverage" },
              { value: "calendar", label: "School Calendar" },
            ]}
            trackColor="#FFD5C2"
            thumbColor="#ED6A5A"
            textColor="#011638"
            activeTextColor="#FFFFFF"
          />
        </div>

        {loadingData ? (
          <div className="mt-8 rounded-2xl border border-[#00A5CF]/30 p-8 text-center text-sm text-[#4A5B75]">
            Loading live school records...
          </div>
        ) : (
          <>
            {/* TAB 1: STUDENT & MARKS OVERVIEW */}
            {activeTab === "students" && (
              <div className="mt-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-heading text-base font-bold text-[#011638]">
                    Enrolled Students ({students.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddStudent((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#ED6A5A]" />
                    {showAddStudent ? "Close Form" : "Add Student"}
                  </button>
                </div>

                {showAddStudent && (
                  <form
                    onSubmit={handleAddStudent}
                    className="glass-light grid grid-cols-1 gap-3 rounded-2xl p-5 sm:grid-cols-3 lg:grid-cols-6"
                  >
                    <input
                      type="text"
                      required
                      value={stuName}
                      onChange={(e) => setStuName(e.target.value)}
                      placeholder="Student name"
                      className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                    />
                    <input
                      type="text"
                      required
                      value={stuRoll}
                      onChange={(e) => setStuRoll(e.target.value)}
                      placeholder="Roll No (e.g. NS-101)"
                      className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                    />
                    <select
                      value={stuGrade}
                      onChange={(e) => setStuGrade(e.target.value as GradeLevel)}
                      className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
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
                      className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                    />
                    <input
                      type="tel"
                      value={stuPhone}
                      onChange={(e) => setStuPhone(e.target.value)}
                      placeholder="Parent phone"
                      className="rounded-xl border border-[#00A5CF]/35 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#ED6A5A]"
                    />
                    <button
                      type="submit"
                      disabled={savingStudent}
                      className="rounded-full bg-[#ED6A5A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#DC5646] disabled:opacity-65"
                    >
                      {savingStudent ? "Saving..." : "Save Student"}
                    </button>
                  </form>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="glass-light rounded-2xl p-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#011638]">
                      <Award className="h-4 w-4 text-[#ED6A5A]" />
                      Top Performers
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {topPerformers.length === 0 ? (
                        <p className="text-xs text-[#4A5B75]">
                          No test marks recorded yet. Add students and marks in the Studio.
                        </p>
                      ) : (
                        topPerformers.map((stu, idx) => (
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
                        ))
                      )}
                    </div>
                  </div>

                  <div className="glass-light rounded-2xl p-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#011638]">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      Students Needing Extra Help
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {students.length === 0 ? (
                        <p className="text-xs text-[#4A5B75]">
                          No student records yet.
                        </p>
                      ) : needsSupport.length === 0 ? (
                        <p className="text-xs text-[#4A5B75]">
                          No students flagged below 75% average.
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
                                ({stu.grade}) — {stu.remarks || "Needs support"}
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
                    Class-Wise Student Directory
                  </h3>
                  {studentsWithAverage.length === 0 ? (
                    <div className="rounded-xl border border-[#00A5CF]/30 bg-white p-6 text-center">
                      <p className="text-sm font-bold text-[#011638]">
                        No students enrolled yet
                      </p>
                      <p className="mt-1 text-xs text-[#4A5B75]">
                        Add your first student to start tracking attendance and test marks.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowAddStudent(true)}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#011638] px-5 py-2 text-xs font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#ED6A5A]" />
                        Add Student
                      </button>
                    </div>
                  ) : (
                    <table className="w-full min-w-[640px] text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#00A5CF]/35 text-[#4A5B75]">
                          <th className="pb-2.5 font-semibold">Roll No</th>
                          <th className="pb-2.5 font-semibold">Student</th>
                          <th className="pb-2.5 font-semibold">Class</th>
                          <th className="pb-2.5 font-semibold">Parent</th>
                          <th className="pb-2.5 font-semibold">Today</th>
                          <th className="pb-2.5 font-semibold">Test Avg</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#00A5CF]/35">
                        {studentsWithAverage.map((stu) => (
                          <tr key={stu.id}>
                            <td className="py-3 font-medium text-[#4A5B75]">
                              {stu.roll_no}
                            </td>
                            <td className="py-3 font-bold text-[#011638]">
                              {stu.name}
                            </td>
                            <td className="py-3 text-[#4A5B75]">{stu.grade}</td>
                            <td className="py-3 text-[#4A5B75]">
                              {stu.parent_name || "—"}
                            </td>
                            <td className="py-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                                  stu.presentToday
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {stu.presentToday ? "Present" : "Unmarked / Absent"}
                              </span>
                            </td>
                            <td className="py-3 font-bold text-[#ED6A5A]">
                              {stu.marksCount > 0 ? `${stu.avg}%` : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: DAILY ATTENDANCE */}
            {activeTab === "attendance" && (
              <div className="mt-6">
                <div className="glass-light rounded-2xl p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-heading text-base font-bold text-[#011638]">
                        Daily Attendance ({todayIso})
                      </h2>
                      <p className="text-xs text-[#4A5B75]">
                        Tap to toggle Present / Absent in Supabase.
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#011638]">
                      {presentCount} / {students.length} Present
                    </span>
                  </div>

                  {students.length === 0 ? (
                    <div className="mt-4 rounded-xl border border-[#00A5CF]/30 bg-white p-6 text-center">
                      <p className="text-sm font-bold text-[#011638]">
                        No students enrolled yet
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab("students");
                          setShowAddStudent(true);
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#011638] px-4 py-2 text-xs font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5 text-[#ED6A5A]" />
                        Add Student
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                      {students.map((stu) => {
                        const isPresent = attendanceMap.get(stu.id) === "present";
                        return (
                          <div
                            key={stu.id}
                            className="flex items-center justify-between rounded-xl border border-[#00A5CF]/30 bg-white px-4 py-3"
                          >
                            <div>
                              <p className="text-sm font-bold text-[#011638]">
                                {stu.name}
                              </p>
                              <p className="text-xs text-[#4A5B75]">
                                {stu.grade} • {stu.roll_no}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleAttendance(stu.id)}
                              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                                isPresent
                                  ? "bg-emerald-600 text-white"
                                  : "bg-rose-100 text-rose-800"
                              }`}
                            >
                              {isPresent ? "Present ✓" : "Absent"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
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

                {filteredSyllabus.length === 0 ? (
                  <div className="glass-light rounded-2xl p-8 text-center">
                    <p className="text-sm font-bold text-[#011638]">
                      {gradeFilter === "All"
                        ? "No syllabus entries logged yet"
                        : `No syllabus entries logged for ${gradeFilter} yet`}
                    </p>
                    <p className="mt-1 text-xs text-[#4A5B75]">
                      Log syllabus progress in the Principal Studio under Live School Data Entry.
                    </p>
                    {isExecutive && (
                      <Link
                        href="/principal/studio"
                        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#011638] px-5 py-2 text-xs font-semibold text-white"
                      >
                        Open Studio Data Entry
                      </Link>
                    )}
                  </div>
                ) : (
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
                              status={
                                item.coverage_percent >= 100 ? "done" : "running"
                              }
                              progress={item.coverage_percent / 100}
                              size={30}
                            />
                            <span className="font-heading text-lg font-bold text-[#011638]">
                              {item.coverage_percent}%
                            </span>
                          </div>
                        </div>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#FFFFFF]">
                          <div
                            className="h-full rounded-full bg-[#ED6A5A] transition-all duration-300"
                            style={{ width: `${item.coverage_percent}%` }}
                          />
                        </div>
                        <div className="mt-2.5 flex items-center justify-between text-xs text-[#4A5B75]">
                          <span>Last topic: {item.topic}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {item.updated_at
                              ? new Date(item.updated_at).toLocaleDateString()
                              : "Recent"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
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
                          onChange={(e) => setEvCategory(e.target.value)}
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
                        disabled={savingEvent}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#011638] py-2.5 text-xs font-semibold text-white disabled:opacity-65"
                      >
                        <Plus className="h-4 w-4 text-[#ED6A5A]" />
                        {savingEvent
                          ? "Saving..."
                          : editingId
                          ? "Save Changes"
                          : "Add to Calendar"}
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
                  {calendar.length === 0 ? (
                    <div className="glass-light rounded-2xl p-8 text-center">
                      <p className="text-sm font-bold text-[#011638]">
                        No school events or holidays scheduled yet
                      </p>
                      <p className="mt-1 text-xs text-[#4A5B75]">
                        Use the form on the left to add your first holiday, PTM, exam, or celebration.
                      </p>
                    </div>
                  ) : (
                    calendar.map((ev) => (
                      <div
                        key={ev.id}
                        className="glass-light flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full border border-[#00A5CF]/35 bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#ED6A5A]">
                              {ev.category}
                            </span>
                            <span className="text-xs font-semibold text-[#4A5B75]">
                              {ev.event_date}
                            </span>
                          </div>
                          <h3 className="mt-1 text-sm font-bold text-[#011638]">
                            {ev.title}
                          </h3>
                          {ev.description && (
                            <p className="mt-0.5 text-xs text-[#4A5B75]">
                              {ev.description}
                            </p>
                          )}
                        </div>
                        {isExecutive && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditEvent(ev)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#00A5CF]/35 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#011638]"
                            >
                              <Edit3 className="h-3.5 w-3.5 text-[#ED6A5A]" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEvent(ev.id)}
                              aria-label="Delete event"
                              className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
