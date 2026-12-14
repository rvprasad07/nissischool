-- Run this once in Supabase -> SQL Editor to ensure all Nissi School tables & columns exist.

-- 1. site_content
CREATE TABLE IF NOT EXISTS public.site_content (
  id text PRIMARY KEY
);
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS hero_badge text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS hero_title_prefix text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS hero_title_highlight text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS hero_subtitle text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS hero_motto text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS about_heading text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS about_subheading text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS correspondent_name text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS correspondent_image text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS correspondent_bio jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS headmistress_name text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS headmistress_image text;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS headmistress_bio jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS about_goals jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS brochures jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS custom_sections jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS gallery_items jsonb;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS ncc_items jsonb;
ALTER TABLE public.site_content ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- 2. site_media
CREATE TABLE IF NOT EXISTS public.site_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url text NOT NULL
);
ALTER TABLE public.site_media ADD COLUMN IF NOT EXISTS section text NOT NULL DEFAULT 'gallery';
ALTER TABLE public.site_media ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE public.site_media ADD COLUMN IF NOT EXISTS title text NOT NULL DEFAULT '';
ALTER TABLE public.site_media ADD COLUMN IF NOT EXISTS caption text;
ALTER TABLE public.site_media ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- 3. kids_activities
CREATE TABLE IF NOT EXISTS public.kids_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid()
);
ALTER TABLE public.kids_activities ADD COLUMN IF NOT EXISTS grade text NOT NULL DEFAULT 'Class I';
ALTER TABLE public.kids_activities ADD COLUMN IF NOT EXISTS subject text NOT NULL DEFAULT 'Mathematics';
ALTER TABLE public.kids_activities ADD COLUMN IF NOT EXISTS activity_type text NOT NULL DEFAULT 'mcq';
ALTER TABLE public.kids_activities ADD COLUMN IF NOT EXISTS title text NOT NULL DEFAULT '';
ALTER TABLE public.kids_activities ADD COLUMN IF NOT EXISTS payload jsonb NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.kids_activities ADD COLUMN IF NOT EXISTS stars integer NOT NULL DEFAULT 10;
ALTER TABLE public.kids_activities ADD COLUMN IF NOT EXISTS is_published boolean NOT NULL DEFAULT true;
ALTER TABLE public.kids_activities ADD COLUMN IF NOT EXISTS is_live_test boolean NOT NULL DEFAULT false;
ALTER TABLE public.kids_activities ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- 4. students
CREATE TABLE IF NOT EXISTS public.students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid()
);
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS roll_no text NOT NULL DEFAULT '';
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS name text NOT NULL DEFAULT '';
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS grade text NOT NULL DEFAULT 'Class I';
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS parent_name text;
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS parent_phone text;
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS remarks text;
ALTER TABLE public.students ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- 5. attendance
CREATE TABLE IF NOT EXISTS public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid()
);
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS student_id uuid REFERENCES public.students(id) ON DELETE CASCADE;
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS date text NOT NULL DEFAULT '';
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'present';
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- 6. homework
CREATE TABLE IF NOT EXISTS public.homework (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid()
);
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS grade text NOT NULL DEFAULT 'Class I';
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS subject text NOT NULL DEFAULT 'Mathematics';
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS note text NOT NULL DEFAULT '';
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS teacher_name text;
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS due_date text;
ALTER TABLE public.homework ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- 7. syllabus_logs
CREATE TABLE IF NOT EXISTS public.syllabus_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid()
);
ALTER TABLE public.syllabus_logs ADD COLUMN IF NOT EXISTS grade text NOT NULL DEFAULT 'Class I';
ALTER TABLE public.syllabus_logs ADD COLUMN IF NOT EXISTS subject text NOT NULL DEFAULT 'Mathematics';
ALTER TABLE public.syllabus_logs ADD COLUMN IF NOT EXISTS topic text NOT NULL DEFAULT '';
ALTER TABLE public.syllabus_logs ADD COLUMN IF NOT EXISTS coverage_percent integer NOT NULL DEFAULT 0;
ALTER TABLE public.syllabus_logs ADD COLUMN IF NOT EXISTS updated_at timestamptz DEFAULT now();

-- 8. marks
CREATE TABLE IF NOT EXISTS public.marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid()
);
ALTER TABLE public.marks ADD COLUMN IF NOT EXISTS student_id uuid REFERENCES public.students(id) ON DELETE CASCADE;
ALTER TABLE public.marks ADD COLUMN IF NOT EXISTS subject text NOT NULL DEFAULT 'Mathematics';
ALTER TABLE public.marks ADD COLUMN IF NOT EXISTS exam_name text;
ALTER TABLE public.marks ADD COLUMN IF NOT EXISTS score integer NOT NULL DEFAULT 0;
ALTER TABLE public.marks ADD COLUMN IF NOT EXISTS max_score integer NOT NULL DEFAULT 100;
ALTER TABLE public.marks ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- 9. calendar_events
CREATE TABLE IF NOT EXISTS public.calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid()
);
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS title text NOT NULL DEFAULT '';
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS event_date text NOT NULL DEFAULT '';
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Celebration';
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.calendar_events ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
