ALTER TABLE public.travelvia_watches
 ADD COLUMN IF NOT EXISTS alert_mode smallint NOT NULL DEFAULT 0 CHECK(alert_mode BETWEEN 0 AND 2),
 ADD COLUMN IF NOT EXISTS alert_day date,
 ADD COLUMN IF NOT EXISTS alert_price bigint,
 ADD COLUMN IF NOT EXISTS alert_sent timestamptz,
 ADD COLUMN IF NOT EXISTS alert_result text;
