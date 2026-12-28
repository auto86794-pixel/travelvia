CREATE TABLE IF NOT EXISTS public.travelvia_watches (
 id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES public.travelvia_users(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('flight','hotel')),
 slug text NOT NULL,
 origin text NOT NULL,
 start_day date NOT NULL,
 end_day date NOT NULL CHECK(end_day>start_day),
 people int NOT NULL CHECK(people BETWEEN 1 AND 6),
 hotel text NOT NULL DEFAULT '',
 target int NOT NULL CHECK(target>0),
 history jsonb NOT NULL DEFAULT '[]'::jsonb,
 checked_at timestamptz,
 status text NOT NULL DEFAULT 'new',
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id,kind,slug,origin,start_day,end_day,people,hotel)
);
