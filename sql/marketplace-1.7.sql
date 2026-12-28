CREATE TABLE IF NOT EXISTS public.travelvia_partner_clicks (
 partner_id text NOT NULL,
 day date NOT NULL,
 clicks bigint NOT NULL DEFAULT 0 CHECK (clicks >= 0),
 PRIMARY KEY (partner_id,day)
);
