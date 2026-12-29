BEGIN;
CREATE TABLE IF NOT EXISTS travelvia_checklist (
 id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE,
 journey_id uuid NOT NULL REFERENCES travelvia_journeys(id) ON DELETE CASCADE,
 title text NOT NULL CHECK(length(title) BETWEEN 1 AND 180), due date,
 priority text NOT NULL DEFAULT 'normal' CHECK(priority IN ('normal','high')),
 done boolean NOT NULL DEFAULT false, seed_key text, created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id,journey_id,seed_key)
);
CREATE INDEX IF NOT EXISTS travelvia_checklist_user_idx ON travelvia_checklist(user_id,journey_id);
COMMIT;
