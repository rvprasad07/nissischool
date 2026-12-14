"use client";

import { useEffect, useState, useCallback } from "react";

export type GradeLevel =
  | "KG"
  | "Class I"
  | "Class II"
  | "Class III"
  | "Class IV"
  | "Class V"
  | "Class VI"
  | "Class VII";

export const GRADE_LEVELS: GradeLevel[] = [
  "KG",
  "Class I",
  "Class II",
  "Class III",
  "Class IV",
  "Class V",
  "Class VI",
  "Class VII",
];

export const SUBJECTS = [
  "English",
  "Mathematics",
  "Science / EVS",
  "Social Studies",
  "Telugu / Hindi",
  "Computer & Tech",
] as const;

export type SubjectName = (typeof SUBJECTS)[number];

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  classes: GradeLevel[];
  periodsToday: number;
  maxPeriods: number;
  workingHoursToday: number;
  present: boolean;
  leaveHistory: { date: string; reason: string; status: "Approved" | "Pending" }[];
}

export interface StudentRecord {
  id: string;
  rollNo: string;
  name: string;
  grade: GradeLevel;
  parentName: string;
  parentPhone: string;
  presentToday: boolean;
  attendancePercent: number;
  attendanceDays: { date: string; status: "P" | "A" | "H" }[];
  marks: Record<SubjectName, number>;
  remarks: string;
}

export interface SyllabusEntry {
  id: string;
  grade: GradeLevel;
  subject: SubjectName;
  coveragePercent: number;
  lastTopic: string;
  updatedAt: string;
}

export interface HomeworkItem {
  id: string;
  grade: GradeLevel;
  subject: SubjectName;
  note: string;
  teacher: string;
  date: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  category: "Holiday" | "PTM" | "Celebration" | "Exam";
  description: string;
}

export interface LeaveRequest {
  id: string;
  staffId: string;
  staffName: string;
  date: string;
  reason: string;
  status: "Pending" | "Approved";
}

export interface KidsProgress {
  starPoints: number;
  unlockedBadges: string[];
  quizzesCompleted: number;
}

export interface SchoolStoreData {
  staff: StaffMember[];
  students: StudentRecord[];
  syllabus: SyllabusEntry[];
  homework: HomeworkItem[];
  calendar: CalendarEvent[];
  leaveRequests: LeaveRequest[];
  kids: KidsProgress;
}

export const SCHOOL_INFO = {
  name: "Nissi School",
  tagline: "Preparing Your Child for Tomorrow",
  recognition: "Rc. No. 1417/C3/2023",
  udise: "28234201052",
  correspondent: "M. Ganapathi",
  headmistress: "Shyba Mathew",
  phone: "9052255679",
  address: "Pakala, Tirupati District, Andhra Pradesh — 517112",
  rating: "4.9★",
};

const STORAGE_KEY = "nissi_school_store_v2";
const STORE_EVENT = "nissi-store-updated";

export const DEFAULT_SCHOOL_DATA: SchoolStoreData = {
  staff: [],
  students: [],
  syllabus: [],
  homework: [],
  calendar: [],
  leaveRequests: [],
  kids: {
    starPoints: 0,
    unlockedBadges: [],
    quizzesCompleted: 0,
  },
};

function readStore(): SchoolStoreData {
  if (typeof window === "undefined") return DEFAULT_SCHOOL_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SCHOOL_DATA));
      return DEFAULT_SCHOOL_DATA;
    }
    return JSON.parse(raw) as SchoolStoreData;
  } catch {
    return DEFAULT_SCHOOL_DATA;
  }
}

function writeStore(next: SchoolStoreData) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export function useSchoolStore() {
  const [data, setData] = useState<SchoolStoreData>(DEFAULT_SCHOOL_DATA);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setData(readStore());
    setHydrated(true);

    const handleSync = () => setData(readStore());
    window.addEventListener("storage", handleSync);
    window.addEventListener(STORE_EVENT, handleSync);
    return () => {
      window.removeEventListener("storage", handleSync);
      window.removeEventListener(STORE_EVENT, handleSync);
    };
  }, []);

  const updateStore = useCallback((updater: (prev: SchoolStoreData) => SchoolStoreData) => {
    const current = readStore();
    const next = updater(current);
    writeStore(next);
    setData(next);
  }, []);

  const addStudent = useCallback(
    (params: {
      name: string;
      rollNo: string;
      grade: GradeLevel;
      parentName: string;
      parentPhone: string;
      remarks?: string;
    }) => {
      updateStore((prev) => ({
        ...prev,
        students: [
          ...prev.students,
          {
            id: `stu-${Date.now()}`,
            rollNo: params.rollNo.trim(),
            name: params.name.trim(),
            grade: params.grade,
            parentName: params.parentName.trim() || "Parent",
            parentPhone: params.parentPhone.trim(),
            presentToday: true,
            attendancePercent: 100,
            attendanceDays: [{ date: "Today", status: "P" }],
            marks: {
              English: 0,
              Mathematics: 0,
              "Science / EVS": 0,
              "Social Studies": 0,
              "Telugu / Hindi": 0,
              "Computer & Tech": 0,
            },
            remarks: params.remarks?.trim() || "Newly enrolled.",
          },
        ],
      }));
    },
    [updateStore]
  );

  const addStaffMember = useCallback(
    (params: {
      name: string;
      role: string;
      classes: GradeLevel[];
      maxPeriods?: number;
    }) => {
      updateStore((prev) => ({
        ...prev,
        staff: [
          ...prev.staff,
          {
            id: `stf-${Date.now()}`,
            name: params.name.trim(),
            role: params.role.trim(),
            classes: params.classes.length ? params.classes : ["Class I"],
            periodsToday: 0,
            maxPeriods: params.maxPeriods ?? 6,
            workingHoursToday: 0,
            present: true,
            leaveHistory: [],
          },
        ],
      }));
    },
    [updateStore]
  );

  const toggleStudentAttendance = useCallback(
    (studentId: string) => {
      updateStore((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                presentToday: !s.presentToday,
                attendancePercent: !s.presentToday
                  ? Math.min(100, s.attendancePercent + 1)
                  : Math.max(0, s.attendancePercent - 1),
              }
            : s
        ),
      }));
    },
    [updateStore]
  );

  const toggleStaffPresence = useCallback(
    (staffId: string) => {
      updateStore((prev) => ({
        ...prev,
        staff: prev.staff.map((m) =>
          m.id === staffId
            ? {
                ...m,
                present: !m.present,
                workingHoursToday: !m.present ? 7.0 : 0,
              }
            : m
        ),
      }));
    },
    [updateStore]
  );

  const logPeriodAndTopic = useCallback(
    (params: {
      staffId: string;
      grade: GradeLevel;
      subject: SubjectName;
      topic: string;
    }) => {
      updateStore((prev) => {
        const existingIdx = prev.syllabus.findIndex(
          (item) => item.grade === params.grade && item.subject === params.subject
        );
        const nextSyllabus = [...prev.syllabus];
        if (existingIdx >= 0) {
          const item = nextSyllabus[existingIdx];
          nextSyllabus[existingIdx] = {
            ...item,
            coveragePercent: Math.min(100, item.coveragePercent + 4),
            lastTopic: params.topic,
            updatedAt: "Just now",
          };
        } else {
          nextSyllabus.unshift({
            id: `syl-${Date.now()}`,
            grade: params.grade,
            subject: params.subject,
            coveragePercent: 4,
            lastTopic: params.topic,
            updatedAt: "Just now",
          });
        }

        return {
          ...prev,
          staff: prev.staff.map((m) =>
            m.id === params.staffId
              ? {
                  ...m,
                  periodsToday: Math.min(m.maxPeriods + 2, m.periodsToday + 1),
                  workingHoursToday: Number((m.workingHoursToday + 0.75).toFixed(2)),
                }
              : m
          ),
          syllabus: nextSyllabus,
        };
      });
    },
    [updateStore]
  );

  const addHomework = useCallback(
    (item: Omit<HomeworkItem, "id" | "date">) => {
      updateStore((prev) => ({
        ...prev,
        homework: [
          {
            ...item,
            id: `hw-${Date.now()}`,
            date: "Just now",
          },
          ...prev.homework,
        ],
      }));
    },
    [updateStore]
  );

  const updateStudentMark = useCallback(
    (studentId: string, subject: SubjectName, score: number) => {
      const clamped = Math.max(0, Math.min(100, score));
      updateStore((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                marks: {
                  ...s.marks,
                  [subject]: clamped,
                },
              }
            : s
        ),
      }));
    },
    [updateStore]
  );

  const addCalendarEvent = useCallback(
    (event: Omit<CalendarEvent, "id">) => {
      updateStore((prev) => ({
        ...prev,
        calendar: [
          {
            ...event,
            id: `cal-${Date.now()}`,
          },
          ...prev.calendar,
        ],
      }));
    },
    [updateStore]
  );

  const updateCalendarEvent = useCallback(
    (id: string, patch: Partial<Omit<CalendarEvent, "id">>) => {
      updateStore((prev) => ({
        ...prev,
        calendar: prev.calendar.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }));
    },
    [updateStore]
  );

  const submitLeaveRequest = useCallback(
    (req: Omit<LeaveRequest, "id" | "status">) => {
      updateStore((prev) => ({
        ...prev,
        leaveRequests: [
          {
            ...req,
            id: `lr-${Date.now()}`,
            status: "Pending",
          },
          ...prev.leaveRequests,
        ],
      }));
    },
    [updateStore]
  );

  const approveLeaveRequest = useCallback(
    (id: string) => {
      updateStore((prev) => ({
        ...prev,
        leaveRequests: prev.leaveRequests.map((r) =>
          r.id === id ? { ...r, status: "Approved" } : r
        ),
      }));
    },
    [updateStore]
  );

  const addKidsStars = useCallback(
    (stars: number, badge?: string) => {
      updateStore((prev) => ({
        ...prev,
        kids: {
          starPoints: prev.kids.starPoints + stars,
          quizzesCompleted: prev.kids.quizzesCompleted + 1,
          unlockedBadges:
            badge && !prev.kids.unlockedBadges.includes(badge)
              ? [...prev.kids.unlockedBadges, badge]
              : prev.kids.unlockedBadges,
        },
      }));
    },
    [updateStore]
  );

  const resetDemoData = useCallback(() => {
    writeStore(DEFAULT_SCHOOL_DATA);
    setData(DEFAULT_SCHOOL_DATA);
  }, []);

  return {
    data,
    hydrated,
    addStudent,
    addStaffMember,
    toggleStudentAttendance,
    toggleStaffPresence,
    logPeriodAndTopic,
    addHomework,
    updateStudentMark,
    addCalendarEvent,
    updateCalendarEvent,
    submitLeaveRequest,
    approveLeaveRequest,
    addKidsStars,
    resetDemoData,
  };
}
