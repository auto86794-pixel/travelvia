CREATE TABLE IF NOT EXISTS public.travelvia_search_stats (
 day date PRIMARY KEY,
 requests bigint NOT NULL DEFAULT 0 CHECK(requests >= 0)
);
