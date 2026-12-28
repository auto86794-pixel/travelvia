BEGIN;
ALTER TABLE travelvia_users ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;
CREATE TABLE IF NOT EXISTS travelvia_account_tokens_242 (token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE, purpose text NOT NULL CHECK(purpose IN ('verify','reset')), expires_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS tv_account_tokens_242_user ON travelvia_account_tokens_242(user_id,purpose);
COMMIT;
