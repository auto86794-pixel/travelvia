CREATE TABLE IF NOT EXISTS public.travelvia_click_dimensions (
 partner_id text NOT NULL, day date NOT NULL, destination text NOT NULL, source text NOT NULL,
 clicks bigint NOT NULL DEFAULT 0 CHECK(clicks >= 0), PRIMARY KEY(partner_id,day,destination,source)
);
CREATE TABLE IF NOT EXISTS public.travelvia_click_tokens (
 token uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS travelvia_click_tokens_created_idx ON public.travelvia_click_tokens(created_at);
