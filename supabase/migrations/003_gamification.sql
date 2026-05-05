-- =========================================================
-- Achievements catalog
-- =========================================================
CREATE TABLE IF NOT EXISTS achievements (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key         TEXT NOT NULL UNIQUE,
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  icon        TEXT NOT NULL,
  xp_reward   INTEGER NOT NULL DEFAULT 0,
  category    TEXT NOT NULL,
  rarity      TEXT NOT NULL DEFAULT 'common'
                CHECK (rarity IN ('common','rare','epic','legendary')),
  hidden      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Public read on achievements
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view achievements"
  ON achievements FOR SELECT USING (TRUE);

-- =========================================================
-- User-earned achievements
-- =========================================================
CREATE TABLE IF NOT EXISTS user_achievements (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_id  UUID NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at       TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, achievement_id)
);

ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own achievements"
  ON user_achievements FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON user_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);

-- =========================================================
-- XP events (immutable audit log)
-- =========================================================
CREATE TYPE xp_source AS ENUM (
  'lesson_complete','srs_correct','srs_session',
  'streak_bonus','achievement','level_up','daily_goal',
  'chat_session','perfect_score'
);

CREATE TABLE IF NOT EXISTS xp_events (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  source      xp_source NOT NULL,
  amount      INTEGER NOT NULL,
  metadata    JSONB,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE xp_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own xp_events"
  ON xp_events FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own xp_events"
  ON xp_events FOR SELECT USING (auth.uid() = user_id);

CREATE INDEX idx_xp_events_user
  ON xp_events(user_id, created_at DESC);

-- =========================================================
-- Seed achievement catalog
-- =========================================================
INSERT INTO achievements (key, name, description, icon, xp_reward, category, rarity) VALUES
  -- Streak achievements
  ('first_card',  'First Steps',     'Review your very first card',               '🎴', 20,   'study',   'common'),
  ('streak_3',    'On a Roll',       'Maintain a 3-day study streak',             '🔥', 30,   'streak',  'common'),
  ('streak_7',    'Week Warrior',    'Maintain a 7-day study streak',             '⚔️', 75,   'streak',  'rare'),
  ('streak_30',   'Iron Will',       'Maintain a 30-day study streak',            '🛡️', 300,  'streak',  'epic'),
  ('streak_100',  'Legend',          'Maintain a 100-day study streak',           '👑', 500,  'streak',  'legendary'),
  -- Kana mastery
  ('kana_master', 'Kana Master',     'Master all hiragana and katakana',          '✨', 100,  'mastery', 'rare'),
  -- JLPT completion
  ('n5_complete', 'N5 Graduate',     'Complete N5 with 95% mastery',              '🎓', 200,  'mastery', 'rare'),
  ('n4_complete', 'N4 Graduate',     'Complete N4 with 95% mastery',              '🎓', 300,  'mastery', 'epic'),
  ('n3_complete', 'N3 Graduate',     'Complete N3 with 95% mastery',              '🎓', 400,  'mastery', 'epic'),
  ('n2_complete', 'N2 Graduate',     'Complete N2 with 95% mastery',              '🎓', 500,  'mastery', 'legendary'),
  ('n1_complete', 'Japanese Master', 'Complete N1 with 95% mastery',              '🏆', 1000, 'mastery', 'legendary'),
  -- Card volume
  ('cards_100',   'Century',         'Review 100 total cards',                    '💯', 50,   'study',   'common'),
  ('cards_1000',  'Dedicated Student','Review 1,000 total cards',                 '📚', 150,  'study',   'rare'),
  ('cards_10000', 'Veteran',         'Review 10,000 total cards',                 '⚡', 500,  'study',   'epic'),
  -- Perfect sessions
  ('perfect_10',  'Perfectionist',   '10 perfect SRS sessions with no lapses',    '💎', 100,  'study',   'rare'),
  -- App levels
  ('level_10',    'Apprentice',      'Reach app level 10',                        '🌟', 50,   'level',   'common'),
  ('level_25',    'Scholar',         'Reach app level 25',                        '🌟', 100,  'level',   'rare'),
  ('level_50',    'Sensei',          'Reach app level 50',                        '🌟', 250,  'level',   'epic'),
  ('level_100',   'Grand Master',    'Reach app level 100',                       '🌟', 1000, 'level',   'legendary'),
  -- Social / chat
  ('chat_10',     'Conversationalist','Complete 10 AI tutor chat sessions',       '💬', 40,   'social',  'common'),
  -- Special
  ('early_bird',  'Early Bird',      'Study before 7am on 5 different days',      '🌅', 75,   'special', 'rare'),
  ('night_owl',   'Night Owl',       'Study after 11pm on 5 different days',      '🦉', 75,   'special', 'rare'),
  ('speed_demon', 'Speed Demon',     'Complete an SRS session in under 2 minutes','⚡', 75,   'special', 'rare'),
  ('all_kanji_n5','Kanji Initiate',  'Master all 80 N5 kanji',                   '漢', 150,  'mastery', 'rare')
ON CONFLICT (key) DO NOTHING;
