-- =========================================================
-- SRS cards and review log
-- =========================================================
CREATE TYPE card_type AS ENUM ('hiragana','katakana','kanji','vocab','grammar');
CREATE TYPE card_state AS ENUM ('new','learning','review','relearning');

CREATE TABLE IF NOT EXISTS srs_cards (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  card_type       card_type NOT NULL,
  item_id         TEXT NOT NULL,
  jlpt_level      TEXT NOT NULL CHECK (jlpt_level IN ('N5','N4','N3','N2','N1')),
  state           card_state NOT NULL DEFAULT 'new',
  due_date        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  interval_days   NUMERIC(10,2) NOT NULL DEFAULT 0,
  ease_factor     NUMERIC(5,4) NOT NULL DEFAULT 2.5,
  repetitions     INTEGER NOT NULL DEFAULT 0,
  lapses          INTEGER NOT NULL DEFAULT 0,
  last_reviewed   TIMESTAMPTZ,
  last_rating     SMALLINT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, card_type, item_id)
);

ALTER TABLE srs_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own srs_cards"
  ON srs_cards FOR ALL USING (auth.uid() = user_id);

-- Performance indexes
CREATE INDEX idx_srs_cards_due
  ON srs_cards(user_id, due_date)
  WHERE state != 'new';

CREATE INDEX idx_srs_cards_new
  ON srs_cards(user_id, jlpt_level, state)
  WHERE state = 'new';

-- =========================================================
-- SRS review log (immutable)
-- =========================================================
CREATE TABLE IF NOT EXISTS srs_reviews (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  card_id         UUID NOT NULL REFERENCES srs_cards(id) ON DELETE CASCADE,
  rating          SMALLINT NOT NULL CHECK (rating BETWEEN 0 AND 3),
  time_taken_ms   INTEGER,
  prev_interval   NUMERIC(10,2),
  new_interval    NUMERIC(10,2),
  prev_ease       NUMERIC(5,4),
  new_ease        NUMERIC(5,4),
  reviewed_at     TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE srs_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own srs_reviews"
  ON srs_reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own srs_reviews"
  ON srs_reviews FOR SELECT USING (auth.uid() = user_id);

CREATE INDEX idx_srs_reviews_user_date
  ON srs_reviews(user_id, reviewed_at DESC);
