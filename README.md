# SAITAN English 🗣️

> 最短ルートで英語を話せるようになる — an AI English‑conversation app for Japanese learners.

AI と自由に会話しながらスピーキングを鍛える MVP です。Next.js 15 (App Router) + Supabase + Tailwind + TypeScript で構築。Duolingo / Speak / ELSA のような、モバイルファーストでフレンドリーな UI を目指しています。

---

## ✨ Features

- **Landing / Login / Onboarding** — email + Google ログイン、レベル・ゴール設定ウィザード
- **Dashboard** — ストリーク・XP・今日のレッスン・進捗バー・最近の会話
- **Level selection** — Beginner → Advanced（難易度バッジ付き）
- **Scenario selection** — Daily Life / Business / Social の 12 シナリオ
- **AI conversation** — チャット UI、音声入力（Web Speech API）、読み上げ、翻訳トグル、終了ボタン
- **Summary** — 語彙・文法添削・流暢さ・発音・総合スコア・AI フィードバック
- **Progress** — 会話数・学習時間・XP・ストリーク・週間チャート
- **Profile** — アバター・名前・レベル・XP・設定・サインアウト

会話とフィードバックは **Claude (Anthropic API)** が生成します。

---

## 🧱 Tech stack

| Layer    | Tech                                            |
| -------- | ----------------------------------------------- |
| Framework| Next.js 15 (App Router, Server Actions)         |
| Language | TypeScript                                      |
| Styling  | Tailwind CSS（ブランドカラー: `#43C7BB`）        |
| Auth/DB  | Supabase (Postgres + RLS + Auth)                |
| AI       | Anthropic Claude API                            |
| Voice    | Web Speech API（音声入力 / 読み上げ）           |

---

## 🚀 Getting started

### 1. Install

```bash
npm install
```

### 2. Supabase をセットアップ

1. [supabase.com](https://supabase.com) で新規プロジェクトを作成
2. **SQL Editor** で以下を順番に実行：
   1. `supabase/schema.sql` — テーブル・enum・トリガー・RLS・RPC
   2. `supabase/seed.sql` — 12 個のシナリオを投入
3. **Authentication → Providers** で **Google** を有効化（任意。Email/Password は既定で利用可）
4. **Project Settings → API** から `URL` と `anon key` を控える

### 3. 環境変数

`.env.local.example` をコピーして `.env.local` を作成：

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
ANTHROPIC_API_KEY=sk-ant-...        # 省略可（下記参照）
ANTHROPIC_MODEL=claude-sonnet-4-6
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. 起動

```bash
npm run dev
```

→ http://localhost:3000

---

## 🤖 Offline AI fallback

`ANTHROPIC_API_KEY` を設定しなくてもアプリは動作します。キーが無い場合、`/api/chat` は組み込みのデモ応答（スクリプト化された返答・翻訳・サマリー）を返すため、UI と一連のフローをそのまま体験・デモできます。本番の会話品質には API キーの設定を推奨します。

---

## 📁 Project structure

```
saitan-english/
├─ supabase/
│  ├─ schema.sql            # tables, enums, RLS, triggers, RPC
│  └─ seed.sql              # 12 conversation scenarios
├─ src/
│  ├─ app/
│  │  ├─ (main)/            # auth-gated app shell + BottomNav
│  │  │  ├─ dashboard/
│  │  │  ├─ levels/
│  │  │  ├─ scenarios/
│  │  │  ├─ progress/
│  │  │  └─ profile/
│  │  ├─ conversation/[slug]/
│  │  ├─ summary/[id]/
│  │  ├─ login/  onboarding/  auth/callback/
│  │  ├─ api/chat/          # Anthropic-backed chat / translate / summary
│  │  ├─ layout.tsx  globals.css  page.tsx (landing)
│  ├─ components/
│  │  ├─ ui/                # Button, Badge, Logo, ScoreRing, WeekChart, ...
│  │  ├─ landing/           # Hero, Sections
│  │  ├─ BottomNav, OnboardingWizard, LevelPicker, ConversationClient
│  ├─ lib/
│  │  ├─ supabase/          # client / server / middleware
│  │  ├─ types.ts  data.ts  utils.ts  useSpeech.ts
│  └─ middleware.ts
├─ tailwind.config.ts
└─ package.json
```

---

## 🗄️ Database schema (Supabase)

- **profiles** — `id` (→ `auth.users`), `email`, `name`, `level`, `goal`, `xp`, `streak`, `longest_streak`, `total_minutes`, `onboarded`, …
- **scenarios** — `slug`, `title`, `title_ja`, `category`, `difficulty`, `emoji`, `duration_min`, `system_prompt`
- **conversations** — `user_id`, `scenario_id`, `transcript`, `score`, `fluency/pronunciation/grammar_score`, `vocabulary`, `corrections`, `feedback`, `xp_earned`, `duration_sec`

新規サインアップ時に `handle_new_user()` トリガーが `profiles` 行を自動作成。セッション終了時は `apply_session_result()` RPC が XP・学習時間・ストリークを更新します。すべてのテーブルに **RLS** を適用（本人のデータのみアクセス可、シナリオは認証ユーザーが閲覧可）。

---

## 📜 Scripts

```bash
npm run dev        # 開発サーバー
npm run build      # 本番ビルド
npm run start      # 本番起動
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

---

## 📝 Notes

- 音声入力・読み上げは Web Speech API を使用。Chrome 系ブラウザで最も安定して動作します。
- ブランドカラー: primary `#43C7BB` / secondary `#7DE4DD` / accent `#0F6F68`。
- これは MVP です。決済（Pricing セクションは UI のみ）やプッシュ通知などは未実装です。
