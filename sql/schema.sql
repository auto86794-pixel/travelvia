CREATE TABLE IF NOT EXISTS public.travelvia_cache(
 query_key text PRIMARY KEY CHECK(length(query_key)<=320),
 fares jsonb NOT NULL CHECK(jsonb_typeof(fares)='array'),
 saved_at timestamptz NOT NULL DEFAULT now()
); CREATE INDEX IF NOT EXISTS travelvia_cache_time ON public.travelvia_cache(saved_at);
