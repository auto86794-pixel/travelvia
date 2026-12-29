-- TravelVia 2.8.7. Additive, rerunnable; no existing rows/tables are changed.
BEGIN;
CREATE TABLE IF NOT EXISTS travelvia_journeys (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('plan','comparison')),
  payload jsonb NOT NULL CHECK (jsonb_typeof(payload)='object'),
  status text NOT NULL DEFAULT 'planning' CHECK (status IN ('planning','booked','completed')),
  actual jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(actual)='object'),
  revision integer NOT NULL DEFAULT 1 CHECK (revision>0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS travelvia_journeys_user_updated_idx ON travelvia_journeys(user_id,updated_at DESC);
COMMIT;
