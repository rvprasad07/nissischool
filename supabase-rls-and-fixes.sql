-- Run this once in Supabase -> SQL Editor to fix RLS policies and legacy column constraints.

-- 0. Drop legacy check constraint on calendar_events.event_type if present
ALTER TABLE public.calendar_events DROP CONSTRAINT IF EXISTS calendar_events_event_type_check;

-- 1. Drop NOT NULL on all legacy/non-PK columns across all 9 tables so inserts never fail on unmapped columns
DO $$
DECLARE
  col record;
BEGIN
  FOR col IN
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND is_nullable = 'NO'
      AND column_name <> 'id'
      AND table_name IN (
        'site_content',
        'site_media',
        'kids_activities',
        'students',
        'attendance',
        'homework',
        'syllabus_logs',
        'marks',
        'calendar_events'
      )
  LOOP
    EXECUTE format('ALTER TABLE public.%I ALTER COLUMN %I DROP NOT NULL;', col.table_name, col.column_name);
  END LOOP;
END $$;

-- 2. Helper function to check Principal / Correspondent role
CREATE OR REPLACE FUNCTION public.is_principal_or_correspondent()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND lower(role) IN ('principal', 'correspondent')
  );
$$;

-- 3. Enable RLS & grant Principal/Correspondent full access on all 9 tables
DO $$
DECLARE
  tbl text;
  tables text[] := ARRAY[
    'site_content',
    'site_media',
    'kids_activities',
    'students',
    'attendance',
    'homework',
    'syllabus_logs',
    'marks',
    'calendar_events'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('DROP POLICY IF EXISTS "Principal full access" ON public.%I;', tbl);
    EXECUTE format(
      'CREATE POLICY "Principal full access" ON public.%I FOR ALL TO authenticated USING (public.is_principal_or_correspondent()) WITH CHECK (public.is_principal_or_correspondent());',
      tbl
    );
  END LOOP;
END $$;

-- 4. Public read policies for public pages (/ and /kids)
DROP POLICY IF EXISTS "Public read site_content" ON public.site_content;
CREATE POLICY "Public read site_content" ON public.site_content FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read site_media" ON public.site_media;
CREATE POLICY "Public read site_media" ON public.site_media FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read calendar_events" ON public.calendar_events;
CREATE POLICY "Public read calendar_events" ON public.calendar_events FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public read published kids_activities" ON public.kids_activities;
CREATE POLICY "Public read published kids_activities" ON public.kids_activities FOR SELECT TO anon, authenticated USING (is_published = true);
