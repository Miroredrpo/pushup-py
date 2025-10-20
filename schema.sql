-- Create the sessions table
CREATE TABLE public.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  started_at timestamptz,
  ended_at timestamptz,
  total_reps int,
  duration_seconds float,
  meta jsonb
);

-- Create the rep_events table
CREATE TABLE public.rep_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES public.sessions(id),
  user_id uuid REFERENCES auth.users(id),
  rep_number int,
  down_ts timestamptz,
  up_ts timestamptz,
  angle_left float,
  angle_right float,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rep_events ENABLE ROW LEVEL SECURITY;

-- Create policies for sessions table
CREATE POLICY "insert own sessions" ON public.sessions
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "select own sessions" ON public.sessions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "update own sessions" ON public.sessions
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "delete own sessions" ON public.sessions
  FOR DELETE USING (user_id = auth.uid());

-- Create policies for rep_events table
CREATE POLICY "insert own rep_events" ON public.rep_events
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "select own rep_events" ON public.rep_events
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "update own rep_events" ON public.rep_events
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "delete own rep_events" ON public.rep_events
  FOR DELETE USING (user_id = auth.uid());
