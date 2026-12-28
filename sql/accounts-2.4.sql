CREATE TABLE IF NOT EXISTS travelvia_users (id uuid PRIMARY KEY, email text UNIQUE NOT NULL, password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS travelvia_sessions (token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS travelvia_login_limits (key text PRIMARY KEY, attempts integer NOT NULL, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS travelvia_trips (id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE, destination text NOT NULL, departure date NOT NULL, budget integer NOT NULL CHECK(budget>=0), notes text NOT NULL DEFAULT '', checklist jsonb NOT NULL DEFAULT '[]');
CREATE TABLE IF NOT EXISTS travelvia_favorites (user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE, slug text NOT NULL, PRIMARY KEY(user_id,slug));
