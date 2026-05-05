# Japanese AI Tutor

A personal Japanese learning web app powered by Claude AI. Study N5 kanji and vocabulary with a spaced-repetition flashcard system, track your JLPT progress, and chat with an AI tutor that knows exactly where you are in your studies.

## Features

- **AI Tutor Chat** — Streaming chat with Claude Sonnet 4.6, context-aware of your level, XP, and study streak
- **SRS Flashcards** — SM-2 spaced-repetition with Again / Hard / Good / Easy ratings and 3D flip animations
- **Curriculum Coverage** — 104 hiragana, 107 katakana, 80 N5 kanji, 200 N5 vocabulary, 15 N5 grammar patterns
- **JLPT Progress Tracker** — Live percentages per level with unlock chain (N5 → N4 → N3 → N2 → N1)
- **Gamification** — XP system, level-ups, streak tracking, achievements with toast notifications
- **Google OAuth** — One-click sign-in via Supabase Auth
- **Fully Responsive** — Desktop sidebar + mobile bottom navigation

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui (Base UI) |
| Animations | Framer Motion |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth + Google OAuth |
| AI | Anthropic Claude Sonnet 4.6 (streaming, prompt caching) |
| Deployment | Vercel |

## Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- An [Anthropic API key](https://console.anthropic.com)
- A Google OAuth app (for auth)

## Local Setup

**1. Clone and install**

```bash
git clone https://github.com/your-username/japanese-ai-tutor.git
cd japanese-ai-tutor
npm install
```

**2. Configure environment variables**

```bash
cp .env.example .env.local
```

Fill in your values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**3. Run database migrations**

Open your [Supabase SQL editor](https://app.supabase.com) and run these in order:

```
supabase/migrations/001_initial_schema.sql
supabase/migrations/002_srs_cards.sql
supabase/migrations/003_gamification.sql
```

**4. Enable Google OAuth**

In your Supabase dashboard → Authentication → Providers → Google, enable it and add your Google OAuth client ID + secret. Set the redirect URL to:

```
http://localhost:3000/api/auth/callback
```

**5. Start the dev server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploying to Vercel

1. Push this repo to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add all environment variables from `.env.example` in Vercel → Settings → Environment Variables
4. Set `NEXT_PUBLIC_APP_URL` to your Vercel domain (e.g. `https://japanese-ai-tutor.vercel.app`)
5. In Supabase → Auth → URL Configuration, add your Vercel domain to **Redirect URLs**

## Project Structure

```
src/
  app/
    (auth)/login/          # Google OAuth login page
    (app)/
      dashboard/           # Stats, quick actions, JLPT progress grid
      study/
        flashcards/        # SRS flashcard session
        hiragana/          # Full hiragana chart
        katakana/          # Full katakana chart
        kanji/             # 80 N5 kanji grid
        vocabulary/        # 200 N5 vocabulary
        grammar/           # 15 N5 grammar patterns
      chat/                # AI tutor chat
      progress/            # Detailed JLPT progress
      achievements/        # Achievement gallery
  components/
    flashcard/             # FlashCard, RatingButtons, SessionSummary, FlashCardDeck
    chat/                  # ChatInterface, MessageBubble, ChatInput
    gamification/          # LevelUpModal, AchievementToast
    layout/                # Sidebar, TopNav, MobileNav
  lib/
    claude/                # Anthropic client + system prompts
    srs/                   # SM-2 algorithm
    gamification/          # XP, streak, achievement logic
    supabase/              # Browser + server Supabase clients
  constants/curriculum/    # Hiragana, katakana, kanji, vocab, grammar data
  types/                   # Database, curriculum, gamification types
supabase/migrations/       # SQL migration files
```

## SRS System

Flashcards use a modified SM-2 algorithm:

| Rating | Effect |
|---|---|
| Again (0) | Reset to learning state, 1-minute interval |
| Hard (1) | Small interval increase, ease decreases |
| Good (2) | Normal interval increase |
| Easy (3) | Large interval increase, ease bonus |

A card is considered **mastered** when its interval reaches 21+ days, which counts toward your JLPT progress percentage.

## Scripts

```bash
npm run dev        # Start development server
npm run build      # Production build
npm run lint       # ESLint
npm run test       # Vitest unit tests
npm run test:watch # Vitest in watch mode
```

## License

MIT
