BEGIN;
ALTER TABLE travelvia_users ADD COLUMN IF NOT EXISTS reminder_enabled boolean NOT NULL DEFAULT false;
CREATE TABLE IF NOT EXISTS travelvia_reminder_log (
 user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE,
 event_key text NOT NULL, due_day date NOT NULL, lead integer NOT NULL,
 label text NOT NULL, status text NOT NULL CHECK(status IN ('pending','accepted','failed')),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,event_key,due_day,lead)
);
COMMIT;
