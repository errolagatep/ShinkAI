-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =========================================================
-- profiles — extends auth.users
-- =========================================================
CREATE TABLE IF NOT EXISTS profiles (
  id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username        TEXT UNIQUE,
  display_name    TEXT,
  avatar_url      TEXT,
  current_jlpt    TEXT NOT NULL DEFAULT 'N5'
                    CHECK (current_jlpt IN ('N5','N4','N3','N2','N1')),
  total_xp        INTEGER NOT NULL DEFAULT 0,
  current_level   INTEGER NOT NULL DEFAULT 1,
  streak_days     INTEGER NOT NULL DEFAULT 0,
  last_study_date DATE,
  timezone        TEXT NOT NULL DEFAULT 'UTC',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =========================================================
-- jlpt_progress — per-user, per-level progress
-- =========================================================
CREATE TABLE IF NOT EXISTS jlpt_progress (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  jlpt_level      TEXT NOT NULL CHECK (jlpt_level IN ('N5','N4','N3','N2','N1')),
  kanji_pct       NUMERIC(5,4) NOT NULL DEFAULT 0,
  vocab_pct       NUMERIC(5,4) NOT NULL DEFAULT 0,
  grammar_pct     NUMERIC(5,4) NOT NULL DEFAULT 0,
  reading_pct     NUMERIC(5,4) NOT NULL DEFAULT 0,
  overall_pct     NUMERIC(5,4) GENERATED ALWAYS AS
                  ((kanji_pct + vocab_pct + grammar_pct) / 3) STORED,
  kanji_mastered  INTEGER NOT NULL DEFAULT 0,
  vocab_mastered  INTEGER NOT NULL DEFAULT 0,
  grammar_mastered INTEGER NOT NULL DEFAULT 0,
  unlocked        BOOLEAN NOT NULL DEFAULT FALSE,
  unlocked_at     TIMESTAMPTZ,
  completed       BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at    TIMESTAMPTZ,
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, jlpt_level)
);

ALTER TABLE jlpt_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own jlpt_progress"
  ON jlpt_progress FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own jlpt_progress"
  ON jlpt_progress FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own jlpt_progress"
  ON jlpt_progress FOR UPDATE USING (auth.uid() = user_id);

CREATE TRIGGER jlpt_progress_updated_at
  BEFORE UPDATE ON jlpt_progress
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- =========================================================
-- chat_sessions + chat_messages
-- =========================================================
CREATE TABLE IF NOT EXISTS chat_sessions (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title           TEXT,
  jlpt_context    TEXT NOT NULL CHECK (jlpt_context IN ('N5','N4','N3','N2','N1')),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own chat_sessions"
  ON chat_sessions FOR ALL USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS chat_messages (
  id                    UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id            UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  user_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role                  TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content               TEXT NOT NULL,
  input_tokens          INTEGER,
  output_tokens         INTEGER,
  cache_creation_tokens INTEGER,
  cache_read_tokens     INTEGER,
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own chat_messages"
  ON chat_messages FOR ALL USING (auth.uid() = user_id);

CREATE INDEX idx_chat_messages_session
  ON chat_messages(session_id, created_at ASC);

-- =========================================================
-- study_sessions — daily tracking
-- =========================================================
CREATE TABLE IF NOT EXISTS study_sessions (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  study_date      DATE NOT NULL,
  cards_reviewed  INTEGER NOT NULL DEFAULT 0,
  cards_correct   INTEGER NOT NULL DEFAULT 0,
  xp_earned       INTEGER NOT NULL DEFAULT 0,
  minutes_studied INTEGER NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, study_date)
);

ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own study_sessions"
  ON study_sessions FOR ALL USING (auth.uid() = user_id);
