CREATE TABLE IF NOT EXISTS public.travelvia_stays (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 city text NOT NULL CHECK(city ~ '^[A-Z]{3}$'),
 name text NOT NULL CHECK(length(name) BETWEEN 2 AND 100),
 arrival date NOT NULL, departure date NOT NULL CHECK(departure>arrival),
 guests int NOT NULL CHECK(guests between 1 and 6),
 stars int NOT NULL CHECK(stars between 1 and 5),
 board text NOT NULL, price int NOT NULL CHECK(price>0),
 url text NOT NULL, published boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
