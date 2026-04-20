-- SQL to run in Supabase SQL Editor

-- Enable UUID extension if not already
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Households table
CREATE TABLE households (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User households junction table
CREATE TABLE user_households (
  user_id UUID NOT NULL,
  household_id UUID REFERENCES households(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (user_id, household_id)
);

-- App state table (modified to use household_id)
-- Assuming app_state already exists, or create it
CREATE TABLE IF NOT EXISTS app_state (
  household_id UUID PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Profiles table for user names
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles in their household" ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_households uh1
      JOIN user_households uh2 ON uh1.household_id = uh2.household_id
      WHERE uh1.user_id = auth.uid()
      AND uh2.user_id = profiles.id
    )
  );

CREATE POLICY "Users can update their own profile" ON profiles
  FOR ALL USING (auth.uid() = id);

-- Policies for households
CREATE POLICY "Users can view households they belong to" ON households
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_households
      WHERE user_households.household_id = households.id
      AND user_households.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create households" ON households FOR INSERT WITH CHECK (auth.uid() = created_by);

-- Policies for user_households
CREATE POLICY "Users can view their own memberships" ON user_households
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Admins can manage memberships" ON user_households
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_households uh
      WHERE uh.household_id = user_households.household_id
      AND uh.user_id = auth.uid()
      AND uh.role = 'admin'
    )
  );

-- Policies for app_state
CREATE POLICY "Users can access app_state for their household" ON app_state
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_households
      WHERE user_households.household_id = app_state.household_id
      AND user_households.user_id = auth.uid()
    )
  );