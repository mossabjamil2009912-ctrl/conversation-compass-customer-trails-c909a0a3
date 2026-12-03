CREATE TABLE public.study_sms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  phone text NOT NULL,
  customer text,
  status text NOT NULL DEFAULT 'pending',
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.study_sms TO service_role;
ALTER TABLE public.study_sms ENABLE ROW LEVEL SECURITY;
CREATE INDEX study_sms_phone_created_idx ON public.study_sms (phone, created_at DESC);