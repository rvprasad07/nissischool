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

const STORAGE_KEY = "nissi_school_store_v1";
const STORE_EVENT = "nissi-store-updated";

export const DEFAULT_SCHOOL_DATA: SchoolStoreData = {
  staff: [
    {
      id: "stf-1",
      name: "Shyba Mathew",
      role: "Headmistress & English Lead",
      classes: ["Class VI", "Class VII"],
      periodsToday: 4,
      maxPeriods: 6,
      workingHoursToday: 7.5,
      present: true,
      leaveHistory: [{ date: "2026-11-12", reason: "District Education Meeting", status: "Approved" }],
    },
    {
      id: "stf-2",
      name: "K. Padmavathi",
      role: "Senior Mathematics Teacher",
      classes: ["Class V", "Class VI", "Class VII"],
      periodsToday: 5,
      maxPeriods: 6,
      workingHoursToday: 7.0,
      present: true,
      leaveHistory: [],
    },
    {
      id: "stf-3",
      name: "R. Venkatesh",
      role: "Science & NCC Coordinator",
      classes: ["Class IV", "Class V", "Class VI", "Class VII"],
      periodsToday: 5,
      maxPeriods: 6,
      workingHoursToday: 7.5,
      present: true,
      leaveHistory: [{ date: "2026-10-28", reason: "NCC Training Camp", status: "Approved" }],
    },
    {
      id: "stf-4",
      name: "S. Lakshmi Narayana",
      role: "Telugu & Social Studies",
      classes: ["Class III", "Class IV", "Class V"],
      periodsToday: 4,
      maxPeriods: 6,
      workingHoursToday: 6.5,
      present: true,
      leaveHistory: [],
    },
    {
      id: "stf-5",
      name: "P. Anitha",
      role: "Kindergarten & Early Years",
      classes: ["KG", "Class I"],
      periodsToday: 5,
      maxPeriods: 6,
      workingHoursToday: 7.0,
      present: true,
      leaveHistory: [{ date: "2026-12-02", reason: "Family Function", status: "Approved" }],
    },
    {
      id: "stf-6",
      name: "D. Sai Kiran",
      role: "Computer & Future Tech",
      classes: ["Class II", "Class III", "Class IV", "Class V", "Class VI", "Class VII"],
      periodsToday: 0,
      maxPeriods: 6,
      workingHoursToday: 0,
      present: false,
      leaveHistory: [{ date: "2026-12-13", reason: "Medical Rest", status: "Approved" }],
    },
  ],
  students: [
    {
      id: "stu-1",
      rollNo: "NS-2026-101",
      name: "Aarav Reddy",
      grade: "Class V",
      parentName: "Srinivasulu Reddy",
      parentPhone: "9848011223",
      presentToday: true,
      attendancePercent: 96,
      attendanceDays: [
        { date: "Mon", status: "P" },
        { date: "Tue", status: "P" },
        { date: "Wed", status: "P" },
        { date: "Thu", status: "P" },
        { date: "Fri", status: "P" },
        { date: "Sat", status: "H" },
      ],
      marks: {
        English: 91,
        Mathematics: 95,
        "Science / EVS": 89,
        "Social Studies": 87,
        "Telugu / Hindi": 92,
        "Computer & Tech": 97,
      },
      remarks: "Curious learner; leads the Class V coding & robotics club.",
    },
    {
      id: "stu-2",
      rollNo: "NS-2026-102",
      name: "Hasini Priya",
      grade: "Class V",
      parentName: "Lakshmi Devi",
      parentPhone: "9440123456",
      presentToday: true,
      attendancePercent: 94,
      attendanceDays: [
        { date: "Mon", status: "P" },
        { date: "Tue", status: "P" },
        { date: "Wed", status: "A" },
        { date: "Thu", status: "P" },
        { date: "Fri", status: "P" },
        { date: "Sat", status: "H" },
      ],
      marks: {
        English: 94,
        Mathematics: 88,
        "Science / EVS": 93,
        "Social Studies": 91,
        "Telugu / Hindi": 95,
        "Computer & Tech": 90,
      },
      remarks: "Excellent reading fluency and NCC drill discipline.",
    },
    {
      id: "stu-3",
      rollNo: "NS-2026-103",
      name: "Karthikeya Naidu",
      grade: "Class VII",
      parentName: "Ramesh Naidu",
      parentPhone: "9052255679",
      presentToday: true,
      attendancePercent: 98,
      attendanceDays: [
        { date: "Mon", status: "P" },
        { date: "Tue", status: "P" },
        { date: "Wed", status: "P" },
        { date: "Thu", status: "P" },
        { date: "Fri", status: "P" },
        { date: "Sat", status: "H" },
      ],
      marks: {
        English: 89,
        Mathematics: 96,
        "Science / EVS": 94,
        "Social Studies": 90,
        "Telugu / Hindi": 88,
        "Computer & Tech": 98,
      },
      remarks: "School NCC Parade Commander; strong in Mathematics.",
    },
    {
      id: "stu-4",
      rollNo: "NS-2026-104",
      name: "Meghana Chowdary",
      grade: "Class VI",
      parentName: "Suresh Babu",
      parentPhone: "9989112233",
      presentToday: false,
      attendancePercent: 86,
      attendanceDays: [
        { date: "Mon", status: "P" },
        { date: "Tue", status: "A" },
        { date: "Wed", status: "P" },
        { date: "Thu", status: "P" },
        { date: "Fri", status: "A" },
        { date: "Sat", status: "H" },
      ],
      marks: {
        English: 76,
        Mathematics: 64,
        "Science / EVS": 72,
        "Social Studies": 78,
        "Telugu / Hindi": 81,
        "Computer & Tech": 79,
      },
      remarks: "Needs extra practice in fractions and decimals.",
    },
    {
      id: "stu-5",
      rollNo: "NS-2026-105",
      name: "Vihaan Sharma",
      grade: "Class III",
      parentName: "Prakash Sharma",
      parentPhone: "9849055443",
      presentToday: true,
      attendancePercent: 92,
      attendanceDays: [
        { date: "Mon", status: "P" },
        { date: "Tue", status: "P" },
        { date: "Wed", status: "P" },
        { date: "Thu", status: "A" },
        { date: "Fri", status: "P" },
        { date: "Sat", status: "H" },
      ],
      marks: {
        English: 85,
        Mathematics: 82,
        "Science / EVS": 88,
        "Social Studies": 84,
        "Telugu / Hindi": 80,
        "Computer & Tech": 91,
      },
      remarks: "Active in athletics and hands-on science projects.",
    },
    {
      id: "stu-6",
      rollNo: "NS-2026-106",
      name: "Ananya Sri",
      grade: "KG",
      parentName: "Madhavi Latha",
      parentPhone: "9701234567",
      presentToday: true,
      attendancePercent: 95,
      attendanceDays: [
        { date: "Mon", status: "P" },
        { date: "Tue", status: "P" },
        { date: "Wed", status: "P" },
        { date: "Thu", status: "P" },
        { date: "Fri", status: "P" },
        { date: "Sat", status: "H" },
      ],
      marks: {
        English: 96,
        Mathematics: 94,
        "Science / EVS": 95,
        "Social Studies": 92,
        "Telugu / Hindi": 93,
        "Computer & Tech": 90,
      },
      remarks: "Joyful participation in storytelling and phonics.",
    },
    {
      id: "stu-7",
      rollNo: "NS-2026-107",
      name: "Rohan Varma",
      grade: "Class IV",
      parentName: "Nagarjuna Varma",
      parentPhone: "9177889900",
      presentToday: true,
      attendancePercent: 83,
      attendanceDays: [
        { date: "Mon", status: "A" },
        { date: "Tue", status: "P" },
        { date: "Wed", status: "P" },
        { date: "Thu", status: "P" },
        { date: "Fri", status: "P" },
        { date: "Sat", status: "H" },
      ],
      marks: {
        English: 68,
        Mathematics: 61,
        "Science / EVS": 65,
        "Social Studies": 70,
        "Telugu / Hindi": 74,
        "Computer & Tech": 78,
      },
      remarks: "Recommended for afternoon guided math revision.",
    },
  ],
  syllabus: [
    { id: "syl-1", grade: "KG", subject: "English", coveragePercent: 84, lastTopic: "Phonics & Three-Letter Words", updatedAt: "Today" },
    { id: "syl-2", grade: "KG", subject: "Mathematics", coveragePercent: 80, lastTopic: "Counting 1 to 100 & Shapes", updatedAt: "Yesterday" },
    { id: "syl-3", grade: "Class III", subject: "Science / EVS", coveragePercent: 76, lastTopic: "Our Green Friends — Plants", updatedAt: "Today" },
    { id: "syl-4", grade: "Class IV", subject: "Mathematics", coveragePercent: 71, lastTopic: "Division & Word Problems", updatedAt: "Today" },
    { id: "syl-5", grade: "Class V", subject: "English", coveragePercent: 78, lastTopic: "Active Reading & Story Writing", updatedAt: "Today" },
    { id: "syl-6", grade: "Class V", subject: "Mathematics", coveragePercent: 74, lastTopic: "Fractions, Decimals & Percentages", updatedAt: "Today" },
    { id: "syl-7", grade: "Class V", subject: "Science / EVS", coveragePercent: 81, lastTopic: "Simple Machines & Energy", updatedAt: "Yesterday" },
    { id: "syl-8", grade: "Class V", subject: "Computer & Tech", coveragePercent: 86, lastTopic: "Block Coding & Logic Flow", updatedAt: "Today" },
    { id: "syl-9", grade: "Class VI", subject: "Mathematics", coveragePercent: 69, lastTopic: "Algebraic Expressions Intro", updatedAt: "Today" },
    { id: "syl-10", grade: "Class VII", subject: "Science / EVS", coveragePercent: 82, lastTopic: "Light, Mirrors & Lenses", updatedAt: "Today" },
    { id: "syl-11", grade: "Class VII", subject: "Computer & Tech", coveragePercent: 88, lastTopic: "How AI & Sensors Help Humans", updatedAt: "Today" },
  ],
  homework: [
    {
      id: "hw-1",
      grade: "Class V",
      subject: "Mathematics",
      note: "Complete Exercise 6.2 (Questions 1 to 6) on equivalent fractions in your notebook.",
      teacher: "K. Padmavathi",
      date: "Today",
    },
    {
      id: "hw-2",
      grade: "Class V",
      subject: "English",
      note: "Write 6 simple sentences about what you learned in today's NCC morning assembly.",
      teacher: "Shyba Mathew",
      date: "Today",
    },
    {
      id: "hw-3",
      grade: "Class VII",
      subject: "Science / EVS",
      note: "Draw a neat labeled diagram of a concave and convex mirror in your science record.",
      teacher: "R. Venkatesh",
      date: "Today",
    },
    {
      id: "hw-4",
      grade: "KG",
      subject: "English",
      note: "Practice tracing letters A to M and read 5 picture words aloud with parents.",
      teacher: "P. Anitha",
      date: "Today",
    },
  ],
  calendar: [
    {
      id: "cal-1",
      title: "Parent-Teacher Meeting (PTM)",
      date: "2026-12-20",
      category: "PTM",
      description: "Term progress review for KG to Class VII (9:30 AM – 1:00 PM).",
    },
    {
      id: "cal-2",
      title: "Christmas & Winter Break",
      date: "2026-12-25",
      category: "Holiday",
      description: "School holiday for Christmas celebrations.",
    },
    {
      id: "cal-3",
      title: "Sankranti Cultural Festival & Holiday",
      date: "2027-01-14",
      category: "Holiday",
      description: "Three-day Pongal / Sankranti festive break.",
    },
    {
      id: "cal-4",
      title: "Republic Day & NCC Parade",
      date: "2027-01-26",
      category: "Celebration",
      description: "Flag hoisting, NCC cadet march-past, and student awards.",
    },
    {
      id: "cal-5",
      title: "Annual Day & Future-Tech Showcase",
      date: "2027-02-21",
      category: "Celebration",
      description: "Cultural showcase, sports medals, and student science models.",
    },
    {
      id: "cal-6",
      title: "Independence Day Celebration",
      date: "2027-08-15",
      category: "Celebration",
      description: "Patriotic songs, NCC guard of honour, and community gathering.",
    },
  ],
  leaveRequests: [
    {
      id: "lr-1",
      staffId: "stf-6",
      staffName: "D. Sai Kiran",
      date: "2026-12-13",
      reason: "Medical Rest (1 day)",
      status: "Approved",
    },
  ],
  kids: {
    starPoints: 140,
    unlockedBadges: ["Math Whiz", "NCC Cadet", "Tech Explorer"],
    quizzesCompleted: 4,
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
                  : Math.max(60, s.attendancePercent - 1),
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
            coveragePercent: 25,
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
