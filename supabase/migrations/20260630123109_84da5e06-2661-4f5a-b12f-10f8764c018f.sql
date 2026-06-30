
CREATE TABLE public.fixtures (
  id BIGSERIAL PRIMARY KEY,
  match_date DATE,
  kickoff_time TEXT,
  opponent TEXT NOT NULL,
  home_away TEXT,
  our_score INTEGER,
  their_score INTEGER,
  status TEXT NOT NULL DEFAULT 'upcoming',
  raw_text TEXT,
  external_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.fixtures TO anon;
GRANT SELECT ON public.fixtures TO authenticated;
GRANT ALL ON public.fixtures TO service_role;

ALTER TABLE public.fixtures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Fixtures are public" ON public.fixtures FOR SELECT TO anon, authenticated USING (true);

CREATE INDEX fixtures_date_idx ON public.fixtures(match_date DESC);
