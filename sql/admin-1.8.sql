CREATE TABLE IF NOT EXISTS public.travelvia_admin_content (
 kind text NOT NULL CHECK (kind IN ('partner','destination','article')),
 key text NOT NULL,
 payload jsonb NOT NULL,
 PRIMARY KEY(kind,key)
);
