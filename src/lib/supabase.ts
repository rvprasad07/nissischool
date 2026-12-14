import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://jzzhaeiukbotccqbigzd.supabase.co";

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_KOPTr0Nph63DSj-cqtJa4A_0RuRRptU";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type ProfileRole = "correspondent" | "principal" | "staff" | "student" | "parent";

export interface ProfileRow {
  id: string;
  email?: string | null;
  username?: string | null;
  full_name?: string | null;
  role: ProfileRole | string;
}

export interface BrochureItem {
  id: string;
  title: string;
  subtitle?: string;
  cta_label: string;
  file_url: string;
  file_type?: "image" | "pdf";
  active: boolean;
}

export type CustomSectionLayout =
  | "Announcement Banner"
  | "Image + Text"
  | "Notice Cards";

export interface CustomSectionItem {
  id: string;
  layout: CustomSectionLayout;
  title: string;
  subheading?: string;
  body: string;
  image_url?: string;
  order: number;
}

export interface SiteContentData {
  id: string;
  hero_badge?: string;
  hero_title_prefix?: string;
  hero_title_highlight?: string;
  hero_subtitle?: string;
  hero_motto?: string;
  about_heading?: string;
  about_subheading?: string;
  correspondent_bio?: string[];
  headmistress_bio?: string[];
  about_goals?: { title: string; text: string }[];
  brochures?: BrochureItem[];
  custom_sections?: CustomSectionItem[];
  updated_at?: string;
}

export interface SiteMediaRow {
  id: string;
  section: "gallery" | "ncc";
  category?: string | null;
  title: string;
  caption?: string | null;
  image_url: string;
  created_at?: string;
}

export type KidsActivityType =
  | "mcq"
  | "fill_blank"
  | "match"
  | "saq"
  | "fun_game";

export interface KidsActivityPayload {
  // mcq
  question?: string;
  options?: string[];
  correctIndex?: number;
  funFact?: string;
  // fill_blank
  sentence?: string; // e.g. "The capital of Andhra Pradesh is ___."
  answer?: string;
  hint?: string;
  // match
  pairs?: { left: string; right: string }[];
  // saq
  prompt?: string;
  modelAnswer?: string;
  // fun_game
  puzzleTitle?: string;
  sequence?: string[];
  choices?: string[];
  puzzleAnswer?: string;
}

export interface KidsActivityRow {
  id: string;
  grade: string;
  subject: string;
  activity_type: KidsActivityType;
  title: string;
  payload: KidsActivityPayload;
  stars: number;
  is_published: boolean;
  is_live_test: boolean;
  created_at?: string;
}

export interface StudentRow {
  id: string;
  roll_no: string;
  name: string;
  grade: string;
  parent_name: string | null;
  parent_phone: string | null;
  remarks: string | null;
  created_at?: string;
}

export interface AttendanceRow {
  id: string;
  student_id: string;
  date: string;
  status: "present" | "absent";
  created_at?: string;
}

export interface HomeworkRow {
  id: string;
  grade: string;
  subject: string;
  note: string;
  teacher_name: string | null;
  due_date: string | null;
  created_at?: string;
}

export interface SyllabusLogRow {
  id: string;
  grade: string;
  subject: string;
  topic: string;
  coverage_percent: number;
  updated_at?: string;
}

export interface MarkRow {
  id: string;
  student_id: string;
  subject: string;
  exam_name: string | null;
  score: number;
  max_score: number;
  created_at?: string;
}

export interface CalendarEventRow {
  id: string;
  title: string;
  event_date: string;
  category: "Holiday" | "PTM" | "Celebration" | "Exam" | string;
  description: string | null;
  created_at?: string;
}

export function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error) return err.message;
  if (
    typeof err === "object" &&
    err !== null &&
    "message" in err &&
    typeof (err as { message: unknown }).message === "string"
  ) {
    return (err as { message: string }).message;
  }
  return fallback;
}

export async function uploadToMediaBucket(
  file: File,
  folder: string
): Promise<string> {
  const cleanFolder = folder.replace(/^\/+|\/+$/g, "");
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = `${cleanFolder}/${Date.now()}-${safeName}`;

  const { error } = await supabase.storage
    .from("nissi-media")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: true,
    });

  if (error) {
    throw new Error(`Upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from("nissi-media").getPublicUrl(filePath);
  return data.publicUrl;
}

export async function getAuthorizedPrincipalProfile(): Promise<{
  userId: string;
  email: string | null;
  profile: ProfileRow;
} | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", session.user.id)
    .maybeSingle();

  if (error || !profile) return null;

  const role = String(profile.role || "").toLowerCase();
  if (role !== "correspondent" && role !== "principal") {
    return null;
  }

  return {
    userId: session.user.id,
    email: session.user.email ?? null,
    profile: profile as ProfileRow,
  };
}
