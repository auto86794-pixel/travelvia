CREATE TABLE IF NOT EXISTS public.travelvia_commissions (
 partner_id text NOT NULL, reference text NOT NULL, day date NOT NULL,
 currency text NOT NULL CHECK(currency IN ('HUF','EUR','USD')),
 status text NOT NULL CHECK(status IN ('pending','approved','paid','rejected')),
 amount numeric(12,2) NOT NULL CHECK(amount >= 0),
 PRIMARY KEY(partner_id,reference)
);
