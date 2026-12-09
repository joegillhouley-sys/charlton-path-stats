CREATE TABLE public.match_report_reaction_targets (
  report_id text PRIMARY KEY
);
GRANT ALL ON public.match_report_reaction_targets TO service_role;
ALTER TABLE public.match_report_reaction_targets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service manages report targets" ON public.match_report_reaction_targets FOR ALL TO service_role USING (true) WITH CHECK (true);
INSERT INTO public.match_report_reaction_targets (report_id) VALUES ('2026-12-07-ndidi-party');

CREATE TABLE public.match_report_reactions (
  report_id text NOT NULL REFERENCES public.match_report_reaction_targets(report_id) ON DELETE CASCADE,
  visitor_hash text NOT NULL CHECK (length(visitor_hash) = 32),
  emoji text NOT NULL CHECK (emoji IN ('👏','😂','🔥','❤️','⚽','🍻')),
  active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (report_id, visitor_hash, emoji)
);
GRANT ALL ON public.match_report_reactions TO service_role;
ALTER TABLE public.match_report_reactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service manages private reactions" ON public.match_report_reactions FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE FUNCTION public.get_match_report_reactions(_report_id text, _visitor_token uuid DEFAULT NULL)
RETURNS TABLE (emoji text, total bigint, selected boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT options.emoji, count(r.emoji), coalesce(bool_or(r.visitor_hash = md5(_visitor_token::text)), false)
  FROM unnest(ARRAY['👏','😂','🔥','❤️','⚽','🍻']) WITH ORDINALITY AS options(emoji, position)
  LEFT JOIN public.match_report_reactions r ON r.report_id = _report_id AND r.emoji = options.emoji AND r.active
  WHERE EXISTS (SELECT 1 FROM public.match_report_reaction_targets t WHERE t.report_id = _report_id)
  GROUP BY options.emoji, options.position ORDER BY options.position;
$$;
REVOKE ALL ON FUNCTION public.get_match_report_reactions(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_match_report_reactions(text, uuid) TO anon, authenticated, service_role;

CREATE FUNCTION public.set_match_report_reaction(_report_id text, _visitor_token uuid, _emoji text, _active boolean)
RETURNS TABLE (emoji text, total bigint, selected boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF _visitor_token IS NULL OR _active IS NULL OR _emoji IS NULL OR _emoji NOT IN ('👏','😂','🔥','❤️','⚽','🍻') OR NOT EXISTS (SELECT 1 FROM public.match_report_reaction_targets t WHERE t.report_id = _report_id) THEN
    RAISE EXCEPTION 'Invalid reaction' USING ERRCODE = '22023';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(_report_id || md5(_visitor_token::text), 0));
  IF EXISTS (SELECT 1 FROM public.match_report_reactions r WHERE r.report_id = _report_id AND r.visitor_hash = md5(_visitor_token::text) AND r.updated_at > clock_timestamp() - interval '250 milliseconds' AND (r.emoji <> _emoji OR r.active <> _active)) THEN
    RAISE EXCEPTION 'Please wait before reacting again' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.match_report_reactions (report_id, visitor_hash, emoji, active)
  VALUES (_report_id, md5(_visitor_token::text), _emoji, _active)
  ON CONFLICT (report_id, visitor_hash, emoji) DO UPDATE SET active = EXCLUDED.active, updated_at = clock_timestamp()
  WHERE public.match_report_reactions.active IS DISTINCT FROM EXCLUDED.active;
  RETURN QUERY SELECT * FROM public.get_match_report_reactions(_report_id, _visitor_token);
END;
$$;
REVOKE ALL ON FUNCTION public.set_match_report_reaction(text, uuid, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_match_report_reaction(text, uuid, text, boolean) TO anon, authenticated, service_role;