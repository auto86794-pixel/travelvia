CREATE TABLE IF NOT EXISTS travelvia_budgets (
 id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES travelvia_users(id) ON DELETE CASCADE,
 payload jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS travelvia_budgets_user_idx ON travelvia_budgets(user_id);
