-- Run this once in Supabase -> SQL Editor to fix RLS policies and legacy column constraints.

-- 1. Fix legacy NOT NULL on calendar_events.event_type (if present)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'calendar_events' AND column_name = 'event_type'
  ) THEN
    ALTER TABLE public.calendar_events ALTER COLUMN event_type DROP NOT NULL;
    ALTER TABLE public.calendar_events ALTER COLUMN event_type SET DEFAULT 'Celebration';
  END IF;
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
