BEGIN;
CREATE TABLE IF NOT EXISTS travelvia_documents (
 id uuid PRIMARY KEY,
 booking_id uuid NOT NULL REFERENCES travelvia_bookings(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE,
 name text NOT NULL CHECK(length(name) BETWEEN 1 AND 180),
 mime text NOT NULL CHECK(mime IN ('application/pdf','image/jpeg','image/png')),
 data bytea NOT NULL CHECK(octet_length(data) BETWEEN 1 AND 2097152),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS travelvia_documents_user_idx ON travelvia_documents(user_id,booking_id);
COMMIT;
