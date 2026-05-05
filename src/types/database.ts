export type JLPTLevel = "N5" | "N4" | "N3" | "N2" | "N1";
export type CardType = "hiragana" | "katakana" | "kanji" | "vocab" | "grammar";
export type CardState = "new" | "learning" | "review" | "relearning";
export type XPSource =
  | "lesson_complete"
  | "srs_correct"
  | "srs_session"
  | "streak_bonus"
  | "achievement"
  | "level_up"
  | "daily_goal"
  | "chat_session"
  | "perfect_score";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      jlpt_progress: {
        Row: JLPTProgress;
        Insert: Omit<JLPTProgress, "id" | "overall_pct" | "updated_at">;
        Update: Partial<Omit<JLPTProgress, "id" | "user_id" | "jlpt_level" | "overall_pct">>;
      };
      srs_cards: {
        Row: SRSCard;
        Insert: Omit<SRSCard, "id" | "created_at">;
        Update: Partial<Omit<SRSCard, "id" | "user_id" | "created_at">>;
      };
      srs_reviews: {
        Row: SRSReview;
        Insert: Omit<SRSReview, "id" | "reviewed_at">;
        Update: never;
      };
      achievements: {
        Row: Achievement;
        Insert: never;
        Update: never;
      };
      user_achievements: {
        Row: UserAchievement;
        Insert: Omit<UserAchievement, "id" | "earned_at">;
        Update: never;
      };
      xp_events: {
        Row: XPEvent;
        Insert: Omit<XPEvent, "id" | "created_at">;
        Update: never;
      };
      chat_sessions: {
        Row: ChatSession;
        Insert: Omit<ChatSession, "id" | "created_at" | "updated_at">;
        Update: Partial<Pick<ChatSession, "title" | "updated_at">>;
      };
      chat_messages: {
        Row: ChatMessage;
        Insert: Omit<ChatMessage, "id" | "created_at">;
        Update: never;
      };
      study_sessions: {
        Row: StudySession;
        Insert: Omit<StudySession, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<StudySession, "id" | "user_id" | "study_date" | "created_at">>;
      };
    };
  };
}

export interface Profile {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  current_jlpt: JLPTLevel;
  total_xp: number;
  current_level: number;
  streak_days: number;
  last_study_date: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface JLPTProgress {
  id: string;
  user_id: string;
  jlpt_level: JLPTLevel;
  kanji_pct: number;
  vocab_pct: number;
  grammar_pct: number;
  reading_pct: number;
  overall_pct: number;
  kanji_mastered: number;
  vocab_mastered: number;
  grammar_mastered: number;
  unlocked: boolean;
  unlocked_at: string | null;
  completed: boolean;
  completed_at: string | null;
  updated_at: string;
}

export interface SRSCard {
  id: string;
  user_id: string;
  card_type: CardType;
  item_id: string;
  jlpt_level: JLPTLevel;
  state: CardState;
  due_date: string;
  interval_days: number;
  ease_factor: number;
  repetitions: number;
  lapses: number;
  last_reviewed: string | null;
  last_rating: number | null;
  created_at: string;
}

export interface SRSReview {
  id: string;
  user_id: string;
  card_id: string;
  rating: number;
  time_taken_ms: number | null;
  prev_interval: number | null;
  new_interval: number | null;
  prev_ease: number | null;
  new_ease: number | null;
  reviewed_at: string;
}

export interface Achievement {
  id: string;
  key: string;
  name: string;
  description: string;
  icon: string;
  xp_reward: number;
  category: string;
  rarity: "common" | "rare" | "epic" | "legendary";
  hidden: boolean;
  created_at: string;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  earned_at: string;
}

export interface XPEvent {
  id: string;
  user_id: string;
  source: XPSource;
  amount: number;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface ChatSession {
  id: string;
  user_id: string;
  title: string | null;
  jlpt_context: JLPTLevel;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  input_tokens: number | null;
  output_tokens: number | null;
  cache_creation_tokens: number | null;
  cache_read_tokens: number | null;
  created_at: string;
}

export interface StudySession {
  id: string;
  user_id: string;
  study_date: string;
  cards_reviewed: number;
  cards_correct: number;
  xp_earned: number;
  minutes_studied: number;
  created_at: string;
  updated_at: string;
}
