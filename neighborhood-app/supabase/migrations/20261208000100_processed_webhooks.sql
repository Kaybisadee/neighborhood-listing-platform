CREATE TABLE IF NOT EXISTS public.processed_webhooks (
    event_key TEXT PRIMARY KEY,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    response_xml TEXT NOT NULL
);

ALTER TABLE public.processed_webhooks
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.processed_webhooks
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT
ON public.processed_webhooks
TO service_role;
