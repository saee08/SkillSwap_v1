/*
  # Initial SkillSwap Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text)
      - `email` (text)
      - `can_teach` (text array)
      - `wants_to_learn` (text array)
      - `avatar_key` (text, optional)
      - `intro_video_key` (text, optional)
      - `points` (integer, default 0)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `matches`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `matched_user_id` (uuid, references profiles)
      - `created_at` (timestamp)

    - `chat_messages`
      - `id` (uuid, primary key)
      - `match_id` (text)
      - `sender_id` (uuid, references auth.users)
      - `message` (text)
      - `media_key` (text, optional)
      - `created_at` (timestamp)

    - `sessions`
      - `id` (uuid, primary key)
      - `match_id` (text)
      - `schedule_time` (timestamp)
      - `location` (text)
      - `notes` (text, optional)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Add policies for reading match data
    - Add policies for chat messages between matched users
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text,
  can_teach text[] DEFAULT '{}',
  wants_to_learn text[] DEFAULT '{}',
  avatar_key text,
  intro_video_key text,
  points integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Create matches table
CREATE TABLE IF NOT EXISTS matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  matched_user_id uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, matched_user_id)
);

-- Create chat_messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id text NOT NULL,
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  message text NOT NULL,
  media_key text,
  created_at timestamptz DEFAULT now()
);

-- Create sessions table
CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id text NOT NULL,
  schedule_time timestamptz NOT NULL,
  location text NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert their own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Matches policies
CREATE POLICY "Users can read their matches"
  ON matches
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = matched_user_id);

CREATE POLICY "Users can create matches"
  ON matches
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Chat messages policies
CREATE POLICY "Users can read messages in their matches"
  ON chat_messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM matches 
      WHERE (user_id = auth.uid() OR matched_user_id = auth.uid())
      AND (user_id::text || '_' || matched_user_id::text = match_id 
           OR matched_user_id::text || '_' || user_id::text = match_id)
    )
  );

CREATE POLICY "Users can send messages in their matches"
  ON chat_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM matches 
      WHERE (user_id = auth.uid() OR matched_user_id = auth.uid())
      AND (user_id::text || '_' || matched_user_id::text = match_id 
           OR matched_user_id::text || '_' || user_id::text = match_id)
    )
  );

-- Sessions policies
CREATE POLICY "Users can read sessions for their matches"
  ON sessions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM matches 
      WHERE (user_id = auth.uid() OR matched_user_id = auth.uid())
      AND (user_id::text || '_' || matched_user_id::text = match_id 
           OR matched_user_id::text || '_' || user_id::text = match_id)
    )
  );

CREATE POLICY "Users can create sessions for their matches"
  ON sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM matches 
      WHERE (user_id = auth.uid() OR matched_user_id = auth.uid())
      AND (user_id::text || '_' || matched_user_id::text = match_id 
           OR matched_user_id::text || '_' || user_id::text = match_id)
    )
  );

-- Create function to automatically update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for profiles table
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();