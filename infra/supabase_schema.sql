-- Quantum Mastery Capstone - Supabase Schema
-- Run this in your Supabase SQL Editor to set up the required tables

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users table (managed by Supabase Auth, but we can add custom fields)
-- Note: Supabase Auth handles the auth.users table automatically
-- This is a public profile table that references auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quantum Projects table
CREATE TABLE IF NOT EXISTS public.quantum_projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quantum Results table (stores simulation results)
CREATE TABLE IF NOT EXISTS public.quantum_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  project_id UUID REFERENCES public.quantum_projects(id) ON DELETE CASCADE NOT NULL,
  result_json JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Saved States table (for saving Bloch sphere states)
CREATE TABLE IF NOT EXISTS public.saved_states (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  statevector JSONB,
  bloch JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Experiments table (for tracking experiments)
CREATE TABLE IF NOT EXISTS public.experiments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  config_json JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Artifacts table (for storing generated files like PDFs, plots)
CREATE TABLE IF NOT EXISTS public.artifacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  experiment_id UUID REFERENCES public.experiments(id) ON DELETE CASCADE,
  file_path TEXT NOT NULL,
  mime_type TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_quantum_projects_user_id ON public.quantum_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_quantum_results_project_id ON public.quantum_results(project_id);
CREATE INDEX IF NOT EXISTS idx_saved_states_user_id ON public.saved_states(user_id);
CREATE INDEX IF NOT EXISTS idx_experiments_user_id ON public.experiments(user_id);
CREATE INDEX IF NOT EXISTS idx_artifacts_experiment_id ON public.artifacts(experiment_id);

-- Row Level Security (RLS) Policies
-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quantum_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quantum_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artifacts ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Quantum Projects policies
CREATE POLICY "Users can view their own projects"
  ON public.quantum_projects FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own projects"
  ON public.quantum_projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own projects"
  ON public.quantum_projects FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own projects"
  ON public.quantum_projects FOR DELETE
  USING (auth.uid() = user_id);

-- Quantum Results policies
CREATE POLICY "Users can view results for their projects"
  ON public.quantum_results FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.quantum_projects
      WHERE id = quantum_results.project_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create results for their projects"
  ON public.quantum_results FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.quantum_projects
      WHERE id = quantum_results.project_id AND user_id = auth.uid()
    )
  );

-- Saved States policies
CREATE POLICY "Users can view their own saved states"
  ON public.saved_states FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own saved states"
  ON public.saved_states FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own saved states"
  ON public.saved_states FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own saved states"
  ON public.saved_states FOR DELETE
  USING (auth.uid() = user_id);

-- Experiments policies
CREATE POLICY "Users can view their own experiments"
  ON public.experiments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own experiments"
  ON public.experiments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own experiments"
  ON public.experiments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own experiments"
  ON public.experiments FOR DELETE
  USING (auth.uid() = user_id);

-- Artifacts policies
CREATE POLICY "Users can view artifacts for their experiments"
  ON public.artifacts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.experiments
      WHERE id = artifacts.experiment_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create artifacts for their experiments"
  ON public.artifacts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.experiments
      WHERE id = artifacts.experiment_id AND user_id = auth.uid()
    )
  );

-- Storage bucket for artifacts (run this in Supabase Dashboard > Storage)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('artifacts', 'artifacts', false);

-- Storage policies for artifacts bucket
-- CREATE POLICY "Users can upload their own artifacts"
--   ON storage.objects FOR INSERT
--   WITH CHECK (bucket_id = 'artifacts' AND auth.uid()::text = (storage.foldername(name))[1]);

-- CREATE POLICY "Users can view their own artifacts"
--   ON storage.objects FOR SELECT
--   USING (bucket_id = 'artifacts' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Function to automatically create a profile when a user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function when a new user is created
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_quantum_projects_updated_at
  BEFORE UPDATE ON public.quantum_projects
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
