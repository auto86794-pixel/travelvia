BEGIN;
CREATE TABLE IF NOT EXISTS travelvia_bookings (
 id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE,
 journey_id uuid NOT NULL REFERENCES travelvia_journeys(id) ON DELETE CASCADE,
 payload jsonb NOT NULL CHECK(jsonb_typeof(payload)='object'), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS travelvia_bookings_user_idx ON travelvia_bookings(user_id,journey_id);
COMMIT;
